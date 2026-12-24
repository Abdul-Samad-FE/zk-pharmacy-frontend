import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'

import {
  adminUser,
  batch,
  failure,
  fakeApi,
  pageOf,
  product,
  session,
} from '../../test/fakeApi'
import { renderApp } from '../../test/renderApp'
import { actionText, changesOf } from './activityText'

afterEach(() => vi.useRealTimers())

const rowOf = async (name) =>
  within((await screen.findByText(name, { selector: 'td' })).closest('tr'))

const valueRow = {
  id: 1,
  name: 'Gloves',
  product_code: 'GLV',
  product_type: 'surgical',
  quantity: 1200,
  value: '9999999999.99',
  unusable_value: '0.00',
  units_without_cost: 0,
}

const stockValue = {
  ...pageOf(valueRow),
  totals: [{ ...valueRow, products: 3, value: '10000000000.01' }],
}

test('stock value has exact amounts and totals', async () => {
  fakeApi({ 'GET /reports/stock-value': stockValue })
  renderApp('/reports/stock-value')
  expect((await rowOf('Gloves')).getByText(/9,999,999,999\.99$/)).toBeInTheDocument()
  expect(screen.getByText('Surgical (3 products)')).toBeInTheDocument()
  expect(screen.getByText(/10,000,000,000\.01/)).toBeInTheDocument()
})

test('switching reports drops the filters of the previous one', async () => {
  const api = fakeApi({
    'GET /reports/stock-value': stockValue,
    'GET /reports/expiry': {
      ...pageOf({ ...batch(1), value: null, expiry_status: 'danger' }),
      total_quantity: 40,
      total_value: '0.00',
    },
  })
  renderApp('/reports/stock-value?product_type=surgical')
  await rowOf('Gloves')
  await userEvent.click(screen.getByRole('tab', { name: 'Expiry' }))
  expect((await rowOf('Surgical gloves')).getByText('Danger')).toBeInTheDocument()
  expect(api.requests('GET /reports/expiry')[0].params).toEqual({ page: 1, page_size: 20 })
})

test('sales open first, by day and without product filters', async () => {
  const figures = {
    sales: 2,
    gross: '55.00',
    discounts: '5.00',
    refunds: '18.00',
    net: '32.00',
    cash: '36.00',
    card: '5.00',
    transfer: '-9.00',
  }
  fakeApi({
    'GET /reports/sales': { ...pageOf({ day: '2026-12-24', ...figures }), totals: figures },
  })
  renderApp('/reports')
  expect((await rowOf('24 Dec 2026')).getByText(/-.*9\.00/)).toBeInTheDocument()
  expect(screen.queryByLabelText('Filter by type')).not.toBeInTheDocument()
})

test('profit is left out, not guessed, when units have no cost', async () => {
  const figures = {
    units_sold: 3,
    units_returned: 0,
    net: '14.00',
    cost: null,
    profit: null,
    units_without_cost: 3,
  }
  const row = { id: 1, name: 'Drops', product_code: 'DRP', ...figures }
  fakeApi({ 'GET /reports/product-sales': { ...pageOf(row), totals: figures } })
  renderApp('/reports/profit')
  expect((await rowOf('Drops')).getAllByText('–')).toHaveLength(2)
  expect(screen.getByText('without 3 units that have no cost')).toBeInTheDocument()
})

test('low stock shows how much is missing', async () => {
  fakeApi({
    'GET /reports/low-stock': pageOf(
      product(1, 'Masks', { usable_quantity: 3, stock_level: 'low', minimum_stock: 10 }),
    ),
  })
  renderApp('/reports/low-stock')
  expect((await rowOf('Masks')).getByText('7')).toBeInTheDocument()
})

test('stock changes start with this month, by the date in Karachi', async () => {
  // Still 31 December in UTC, already 1 January at the pharmacy.
  vi.useFakeTimers({ now: new Date('2026-12-31T20:00:00Z'), toFake: ['Date'] })
  const row = {
    id: 1,
    name: 'Gloves',
    product_code: 'GLV',
    opening: 10,
    added: 5,
    sold: 0,
    issued: -3,
    written_off: 0,
    corrected: 0,
    closing: 12,
  }
  const api = fakeApi({ 'GET /reports/movement-summary': pageOf(row) })
  renderApp('/reports/movements')
  const cells = await rowOf('Gloves')
  expect(cells.getByText('+5')).toBeInTheDocument()
  expect(cells.getByText('−3')).toBeInTheDocument()
  expect(api.requests('GET /reports/movement-summary')[0].params).toMatchObject({
    date_from: '2027-01-01',
    date_to: '2027-01-01',
  })
})

test('an export uses the filters on screen, and says why it failed', async () => {
  const api = fakeApi({
    'GET /reports/stock-value': stockValue,
    'GET /reports/stock-value/export': failure(422, 'validation_error', 'Too many rows.'),
  })
  renderApp('/reports/stock-value?product_type=surgical')
  await rowOf('Gloves')
  await userEvent.click(screen.getByRole('button', { name: /Export/ }))
  expect(await screen.findByText('Too many rows.')).toBeInTheDocument()
  expect(api.requests('GET /reports/stock-value/export')[0].params).toEqual({
    product_type: 'surgical',
  })
})

test('activity is in plain words and shows what changed', async () => {
  const api = fakeApi({
    'GET /users': pageOf({ ...adminUser, role: { id: 1, name: 'Super Admin' }, is_active: true }),
    'GET /activity': pageOf({
      id: 5,
      occurred_at: '2026-12-24T20:30:00Z',
      user_name: 'Test Admin',
      action: 'product.updated',
      subject: 'Gloves',
      before: { selling_price: '10.00' },
      after: { selling_price: '12.00' },
    }),
  })
  renderApp('/admin/activity?area=products')
  const row = await rowOf('Edited a product')
  expect(row.getByText('25 Dec 2026, 01:30')).toBeInTheDocument()
  await userEvent.click(row.getByRole('button', { name: /expand/i }))
  expect(await screen.findByText('Selling price: 10.00 → 12.00')).toBeInTheDocument()
  expect(api.requests('GET /activity')[0].params.area).toBe('products')
})

test('unknown actions and older field names are still readable', () => {
  expect(actionText('stock.issued')).toBe('Stock: Issued')
  expect(actionText('something.new')).toBe('something.new')
  expect(changesOf({ before: null, after: { sku: 'A', product_id: 4, is_active: true } })).toEqual([
    { field: 'Product code', before: undefined, after: 'A' },
    { field: 'Is active', before: undefined, after: 'yes' },
  ])
})

test('without the permission there is no report and no request', async () => {
  const assistant = { ...adminUser, permissions: ['dashboard.view', 'inventory.view'] }
  const api = fakeApi({ 'POST /auth/refresh': session(assistant) })
  renderApp('/reports')
  expect(await screen.findByRole('heading', { name: 'No access' })).toBeInTheDocument()
  await waitFor(() => expect(api.requests('GET /reports/sales')).toHaveLength(0))
})

test('an unknown report says so', async () => {
  fakeApi()
  renderApp('/reports/toString')
  expect(await screen.findByText('There is nothing at this address.')).toBeInTheDocument()
})
