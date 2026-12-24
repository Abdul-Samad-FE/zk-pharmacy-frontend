import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import {
  adminUser,
  batch,
  failure,
  fakeApi,
  movement,
  pageOf,
  product,
  session,
} from '../../test/fakeApi'
import { renderApp } from '../../test/renderApp'

const rowOf = async (name) =>
  within((await screen.findByText(name, { selector: 'td' })).closest('tr'))

async function openDialog(button) {
  await userEvent.click((await rowOf('Surgical gloves')).getByRole('button', { name: button }))
  return within(await screen.findByRole('dialog'))
}

test('stock shows usable units, what is not usable, and low levels in words', async () => {
  fakeApi({
    'GET /inventory/stock': pageOf(
      product(1, 'Gloves', { stock_quantity: 1015, usable_quantity: 1003 }),
      product(2, 'Masks', { stock_quantity: 3, usable_quantity: 3, stock_level: 'low' }),
      product(3, 'Gauze', {
        stock_quantity: 0,
        usable_quantity: 0,
        stock_level: 'out',
        expiry_date: null,
        expiry_status: null,
      }),
    ),
  })
  renderApp('/inventory/stock')
  expect((await rowOf('Gloves')).getByText('+ 12 not usable')).toBeInTheDocument()
  expect((await rowOf('Masks')).getByText('Low')).toBeInTheDocument()
  expect((await rowOf('Gauze')).getByText('Out of stock')).toBeInTheDocument()
  expect((await rowOf('Gauze')).getByRole('button', { name: 'Remove' })).toBeDisabled()
})

test('a doctor can look at batches but not change stock', async () => {
  const doctor = { ...adminUser, role: 'Doctor', permissions: ['inventory.view'] }
  fakeApi({ 'POST /auth/refresh': session(doctor) })
  renderApp('/inventory/stock')
  const row = await rowOf('Surgical gloves')
  expect(row.getAllByRole('button').map((button) => button.textContent)).toEqual(['Batches'])
  const drawer = await openDialog('Batches')
  expect(await drawer.findByText('LOT-1')).toBeInTheDocument()
  expect(drawer.queryByRole('button', { name: 'Count' })).not.toBeInTheDocument()
})

test('adds stock and refreshes the list', async () => {
  const api = fakeApi({ 'POST /inventory/stock-in': [movement(1)] })
  renderApp('/inventory/stock')
  const dialog = await openDialog('Add')
  await userEvent.type(dialog.getByLabelText('Quantity'), '40')
  await userEvent.click(dialog.getByRole('button', { name: /Add stock/ }))
  expect(await dialog.findByText('Enter the expiry date')).toBeInTheDocument()
  expect(api.requests('POST /inventory/stock-in')).toHaveLength(0)
  await userEvent.type(dialog.getByLabelText('Expiry date'), '24 Mar 2030{Enter}')
  await userEvent.click(dialog.getByRole('button', { name: /Add stock/ }))
  await waitFor(() => expect(api.requests('GET /inventory/stock')).toHaveLength(2))
  expect(api.requests('POST /inventory/stock-in')[0].body).toEqual({
    product_id: 1,
    kind: 'received',
    quantity: 40,
    expiry_date: '2030-03-24',
    batch_number: null,
    manufacturing_date: null,
    unit_cost: null,
    reference: null,
    note: null,
  })
})

test('issuing says which batches to take, and shortages stay in the form', async () => {
  const message = 'Only 40 available.'
  const api = fakeApi({
    'POST /inventory/stock-out': failure(409, 'not_enough_stock', message, [
      { field: 'body.quantity', message },
    ]),
  })
  renderApp('/inventory/stock')
  const dialog = await openDialog('Remove')
  await userEvent.type(dialog.getByLabelText('Quantity'), '50')
  await userEvent.click(dialog.getByRole('button', { name: /Remove stock/ }))
  expect(await dialog.findByText(message)).toBeInTheDocument()

  api.handlers['POST /inventory/stock-out'] = [
    movement(2, { kind: 'issued', quantity: -30 }),
    movement(3, { kind: 'issued', quantity: -10, batch_number: null, expiry_date: null }),
  ]
  await userEvent.click(dialog.getByRole('button', { name: /Remove stock/ }))
  expect(await screen.findByText('30 from LOT-1, expires 31 Jan 2030')).toBeInTheDocument()
  expect(screen.getByText('10 from No batch number')).toBeInTheDocument()
  expect(api.requests('POST /inventory/stock-out')[1].body.batch_id).toBeNull()
})

test('a count sends the quantity that was on screen', async () => {
  const api = fakeApi({ 'POST /inventory/counts': [movement(2, { kind: 'counted' })] })
  renderApp('/inventory/stock')
  const drawer = await openDialog('Batches')
  await userEvent.click(await drawer.findByRole('button', { name: 'Count' }))
  await userEvent.type(await screen.findByLabelText('Units found on the shelf'), '37')
  await userEvent.click(screen.getByRole('button', { name: 'Save count' }))
  await waitFor(() =>
    expect(api.requests('POST /inventory/counts')[0].body).toEqual({
      batch_id: 1,
      expected_quantity: 40,
      counted_quantity: 37,
      note: null,
    }),
  )
})

test('removing an expired batch starts with the right reason and batch', async () => {
  const api = fakeApi({
    'GET /inventory/products/1/batches': [batch(4, { expiry_status: 'expired' })],
    'POST /inventory/stock-out': [movement(2, { kind: 'expired', quantity: -5 })],
  })
  renderApp('/inventory/stock')
  const drawer = await openDialog('Batches')
  await userEvent.click(await drawer.findByRole('button', { name: 'Remove' }))
  await userEvent.type(await screen.findByLabelText('Quantity'), '5')
  await userEvent.click(screen.getByRole('button', { name: 'Remove stock' }))
  await waitFor(() =>
    expect(api.requests('POST /inventory/stock-out')[0].body).toMatchObject({
      kind: 'expired',
      batch_id: 4,
    }),
  )
})

test('added and sold stock have their own tabs with the same filters', async () => {
  const api = fakeApi({ 'GET /inventory/movements': pageOf(movement(1)) })
  renderApp('/inventory/movements?kind=damaged&search=Gloves&page=2')
  const lastParams = () => api.requests('GET /inventory/movements').at(-1).params
  await userEvent.click(await screen.findByRole('tab', { name: 'Sold Stock' }))
  await waitFor(() =>
    expect(lastParams()).toEqual({ group: 'sold', search: 'Gloves', page: 1, page_size: 20 }),
  )
  expect(screen.getByLabelText('Search movements')).toHaveValue('Gloves')
  await userEvent.click(screen.getByLabelText('Filter by reason'))
  expect(await screen.findByTitle('Returned by customer')).toBeInTheDocument()
  expect(screen.queryByTitle('Damaged')).not.toBeInTheDocument()

  await userEvent.click(screen.getByRole('tab', { name: 'Added Stock' }))
  await waitFor(() => expect(lastParams()).toMatchObject({ group: 'added', search: 'Gloves' }))
  await userEvent.click(screen.getByRole('tab', { name: 'All' }))
  await waitFor(() => expect(lastParams()).not.toHaveProperty('group'))
})

test('history shows pharmacy time; an entry is cancelled once, with a reason', async () => {
  const api = fakeApi({
    'GET /inventory/movements': pageOf(
      movement(3, { kind: 'reversal', quantity: 2, reverses_id: 2 }),
      movement(2, { kind: 'issued', quantity: -2, reversed_by_id: 3 }),
      movement(1),
    ),
    'POST /inventory/movements/1/reverse': [movement(4)],
  })
  renderApp('/inventory/movements?kind=received')
  expect(await screen.findByText('Cancelled')).toBeInTheDocument()
  expect(screen.getAllByText('25 Dec 2026, 01:30')).toHaveLength(3)
  expect(api.requests('GET /inventory/movements')[0].params).toEqual({
    kind: 'received',
    page: 1,
    page_size: 20,
  })

  await userEvent.click(screen.getByRole('button', { name: 'Cancel entry' }))
  const dialog = within(await screen.findByRole('dialog'))
  const confirm = () => userEvent.click(dialog.getByRole('button', { name: /Cancel entry/ }))
  await confirm()
  expect(await dialog.findByText('Say why this is cancelled')).toBeInTheDocument()
  await userEvent.type(dialog.getByLabelText('Why is this entry being cancelled?'), 'Typed twice')
  await confirm()
  await waitFor(() =>
    expect(api.requests('POST /inventory/movements/1/reverse')[0].body).toEqual({
      note: 'Typed twice',
    }),
  )
})
