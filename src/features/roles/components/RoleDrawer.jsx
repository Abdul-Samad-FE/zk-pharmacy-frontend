import { zodResolver } from '@hookform/resolvers/zod'
import { App, Button, Drawer, Input, Skeleton } from 'antd'
import { Controller, useForm } from 'react-hook-form'
import styled from 'styled-components'
import { z } from 'zod'

import { Form, FormField } from '../../../components/common/Form'
import { ErrorState } from '../../../components/feedback/ErrorState'
import { useServerErrors } from '../../../hooks/useServerErrors'
import { useAuth } from '../../auth/AuthContext'
import { usePermissions, useUpdateRole } from '../hooks/useRoles'
import { PermissionPicker } from './PermissionPicker'

const FORM_ID = 'role-form'

const roleSchema = z.object({
  description: z.string().trim().max(500, 'Description is too long'),
  permissions: z.array(z.string()),
})

const Heading = styled.h3`
  margin: 8px 0;
  font-size: 14px;
  font-weight: 600;
`

/** Shows a role and, for those allowed, changes what it can do. */
export function RoleDrawer({ role, onClose }) {
  const { can } = useAuth()
  const { message } = App.useApp()
  const permissions = usePermissions()
  const update = useUpdateRole()
  const readOnly = !can('roles.manage') || !role.can_edit
  const form = useForm({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      description: role.description ?? '',
      permissions: role.permissions ?? [],
    },
  })
  const { formError, run } = useServerErrors(form)

  const onSubmit = async (values) => {
    const body = { ...values, description: values.description || null }
    if (await run(() => update.mutateAsync({ id: role.id, ...body }))) {
      message.success('Role updated')
      onClose()
    }
  }

  return (
    <Drawer
      open
      size={520}
      title={role.name}
      onClose={onClose}
      mask={{ closable: readOnly }}
      footer={
        !readOnly && (
          <Button
            type="primary"
            htmlType="submit"
            form={FORM_ID}
            loading={form.formState.isSubmitting}
          >
            Save changes
          </Button>
        )
      }
    >
      <Form id={FORM_ID} onSubmit={form.handleSubmit(onSubmit)} error={formError}>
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
