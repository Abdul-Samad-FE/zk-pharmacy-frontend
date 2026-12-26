import { Alert, Form as AntForm } from 'antd'
import { Controller } from 'react-hook-form'
import styled from 'styled-components'

const Problem = styled.div`
  margin-bottom: 16px;
`

/** Ant Design layout around a React Hook Form form. `error` is a form-level message. */
export function Form({ id, onSubmit, error, children }) {
  const submit = (event) => {
    // A dialog opened from inside a form must not submit that form too.
    event.stopPropagation()
    onSubmit(event)
  }
  return (
    <form id={id} noValidate onSubmit={submit}>
      {error && (
        <Problem role="alert">
          <Alert type="error" showIcon title={error} />
        </Problem>
      )}
      <AntForm component={false} layout="vertical">
        {children}
      </AntForm>
    </form>
  )
}

/** Labelled field. `children` receives the props to spread on the input. */
export function FormField({ control, name, label, hint, children }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <AntForm.Item
          label={label}
          htmlFor={name}
          extra={hint}
          validateStatus={fieldState.error ? 'error' : undefined}
          help={fieldState.error && <span role="alert">{fieldState.error.message}</span>}
        >
          {children({ ...field, id: name, 'aria-invalid': Boolean(fieldState.error) })}
        </AntForm.Item>
      )}
    />
  )
}
