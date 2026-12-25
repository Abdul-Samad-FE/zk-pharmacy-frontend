import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { adminUser, failure, fakeApi, session } from '../../test/fakeApi'
import { renderApp } from '../../test/renderApp'

const expired = failure(401, 'not_authenticated', 'Your session has expired.')
const signedOut = { 'POST /auth/refresh': expired }

async function submitLogin(username, password) {
  if (username) await userEvent.type(await screen.findByLabelText('Username'), username)
  if (password) await userEvent.type(screen.getByLabelText('Password'), password)
  await userEvent.click(await screen.findByRole('button', { name: 'Sign in' }))
}

test('signing in returns to the requested page and keeps the token out of storage', async () => {
  const api = fakeApi({ ...signedOut, 'POST /auth/login': session(adminUser, 'secret-token') })
  const router = renderApp('/inventory/products')
  await submitLogin('admin', 'some-password')
  expect(await screen.findByText('Surgical gloves')).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/inventory/products')
  expect(api.requests('GET /products')[0].authorization).toBe('Bearer secret-token')
  expect(JSON.stringify({ ...localStorage, ...sessionStorage })).not.toContain('secret-token')
})

test('login requires both fields', async () => {
  const api = fakeApi(signedOut)
  renderApp('/login')
  await submitLogin()
  expect(await screen.findByText('Enter your username')).toBeInTheDocument()
  expect(screen.getByText('Enter your password')).toBeInTheDocument()
  expect(api.requests('POST /auth/login')).toHaveLength(0)
})

test('a rejected login shows the reason, clears the password and does not refresh', async () => {
  const api = fakeApi({
    ...signedOut,
    'POST /auth/login': failure(401, 'invalid_credentials', 'Username or password is incorrect.'),
  })
  renderApp('/login')
  await submitLogin('admin', 'wrong')
  expect(await screen.findByText('Username or password is incorrect.')).toBeInTheDocument()
  expect(screen.getByLabelText('Password')).toHaveValue('')
  expect(screen.getByLabelText('Username')).toHaveValue('admin')
  expect(api.requests('POST /auth/refresh')).toHaveLength(1)
})

test('an expired access token is renewed once and the requests repeated', async () => {
  let refreshes = 0
  const onlyNewToken = (data) => (call) => (call.authorization === 'Bearer new' ? data : expired)
  const api = fakeApi({
    'POST /auth/refresh': () => session(adminUser, refreshes++ === 0 ? 'old' : 'new'),
  })
  for (const key of ['GET /dashboard/summary', 'GET /dashboard/kpis', 'GET /health/ready']) {
    api.handlers[key] = onlyNewToken(api.handlers[key])
  }
  renderApp('/')
  expect(await screen.findByText('System connected')).toBeInTheDocument()
  expect(await screen.findByText('Total Stock Cost')).toBeInTheDocument()
  expect(refreshes).toBe(2)
})

test('an ended session returns to sign-in with an explanation', async () => {
  let refreshes = 0
  fakeApi({
    'POST /auth/refresh': () => (refreshes++ === 0 ? session() : expired),
    'GET /products': expired,
  })
  const router = renderApp('/inventory/products')
  expect(await screen.findByText('Your session has ended. Sign in again.')).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/login')
})

test('an unreachable server is not treated as signed out', async () => {
  const api = fakeApi({ 'POST /auth/refresh': failure(503, 'database_unavailable', 'Down.') })
  renderApp('/')
  expect(await screen.findByText('Down.')).toBeInTheDocument()
  api.handlers['POST /auth/refresh'] = session()
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
})

test('a temporary password must be replaced before anything else opens', async () => {
  const temporary = { ...adminUser, must_change_password: true }
  const api = fakeApi({
    'POST /auth/refresh': session(temporary),
    'POST /auth/change-password': '',
  })
  const router = renderApp('/admin/users')
  await userEvent.type(await screen.findByLabelText('Current password'), 'temporary-pass')
  await userEvent.type(screen.getByLabelText('New password'), 'my-own-phrase')
  await userEvent.type(screen.getByLabelText('Repeat new password'), 'different')
  const submit = screen.getByRole('button', { name: 'Change password' })
  await userEvent.click(submit)
  expect(await screen.findByText('The passwords do not match')).toBeInTheDocument()
  expect(api.calls.map((call) => call.key)).toEqual(['POST /auth/refresh'])

  await userEvent.clear(screen.getByLabelText('Repeat new password'))
  await userEvent.type(screen.getByLabelText('Repeat new password'), 'my-own-phrase')
  await userEvent.click(submit)
  await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  expect(api.requests('POST /auth/change-password')[0].body).toEqual({
    current_password: 'temporary-pass',
    new_password: 'my-own-phrase',
  })
})

test('signing out tells the server; a failure is reported, not hidden', async () => {
  const api = fakeApi({ 'POST /auth/logout': failure(503, 'database_unavailable', 'Down.') })
  const router = renderApp('/')
  const signOut = async () => {
    await userEvent.click(await screen.findByRole('button', { name: 'User menu' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Sign out' }))
  }
  await signOut()
  expect(await screen.findByText(/You are still signed in/)).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/')

  api.handlers['POST /auth/logout'] = ''
  await signOut()
  await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
})
