import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Input } from 'antd'
import { useForm } from 'react-hook-form'
import { Navigate, useLocation } from 'react-router'
import styled from 'styled-components'

import { Form, FormField } from '../../../components/common/Form'
import { useServerErrors } from '../../../hooks/useServerErrors'
import { useAuth } from '../AuthContext'
import { loginSchema } from '../authSchemas'
import { APP_FULL_NAME } from '../../../constants/app'
import { AuthLayout } from '../components/AuthLayout'

const Notice = styled.div`
  margin-bottom: 16px;
`

export function LoginPage() {
  const { status, notice, signIn } = useAuth()
  const { state } = useLocation()
  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  })
  const { formError, run } = useServerErrors(form)

  if (status === 'signedIn') return <Navigate to={state?.from ?? '/'} replace />

  const onSubmit = async (values) => {
    if (!(await run(() => signIn(values)))) {
      form.resetField('password')
      form.setFocus('password')
    }
  }

  return (
    <AuthLayout name={APP_FULL_NAME} title="Sign in">
      {notice && !formError && (
        <Notice role="status">
          <Alert type="info" showIcon title={notice} />
        </Notice>
      )}
      <Form onSubmit={form.handleSubmit(onSubmit)} error={formError}>
        <FormField control={form.control} name="username" label="Username">
          {(field) => <Input {...field} autoComplete="username" autoCapitalize="none" autoFocus />}
        </FormField>
        <FormField control={form.control} name="password" label="Password">
          {(field) => <Input.Password {...field} autoComplete="current-password" />}
        </FormField>
        <Button type="primary" htmlType="submit" block loading={form.formState.isSubmitting}>
          Sign in
        </Button>
      </Form>
    </AuthLayout>
  )
}
