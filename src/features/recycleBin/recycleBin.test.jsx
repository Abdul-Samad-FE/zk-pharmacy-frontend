import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { adminUser, failure, fakeApi, pageOf, session } from '../../test/fakeApi'
import { renderApp } from '../../test/renderApp'

const sale = {
  id: 7,
  number: '000007',
  section: 'general',
  occurred_at: '2026-12-24T20:30:00Z',
  customer_name: 'Samad',
  payment_method: 'cash',
  subtotal: '30.30',
  discount: '0.00',
  total: '30.30',
  refunded: '0.00',
  user_name: 'Test Admin',
  can_delete: true,
}
const deleted = {
  id: 7,
  number: '000007',
  occurred_at: '2026-12-24T20:30:00Z',
  customer_name: null,
  total: '30.30',
  deleted_at: '2026-12-25T10:00:00Z',
  deleted_by: 'Second Admin',
}

const withoutBin = {
  ...adminUser,
  role: 'Shop Assistant',
  permissions: ['sales.view', 'sales.create', 'reports.view'],
}

test('deleting a sale asks first, then removes it from the list', async () => {
  const api = fakeApi({ 'GET /sales': pageOf(sale), 'DELETE /sales/7': null })
  renderApp('/sales/history')
  await userEvent.click(await screen.findByRole('button', { name: 'Delete invoice 000007' }))
  const dialog = within(await screen.findByRole('dialog'))
  expect(dialog.getAllByText('Delete invoice 000007?').length).toBeGreaterThan(0)
  expect(api.requests('DELETE /sales/7')).toHaveLength(0)

  api.handlers['GET /sales'] = pageOf()
  await userEvent.click(dialog.getByRole('button', { name: 'Delete' }))
  expect(await screen.findByText('Invoice 000007 moved to the Recycle Bin')).toBeInTheDocument()
  expect(await screen.findByText('No sales yet')).toBeInTheDocument()
  expect(api.requests('DELETE /sales/7')).toHaveLength(1)
})

const openDeleteDialog = async () => {
  await userEvent.click(await screen.findByRole('button', { name: 'Delete invoice 000007' }))
  return within(await screen.findByRole('dialog'))
}

test('going back deletes nothing', async () => {
  const api = fakeApi({ 'GET /sales': pageOf(sale) })
  renderApp('/sales/history')
  await userEvent.click((await openDeleteDialog()).getByRole('button', { name: 'Cancel' }))
  expect(api.requests('DELETE /sales/7')).toHaveLength(0)
  expect(screen.getByText('000007')).toBeInTheDocument()
})

test('a refused deletion says why', async () => {
  const refusal = 'Gloves is inactive. Activate it before putting it back.'
  fakeApi({
    'GET /sales': pageOf(sale),
    'DELETE /sales/7': failure(409, 'conflict', refusal),
  })
  renderApp('/sales/history')
  await userEvent.click((await openDeleteDialog()).getByRole('button', { name: 'Delete' }))
  expect(await screen.findByText(refusal)).toBeInTheDocument()
})

test('only sales that the API lets this user delete have the button', async () => {
  const others = { ...sale, id: 8, number: '000008', can_delete: false }
  fakeApi({ 'GET /sales': pageOf(sale, others), 'POST /auth/refresh': session(withoutBin) })
  renderApp('/sales/history')
  await screen.findByRole('button', { name: 'Open invoice 000007' })
  const buttons = screen.getAllByRole('button', { name: /^Delete invoice/ })
  expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual(['Delete invoice 000007'])
})

test('the bin shows deleted sales and restores one after asking', async () => {
  const api = fakeApi({
    'GET /recycle-bin/sales': pageOf(deleted),
    'POST /recycle-bin/sales/7/restore': null,
  })
  renderApp('/admin/recycle-bin')
  const row = within((await screen.findByText('000007')).closest('tr'))
  for (const text of ['–', '25 Dec 2026, 01:30', '25 Dec 2026, 15:00', 'Second Admin', /30\.30/]) {
    expect(row.getByText(text)).toBeInTheDocument()
  }
  await userEvent.click(row.getByRole('button', { name: 'Restore invoice 000007' }))
  const dialog = within(await screen.findByRole('dialog'))
  expect(api.requests('POST /recycle-bin/sales/7/restore')).toHaveLength(0)

  api.handlers['GET /recycle-bin/sales'] = pageOf()
  await userEvent.click(dialog.getByRole('button', { name: 'Restore' }))
  expect(await screen.findByText('Invoice 000007 restored')).toBeInTheDocument()
  expect(await screen.findByText('The Recycle Bin is empty')).toBeInTheDocument()
  expect(api.requests('POST /recycle-bin/sales/7/restore')).toHaveLength(1)
})

test('a refused restoration says what is missing', async () => {
  const reason = 'Gloves: this sale needs 3 from batch LOT-1, but only 1 left.'
  fakeApi({
    'GET /recycle-bin/sales': pageOf(deleted),
    'POST /recycle-bin/sales/7/restore': failure(409, 'not_enough_stock', reason),
  })
  renderApp('/admin/recycle-bin')
  await userEvent.click(await screen.findByRole('button', { name: 'Restore invoice 000007' }))
  const dialog = within(await screen.findByRole('dialog'))
  await userEvent.click(dialog.getByRole('button', { name: 'Restore' }))
  expect(await screen.findByText(reason)).toBeInTheDocument()
  expect(screen.getByText('000007')).toBeInTheDocument()
})

test('a list that cannot be loaded says so', async () => {
  fakeApi({ 'GET /recycle-bin/sales': failure(503, 'database_unavailable', 'Database is down.') })
  renderApp('/admin/recycle-bin')
  expect(await screen.findByText('Database is down.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
})

test('other roles see no menu entry, and the address requests nothing', async () => {
  const api = fakeApi({ 'POST /auth/refresh': session(withoutBin) })
  renderApp('/admin/recycle-bin')
  expect(await screen.findByRole('heading', { name: 'No access' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /Recycle Bin/ })).not.toBeInTheDocument()
  expect(api.requests('GET /recycle-bin/sales')).toHaveLength(0)
})
