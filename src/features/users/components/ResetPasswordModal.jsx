import { zodResolver } from '@hookform/resolvers/zod'
import { App, Input, Modal } from 'antd'
import { useForm } from 'react-hook-form'

import { Form, FormField } from '../../../components/common/Form'
import { useServerErrors } from '../../../hooks/useServerErrors'
import { useResetPassword } from '../hooks/useUsers'
import { resetPasswordSchema } from '../userSchemas'

const FORM_ID = 'reset-password-form'

export function ResetPasswordModal({ user, onClose }) {
  const { message } = App.useApp()
  const reset = useResetPassword()
  const form = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '' },
  })
  const { formError, run } = useServerErrors(form)

  const onSubmit = async ({ password }) => {
    if (await run(() => reset.mutateAsync({ id: user.id, password }))) {
      message.success(`Password reset for ${user.full_name}`)
      onClose()
    }
  }

  return (
    <Modal
      open
      title={`Reset password for ${user.full_name}`}
      okText="Reset password"
      okButtonProps={{ htmlType: 'submit', form: FORM_ID }}
      confirmLoading={form.formState.isSubmitting}
      onCancel={onClose}
      mask={{ closable: false }}
    >
      <Form id={FORM_ID} onSubmit={form.handleSubmit(onSubmit)} error={formError}>
        <FormField
          control={form.control}
          name="password"
          label="Temporary password"
          hint="They will be signed out everywhere and must choose a new password."
        >
          {(field) => <Input.Password {...field} autoComplete="new-password" autoFocus />}
        </FormField>
      </Form>
    </Modal>
  )
}
