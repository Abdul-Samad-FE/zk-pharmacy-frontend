import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { failure, fakeApi, pageOf } from '../../test/fakeApi'
import { renderApp } from '../../test/renderApp'

const role = { id: 4, code: 'CASHIER', name: 'Cashier' }
const person = (id, name, extra) => ({
  id,
  username: name.toLowerCase(),
  full_name: name,
  email: null,
  is_active: true,
  must_change_password: false,
  last_login_at: null,
  roles: [role],
  can_edit: true,
  ...extra,
})

const rowOf = async (name) => (await screen.findByText(name, { selector: 'td' })).closest('tr')

test('actions match what the API allows', async () => {
  fakeApi({
    'GET /users': pageOf(person(1, 'Self'), person(2, 'Staff'), person(3, 'Boss', { can_edit: false })),
    'GET /users/assignable-roles': [role],
  })
  renderApp('/admin/users')
  const buttons = async (name) =>
    within(await rowOf(name)).queryAllByRole('button').map((button) => button.textContent)
  expect(await buttons('Self')).toEqual(['Edit'])
  expect(await buttons('Staff')).toEqual(['Edit', 'Reset password', 'Deactivate'])
  expect(await buttons('Boss')).toEqual([])
})

test('deactivation asks first', async () => {
  const api = fakeApi({
    'GET /users': pageOf(person(2, 'Staff')),
    'GET /users/assignable-roles': [role],
    'PATCH /users/2': person(2, 'Staff', { is_active: false }),
  })
  renderApp('/admin/users')
  await userEvent.click(
    within(await rowOf('Staff')).getByRole('button', { name: 'Deactivate' }),
  )
  const dialog = await screen.findByRole('dialog')
  expect(api.requests('PATCH /users/2')).toHaveLength(0)
  await userEvent.click(within(dialog).getByRole('button', { name: 'Deactivate' }))
  await waitFor(() => expect(api.requests('PATCH /users/2')[0].body).toEqual({ is_active: false }))
})

test('a duplicate username is shown next to the field', async () => {
  const message = 'This username is already in use.'
  const api = fakeApi({
    'GET /users': pageOf(),
    'GET /users/assignable-roles': [role],
    'POST /users': failure(409, 'conflict', message, [{ field: 'body.username', message }]),
  })
  renderApp('/admin/users')
  await userEvent.click(await screen.findByRole('button', { name: 'New user' }))
  const dialog = within(await screen.findByRole('dialog'))
  await userEvent.type(dialog.getByLabelText('Full name'), 'New Person')
  await userEvent.type(dialog.getByLabelText('Username'), 'staff')
  await userEvent.type(dialog.getByLabelText('Temporary password'), 'temporary-pass')
  await userEvent.click(dialog.getByRole('button', { name: /Create user/ }))
  expect(await dialog.findByText('Choose at least one role')).toBeInTheDocument()

  await userEvent.click(dialog.getByLabelText('Roles'))
  await userEvent.click(await screen.findByTitle('Cashier', { selector: '.ant-select-item' }))
  await userEvent.click(dialog.getByRole('button', { name: /Create user/ }))
  expect(await dialog.findByText(message)).toBeInTheDocument()
  expect(api.requests('POST /users')[0].body).toEqual({
    full_name: 'New Person',
    username: 'staff',
    email: null,
    role_ids: [4],
    password: 'temporary-pass',
  })
})
