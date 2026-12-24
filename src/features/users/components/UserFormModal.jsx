import { zodResolver } from '@hookform/resolvers/zod'
import { App, Input, Modal, Select } from 'antd'
import { useForm } from 'react-hook-form'

import { Form, FormField } from '../../../components/common/Form'
import { useServerErrors } from '../../../hooks/useServerErrors'
import { useAssignableRoles, useCreateUser, useUpdateUser } from '../hooks/useUsers'
import { createUserSchema, editUserSchema } from '../userSchemas'

const FORM_ID = 'user-form'

/** Creates a user, or edits `user` when given. Mount it only while it is open. */
export function UserFormModal({ user, isSelf = false, onClose }) {
  const { message } = App.useApp()
  const roles = useAssignableRoles(true)
  const create = useCreateUser()
  const update = useUpdateUser()
  const form = useForm({
    resolver: zodResolver(user ? editUserSchema : createUserSchema),
    defaultValues: {
      full_name: user?.full_name ?? '',
      email: user?.email ?? '',
      role_ids: user?.roles.map((role) => role.id) ?? [],
      ...(!user && { username: '', password: '' }),
    },
  })
  const { formError, run } = useServerErrors(form)

  const onSubmit = async (values) => {
    const body = { ...values, email: values.email || null }
    // The API refuses any change to your own roles.
    if (isSelf) delete body.role_ids
    const saved = await run(() =>
      user ? update.mutateAsync({ id: user.id, ...body }) : create.mutateAsync(body),
    )
    if (saved) {
      message.success(user ? 'User updated' : 'User created')
      onClose()
    }
  }

  return (
    <Modal
      open
      title={user ? `Edit ${user.full_name}` : 'New user'}
      okText={user ? 'Save changes' : 'Create user'}
      okButtonProps={{ htmlType: 'submit', form: FORM_ID }}
      confirmLoading={form.formState.isSubmitting}
      onCancel={onClose}
      mask={{ closable: false }}
    >
      <Form
        id={FORM_ID}
        onSubmit={form.handleSubmit(onSubmit)}
        error={formError ?? roles.error?.message}
      >
        <FormField control={form.control} name="full_name" label="Full name">
          {(field) => <Input {...field} autoComplete="off" autoFocus />}
        </FormField>
        {!user && (
          <FormField control={form.control} name="username" label="Username">
            {(field) => <Input {...field} autoComplete="off" autoCapitalize="none" />}
          </FormField>
        )}
        <FormField control={form.control} name="email" label="Email (optional)">
          {(field) => <Input {...field} type="email" autoComplete="off" />}
        </FormField>
        <FormField
          control={form.control}
          name="role_ids"
          label="Roles"
          hint={isSelf ? 'You cannot change your own roles.' : undefined}
        >
          {(field) => (
            <Select
              {...field}
              mode="multiple"
              disabled={isSelf}
              loading={roles.isPending}
              optionFilterProp="label"
              options={(roles.data ?? []).map((role) => ({ value: role.id, label: role.name }))}
            />
          )}
        </FormField>
        {!user && (
          <FormField
            control={form.control}
            name="password"
            label="Temporary password"
            hint="At least 10 characters. The user must replace it when they first sign in."
          >
            {(field) => <Input.Password {...field} autoComplete="new-password" />}
          </FormField>
        )}
      </Form>
    </Modal>
  )
}
