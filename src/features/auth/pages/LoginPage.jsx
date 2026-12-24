import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Button, Form, Input } from 'antd'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router'
import styled from 'styled-components'

import { Brand } from '../../../components/common/Brand'
import { APP_NAME } from '../../../constants/app'
import { loginSchema } from '../loginSchema'

const Page = styled.div`
  display: grid;
  grid-template-rows: auto 1fr;
  min-height: 100vh;

  ${({ theme }) => theme.desktop} {
    grid-template-rows: none;
    grid-template-columns: minmax(320px, 2fr) 3fr;
  }
`

const BrandPanel = styled.header`
  padding: 20px;
  background: ${({ theme }) => theme.color.navy};
  color: ${({ theme }) => theme.color.onNavy};

  p {
    display: none;
    max-width: 34ch;
    margin: 20px 0 0;
    color: ${({ theme }) => theme.color.onNavyMuted};
  }

  ${({ theme }) => theme.desktop} {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 48px;

    p {
      display: block;
    }
  }
`

const FormPanel = styled.main`
  display: grid;
  align-content: center;
  justify-items: center;
  padding: 32px 20px;
  background: ${({ theme }) => theme.color.surface};

  > div {
    width: 100%;
    max-width: 360px;
  }

  h1 {
    margin: 0 0 20px;
    color: ${({ theme }) => theme.color.navy};
    font-size: 22px;
    font-weight: 600;
  }
`

const Notice = styled.div`
  margin-top: 16px;
`

function Field({ control, name, label, children }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Form.Item
          label={label}
          htmlFor={name}
          validateStatus={fieldState.error ? 'error' : undefined}
          help={fieldState.error && <span role="alert">{fieldState.error.message}</span>}
        >
          {children({ ...field, id: name, 'aria-invalid': Boolean(fieldState.error) })}
        </Form.Item>
      )}
    />
  )
}

export function LoginPage() {
  const [submitted, setSubmitted] = useState(false)
  const { control, handleSubmit, resetField } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  })

  // Phase 2 replaces this with the real sign-in request. Until then nothing is sent.
  const onSubmit = () => {
    resetField('password')
    setSubmitted(true)
  }

  return (
    <Page>
      <title>{`Sign in | ${APP_NAME}`}</title>
      <BrandPanel>
        <Brand large />
        <p>Medicine, Surgical and Operation Theatre inventory in one place.</p>
      </BrandPanel>
      <FormPanel>
        <div>
          <h1>Sign in</h1>
          <form noValidate onSubmit={handleSubmit(onSubmit)}>
            <Form component={false} layout="vertical">
              <Field control={control} name="username" label="Username">
                {(field) => <Input {...field} autoComplete="username" autoFocus />}
              </Field>
              <Field control={control} name="password" label="Password">
                {(field) => <Input.Password {...field} autoComplete="current-password" />}
              </Field>
              <Button type="primary" htmlType="submit" block>
                Sign in
              </Button>
            </Form>
          </form>
          {submitted && (
            <Notice>
              <Alert
                type="info"
                showIcon
                title="Sign-in is not available yet"
                description={
                  <>
                    User accounts are added in the next development phase. Your details were not
                    sent or saved. <Link to="/">Open the application preview</Link>
                  </>
                }
              />
            </Notice>
          )}
        </div>
      </FormPanel>
    </Page>
  )
}
