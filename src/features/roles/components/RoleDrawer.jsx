import { zodResolver } from '@hookform/resolvers/zod'
import { App, Button, Drawer, Input, Skeleton } from 'antd'
import { Controller, useForm } from 'react-hook-form'
import styled from 'styled-components'
import { z } from 'zod'

import { Form, FormField } from '../../../components/common/Form'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { useServerErrors } from '../../../hooks/useServerErrors'
import { useAuth } from '../../auth/AuthContext'
import { useCreateRole, usePermissions, useUpdateRole } from '../hooks/useRoles'
import { PermissionPicker } from './PermissionPicker'

const FORM_ID = 'role-form'

const roleSchema = z.object({
  name: z.string().trim().min(2, 'Use at least 2 characters').max(100, 'Name is too long'),
  description: z.string().trim().max(500, 'Description is too long'),
  permissions: z.array(z.string()),
})

const Heading = styled.h3`
  margin: 8px 0;
  font-size: 14px;
  font-weight: 600;
`

/** Shows a role, or creates one when `role` is absent. Mount it only while it is open. */
export function RoleDrawer({ role, onClose }) {
  const { can } = useAuth()
  const { message } = App.useApp()
  const permissions = usePermissions()
  const create = useCreateRole()
  const update = useUpdateRole()
  const readOnly = !can('roles.manage') || (role && !role.can_edit)
  const form = useForm({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      name: role?.name ?? '',
      description: role?.description ?? '',
      permissions: role?.permissions ?? [],
    },
  })
  const { formError, run } = useServerErrors(form)

  const onSubmit = async (values) => {
    const body = { ...values, description: values.description || null }
    const saved = await run(() =>
      role ? update.mutateAsync({ id: role.id, ...body }) : create.mutateAsync(body),
    )
    if (saved) {
      message.success(role ? 'Role updated' : 'Role created')
      onClose()
    }
  }

  return (
    <Drawer
      open
      size={520}
      title={role?.name ?? 'New role'}
      onClose={onClose}
      mask={{ closable: Boolean(readOnly) }}
      footer={
        !readOnly && (
          <Button
            type="primary"
            htmlType="submit"
            form={FORM_ID}
            loading={form.formState.isSubmitting}
          >
            {role ? 'Save changes' : 'Create role'}
          </Button>
        )
      }
    >
      <Form id={FORM_ID} onSubmit={form.handleSubmit(onSubmit)} error={formError}>
        <FormField control={form.control} name="name" label="Name">
          {(field) => <Input {...field} disabled={readOnly} />}
        </FormField>
        <FormField control={form.control} name="description" label="Description">
          {(field) => <Input.TextArea {...field} rows={2} disabled={readOnly} />}
        </FormField>
        <Heading>Permissions</Heading>
        {permissions.isPending && <Skeleton active />}
        {permissions.isError && (
          <ErrorState error={permissions.error} onRetry={permissions.refetch} />
        )}
        {permissions.data && (
          <Controller
            control={form.control}
            name="permissions"
            render={({ field }) => (
              <PermissionPicker
                permissions={permissions.data}
                value={field.value}
                onChange={field.onChange}
                disabled={readOnly}
                canGrant={can}
              />
            )}
          />
        )}
      </Form>
    </Drawer>
  )
}
