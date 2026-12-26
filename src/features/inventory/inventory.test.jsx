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
import { chooseVendor } from '../../test/chooseVendor'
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
  expect(dialog.getByText('Choose counter or credit stock')).toBeInTheDocument()
  expect(dialog.getByText('Enter what one unit cost')).toBeInTheDocument()
  expect(dialog.getByText('Choose the vendor')).toBeInTheDocument()
  await chooseVendor(dialog)
  expect(api.requests('POST /inventory/stock-in')).toHaveLength(0)
  await userEvent.click(dialog.getByLabelText(/^Counter/))
  await userEvent.type(dialog.getByLabelText('Cost per unit'), '2.50')
  expect(dialog.getByText(/Total stock cost/)).toHaveTextContent(/100\.00/)
  await userEvent.type(dialog.getByLabelText('Expiry date'), '24 Mar 2030{Enter}')
  await userEvent.click(dialog.getByRole('button', { name: /Add stock/ }))
  await waitFor(() => expect(api.requests('GET /inventory/stock')).toHaveLength(2))
  expect(api.requests('POST /inventory/stock-in')[0].body).toEqual({
    product_id: 1,
    kind: 'received',
    purchase_type: 'counter',
    vendor_id: 3,
    initial_payment: null,
    payment_received_by: null,
    quantity: 40,
    expiry_date: '2030-03-24',
    batch_number: null,
    manufacturing_date: null,
    unit_cost: '2.5',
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

test('credit stock takes a first payment, but not more than it cost', async () => {
  const api = fakeApi({ 'POST /inventory/stock-in': [movement(1)] })
  renderApp('/inventory/stock')
  const dialog = await openDialog('Add')
  const save = () => userEvent.click(dialog.getByRole('button', { name: /Add stock/ }))
  await userEvent.type(dialog.getByLabelText('Quantity'), '3')
  await userEvent.type(dialog.getByLabelText('Expiry date'), '24 Mar 2030{Enter}')
  await userEvent.type(dialog.getByLabelText('Cost per unit'), '33.35')
  await chooseVendor(dialog)
  await userEvent.click(dialog.getByLabelText(/^Credit/))
  const paidNow = dialog.getByLabelText('Paid now (optional)')
  await userEvent.type(paidNow, '100.06')
  await save()
  expect(await dialog.findByText('This is more than the total cost')).toBeInTheDocument()
  await userEvent.clear(paidNow)
  await userEvent.type(paidNow, '20.05')
  expect(dialog.getByText(/Left to pay/)).toHaveTextContent(/80\.00/)
  await save()
  expect(await dialog.findByText('Enter who received the money')).toBeInTheDocument()
  await userEvent.type(dialog.getByLabelText('Received by'), 'Bilal')
  await save()
  await waitFor(() =>
    expect(api.requests('POST /inventory/stock-in')[0].body).toMatchObject({
      purchase_type: 'credit',
      vendor_id: 3,
      unit_cost: '33.35',
      initial_payment: '20.05',
      payment_received_by: 'Bilal',
    }),
  )
})

const purchase = { total_cost: '100.00', initial_payment: '20.00', paid: '20.00', balance: '80.00' }
const creditEntry = movement(1, { purchase_type: 'credit', purchase })
const payment = (id, extra) => ({
  id,
  occurred_at: '2026-12-24T20:30:00Z',
  amount: '20.00',
  is_initial: false,
  received_by: 'Bilal',
  note: null,
  user_name: 'Test Admin',
  cancelled_at: null,
  cancelled_by: null,
  cancel_reason: null,
  movement_id: 1,
  product: { id: 1, name: 'Surgical gloves', product_code: 'CODE-1' },
  batch_number: 'LOT-1',
  reference: null,
  vendor: { id: 3, name: 'Lahore Medico' },
  counts: true,
  ...extra,
})

test('the payment button opens the form, which needs an amount and a receiver', async () => {
  const api = fakeApi({
    'GET /inventory/movements': pageOf(creditEntry),
    'POST /inventory/movements/1/payments': { ...purchase, paid: '100.00', balance: '0.00' },
  })
  renderApp('/inventory/movements')
  await userEvent.click(await screen.findByRole('tab', { name: 'Credit Stock' }))
  await userEvent.click(screen.getByLabelText('Only with a balance left'))
  await waitFor(() =>
    expect(api.requests('GET /inventory/movements').at(-1).params).toMatchObject({
      group: 'credit',
      unpaid: 'true',
    }),
  )
  await userEvent.click(await screen.findByRole('button', { name: 'Payment' }))
  const dialog = within(await screen.findByRole('dialog'))
  expect(dialog.getByText('Outstanding Balance').parentElement).toHaveTextContent(/80\.00/)
  const save = () => userEvent.click(dialog.getByRole('button', { name: /Save payment/ }))
  await userEvent.type(dialog.getByLabelText('Amount paid'), '80.01')
  await save()
  expect(await dialog.findByText(/^Only .*80\.00 is left to pay$/)).toBeInTheDocument()
  expect(dialog.getByText('Enter who received the money')).toBeInTheDocument()
  expect(api.requests('POST /inventory/movements/1/payments')).toHaveLength(0)
  await userEvent.click(dialog.getByRole('button', { name: 'Pay all of it' }))
  await userEvent.type(dialog.getByLabelText('Received by'), 'Bilal')
  await save()
  expect(await screen.findByText(/now paid in full/)).toBeInTheDocument()
  const sent = api.requests('POST /inventory/movements/1/payments')[0].body
  expect(sent).toMatchObject({ amount: '80.00', received_by: 'Bilal', note: null })
  expect(sent.request_key).toMatch(/^[0-9a-f-]{36}$/)
})

test('payment records have their own tab with filters, export and cancelling', async () => {
  const api = fakeApi({
    'GET /inventory/movements': pageOf(creditEntry),
    'GET /inventory/credit-payments': pageOf(
      payment(2),
      payment(1, { received_by: null, is_initial: true, counts: false }),
    ),
    'GET /inventory/credit-payments/export': failure(422, 'validation_error', 'Too many rows.'),
    'POST /inventory/payments/2/cancel': purchase,
  })
  renderApp('/inventory/movements?group=credit&unpaid=true')
  await userEvent.click(await screen.findByRole('button', { name: 'Payment' }))
  await userEvent.click(await screen.findByRole('link', { name: 'Payment records' }))
  expect(await screen.findByText('Bilal')).toBeInTheDocument()
  expect(screen.getByRole('tab', { name: 'Credit Payments' })).toHaveAttribute(
    'aria-selected',
    'true',
  )
  expect(screen.getByText('Not recorded')).toBeInTheDocument()
  expect(screen.getAllByText('Lahore Medico')).toHaveLength(2)
  expect(screen.getByText('Stock entry cancelled')).toBeInTheDocument()
  expect(api.requests('GET /inventory/credit-payments')[0].params).toEqual({
    movement_id: '1',
    page: 1,
    page_size: 20,
  })
  await userEvent.click(screen.getByRole('button', { name: /Export/ }))
  expect(await screen.findByText('Too many rows.')).toBeInTheDocument()
  expect(api.requests('GET /inventory/credit-payments/export')[0].params).toEqual({
    movement_id: '1',
  })
  await userEvent.click(screen.getByRole('button', { name: /Show all/ }))
  await waitFor(() =>
    expect(api.requests('GET /inventory/credit-payments').at(-1).params).not.toHaveProperty(
      'movement_id',
    ),
  )

  await userEvent.click(screen.getByRole('button', { name: 'Cancel payment' }))
  await userEvent.type(
    await screen.findByLabelText('Why is this payment being cancelled?'),
    'Typed twice',
  )
  await userEvent.click(screen.getAllByRole('button', { name: /Cancel payment/ }).at(-1))
  await waitFor(() =>
    expect(api.requests('POST /inventory/payments/2/cancel')[0].body).toEqual({
      reason: 'Typed twice',
    }),
  )
})

test('someone who can only look sees payments without buttons to change them', async () => {
  const viewer = { ...adminUser, permissions: ['inventory.view', 'reports.view'] }
  fakeApi({
    'POST /auth/refresh': session(viewer),
    'GET /inventory/movements': pageOf(creditEntry),
    'GET /inventory/credit-payments': pageOf(payment(1)),
  })
  renderApp('/inventory/movements?group=credit')
  await userEvent.click(await screen.findByRole('button', { name: 'Payment' }))
  expect(await screen.findByText('Outstanding Balance')).toBeInTheDocument()
  expect(screen.queryByLabelText('Amount paid')).not.toBeInTheDocument()
  await userEvent.click(screen.getByRole('link', { name: 'Payment records' }))
  expect(await screen.findByText('Bilal')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Cancel payment' })).not.toBeInTheDocument()
})

test('the payments tab is hidden from someone who may not see amounts', async () => {
  const viewer = { ...adminUser, permissions: ['inventory.view'] }
  fakeApi({ 'POST /auth/refresh': session(viewer) })
  renderApp('/inventory/movements')
  expect(await screen.findByRole('tab', { name: 'Credit Stock' })).toBeInTheDocument()
  expect(screen.queryByRole('tab', { name: 'Credit Payments' })).not.toBeInTheDocument()
})
