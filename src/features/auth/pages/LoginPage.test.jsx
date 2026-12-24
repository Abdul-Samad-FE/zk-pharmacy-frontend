import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import { apiClient } from '../../../services/apiClient'
import { renderApp } from '../../../test/renderApp'

test('requires both fields', async () => {
  renderApp('/login')
  await userEvent.click(await screen.findByRole('button', { name: 'Sign in' }))
  expect(await screen.findByText('Enter your username')).toBeInTheDocument()
  expect(screen.getByText('Enter your password')).toBeInTheDocument()
  expect(screen.queryByText('Sign-in is not available yet')).not.toBeInTheDocument()
})

test('does not pretend to sign in, and sends nothing', async () => {
  const request = vi.spyOn(apiClient, 'request')
  const router = renderApp('/login')
  await userEvent.type(await screen.findByLabelText('Username'), 'someone')
  await userEvent.type(screen.getByLabelText('Password'), 'a-password')
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  expect(await screen.findByText('Sign-in is not available yet')).toBeInTheDocument()
  expect(screen.getByLabelText('Password')).toHaveValue('')
  expect(router.state.location.pathname).toBe('/login')
  expect(request).not.toHaveBeenCalled()
})
