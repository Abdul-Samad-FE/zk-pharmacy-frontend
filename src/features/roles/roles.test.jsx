import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { fakeApi, pageOf } from '../../test/fakeApi'
import { renderApp } from '../../test/renderApp'

const permissions = [
  { code: 'users.view', module: 'users', description: 'View users' },
  { code: 'stock_adjustments.approve', module: 'stock_adjustments', description: 'Approve' },
]
const role = (id, name, extra) => ({
  id,
  code: name.toUpperCase(),
  name,
  description: null,
  can_edit: true,
  user_count: 2,
  permissions: [],
  ...extra,
})

test('edits permissions, but cannot grant one the user lacks', async () => {
  const api = fakeApi({
    'GET /roles': pageOf(role(1, 'Super Admin', { can_edit: false }), role(4, 'Doctor')),
    'GET /permissions': permissions,
    'PATCH /roles/4': role(4, 'Doctor'),
  })
  renderApp('/admin/roles')
  await screen.findByText('Doctor', { selector: 'td' })
  const rows = screen.getAllByRole('row')
  const buttons = rows.flatMap((row) => within(row).queryAllByRole('button'))
  expect(buttons.map((button) => button.textContent)).toEqual(['View', 'Edit'])

  await userEvent.click(buttons[1])
  const drawer = within(await screen.findByRole('dialog'))
  expect(await drawer.findByRole('checkbox', { name: 'Approve' })).toBeDisabled()
  await userEvent.click(drawer.getByRole('checkbox', { name: 'View users' }))
  await userEvent.click(drawer.getByRole('button', { name: 'Save changes' }))
  await waitFor(() =>
    expect(api.requests('PATCH /roles/4')[0].body).toEqual({
      description: null,
      permissions: ['users.view'],
    }),
  )
})
