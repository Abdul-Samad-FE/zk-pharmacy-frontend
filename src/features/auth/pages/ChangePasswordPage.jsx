import { zodResolver } from '@hookform/resolvers/zod'
import { App, Button, Input } from 'antd'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import styled from 'styled-components'

import { Form, FormField } from '../../../components/common/Form'
import { useServerErrors } from '../../../hooks/useServerErrors'
import { changePassword } from '../api/authApi'
import { useAuth } from '../AuthContext'
import { changePasswordSchema } from '../authSchemas'
import { AuthLayout } from '../components/AuthLayout'

const Intro = styled.p`
  margin: -8px 0 16px;
`

const Actions = styled.div`
  display: grid;
  gap: 8px;
`

export function ChangePasswordPage() {
  const { user, passwordChanged, signOut } = useAuth()
  const { message } = App.useApp()
  const navigate = useNavigate()
  const form = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current_password: '', new_password: '', repeat_password: '' },
  })
  const { formError, run } = useServerErrors(form)
  const forced = user.must_change_password

  const onSubmit = async ({ current_password, new_password }) => {
    if (await run(() => changePassword({ current_password, new_password }))) {
      passwordChanged()
      message.success('Password changed')
      navigate('/')
    }
  }

  return (
    <AuthLayout title="Change password">
      <Intro>
        {forced
          ? 'You are using a temporary password. Choose your own to continue.'
          : 'You will be signed out on your other devices.'}
      </Intro>
      <Form onSubmit={form.handleSubmit(onSubmit)} error={formError}>
        <FormField control={form.control} name="current_password" label="Current password">
          {(field) => <Input.Password {...field} autoComplete="current-password" autoFocus />}
        </FormField>
        <FormField
          control={form.control}
          name="new_password"
          label="New password"
          hint="At least 10 characters, without your username."
        >
          {(field) => <Input.Password {...field} autoComplete="new-password" />}
        </FormField>
        <FormField control={form.control} name="repeat_password" label="Repeat new password">
          {(field) => <Input.Password {...field} autoComplete="new-password" />}
        </FormField>
        <Actions>
          <Button type="primary" htmlType="submit" loading={form.formState.isSubmitting}>
            Change password
          </Button>
          {forced ? (
            <Button onClick={() => run(signOut)}>Sign out</Button>
          ) : (
            <Button onClick={() => navigate(-1)}>Cancel</Button>
          )}
        </Actions>
      </Form>
    </AuthLayout>
  )
}
