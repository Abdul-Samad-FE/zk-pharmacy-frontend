import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'

import { adminUser, failure, fakeApi, pageOf, product, session } from '../../test/fakeApi'
import { renderApp } from '../../test/renderApp'
import { fromPaisa, toPaisa } from '../../utils/money'
import { receiptLines, refundOf } from './saleMath'

const gloves = product(1, 'Gloves', { selling_price: '10.10', usable_quantity: 5 })
const drops = product(2, 'Eye drops', {
  selling_price: '0.35',
  usable_quantity: 9,
  barcode: '8960001',
})
const gone = product(3, 'Gauze', { usable_quantity: 0 })

const item = (id, extra) => ({
  id,
  product_name: 'Gloves',
  product_code: 'CODE-1',
  batch_number: `LOT-${id}`,
  expiry_date: '2030-01-31',
  quantity: 2,
  returned_quantity: 0,
  unit_price: '10.10',
  net_amount: '20.20',
  refunded: '0.00',
  ...extra,
})

const sale = (extra) => ({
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
  business_name: 'ZK Pharmacy',
  business_phone: '0300 1234567',
  amount_received: '50.00',
  items: [item(1), item(2, { quantity: 1, net_amount: '10.10' })],
  returns: [],
  ...extra,
})

const products = ({ params }) => (params?.search === '8960001' ? [drops] : [gloves, drops, gone])

const setup = (overrides) =>
  fakeApi({ 'GET /sales/products': products, 'POST /sales': sale(), ...overrides })

const add = async (name) =>
  userEvent.click(await screen.findByRole('button', { name: `Add ${name}` }))
const complete = () => userEvent.click(screen.getByRole('button', { name: /Complete sale/ }))
const totalShown = () => screen.getByText('Total', { selector: 'dt' }).nextSibling

test('sells a scanned product and one from the list, then shows the receipt', async () => {
  const api = setup()
  renderApp('/sales')
  await add('Gloves')
  await add('Gloves')
  expect(screen.getByRole('button', { name: 'Add Gauze' })).toBeDisabled()
  await userEvent.type(screen.getByLabelText('Find a product'), '8960001{Enter}')
  expect(await screen.findByLabelText('Quantity of Eye drops')).toHaveValue('1')
  expect(screen.getByLabelText('Find a product')).toHaveValue('')
  expect(totalShown()).toHaveTextContent('20.55')

  await userEvent.type(screen.getByLabelText('Discount (optional)'), '0.55')
  await userEvent.type(screen.getByLabelText('Cash received (optional)'), '50')
  expect(totalShown()).toHaveTextContent('20.00')
  expect(screen.getByText('Change to give').nextSibling).toHaveTextContent('30.00')
  await complete()

  const receipt = within(await screen.findByRole('article', { name: 'Receipt for invoice 000007' }))
  expect(receipt.getByRole('heading', { name: 'ZK Pharmacy' })).toBeInTheDocument()
  expect(receipt.getByText('Invoice #: 000007')).toBeInTheDocument()
  expect(receipt.getByText('Customer: Samad')).toBeInTheDocument()
  // Two batches of the same product are one line for the customer.
  const cells = (role) => receipt.getAllByRole(role).map((cell) => cell.textContent)
  expect(cells('columnheader')).toEqual(['Qty', 'Name', 'Price', 'Amount'])
  expect(cells('cell')).toEqual(['3', 'Gloves', '10.10', '30.30'])
  expect(receipt.getByText('Phone: 0300 1234567')).toBeInTheDocument()
  expect(receipt.getByText('User: Test Admin')).toBeInTheDocument()
  expect(receipt.getByText(/does not require a signature or stamp\.$/)).toBeInTheDocument()
  expect(receipt.getByText('Change').nextSibling).toHaveTextContent('19.70')
  const { request_key: key, ...body } = api.requests('POST /sales')[0].body
  expect(key).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  expect(body).toMatchObject({
    items: [
      { product_id: 1, quantity: 2 },
      { product_id: 2, quantity: 1 },
    ],
    discount: '0.55',
    expected_total: '20.00',
    payment_method: 'cash',
    customer_name: null,
  })

  const print = vi.spyOn(window, 'print').mockImplementation(() => {})
  await userEvent.click(screen.getByRole('button', { name: /Print receipt/ }))
  expect(print).toHaveBeenCalledOnce()
  await userEvent.click(screen.getByRole('button', { name: 'New Sale' }))
  expect(await screen.findByText('Nothing added yet.')).toBeInTheDocument()
})

test('impossible payments are stopped before they are sent', async () => {
  const api = setup()
  renderApp('/sales')
  expect(await screen.findByRole('button', { name: /Complete sale/ })).toBeDisabled()
  await add('Gloves')
  await userEvent.type(screen.getByLabelText('Cash received (optional)'), '10')
  await complete()
  expect(await screen.findByText('This is less than the total')).toBeInTheDocument()
  await userEvent.type(screen.getByLabelText('Discount (optional)'), '11')
  await complete()
  expect(await screen.findByText('The discount is more than the sale')).toBeInTheDocument()
  expect(api.requests('POST /sales')).toHaveLength(0)
})

test('trying again after a failure cannot sell twice', async () => {
  const api = setup({ 'POST /sales': failure(503, 'database_unavailable', 'Try later.') })
  renderApp('/sales')
  await add('Gloves')
  await complete()
  expect(await screen.findByText('Try later.')).toBeInTheDocument()
  await complete()
  await waitFor(() => expect(api.requests('POST /sales')).toHaveLength(2))
  await add('Eye drops')
  await complete()
  await waitFor(() => expect(api.requests('POST /sales')).toHaveLength(3))
  const [first, second, changed] = api.requests('POST /sales').map((c) => c.body.request_key)
  expect(second).toBe(first)
  expect(changed).not.toBe(first)
})

test('a changed price is shown before the sale can be completed', async () => {
  const api = setup({ 'POST /sales': failure(409, 'price_changed', 'A price has changed.') })
  renderApp('/sales')
  await add('Gloves')
  api.handlers['GET /sales/products'] = [{ ...gloves, selling_price: '12.00' }]
  await complete()
  expect(await screen.findByText('A price has changed.')).toBeInTheDocument()
  await waitFor(() => expect(totalShown()).toHaveTextContent('12.00'))
})

test('discounts and returns need their permission', async () => {
  const permissions = ['sales.view', 'sales.create']
  setup({ 'POST /auth/refresh': session({ ...adminUser, permissions }) })
  renderApp('/sales')
  await add('Gloves')
  expect(screen.queryByLabelText('Discount (optional)')).not.toBeInTheDocument()
  await complete()
  await screen.findByRole('article', { name: 'Receipt for invoice 000007' })
  expect(screen.queryByRole('button', { name: 'Return items' })).not.toBeInTheDocument()
})

test('returns items from the history and says what to give back', async () => {
  const returned = {
    id: 1,
    occurred_at: '2026-12-25T10:00:00Z',
    refund_method: 'cash',
    refund_total: '10.10',
    reason: 'Wrong size',
    user_name: 'Test Admin',
    units: 1,
  }
  const api = fakeApi({
    'GET /sales': pageOf(sale()),
    'GET /sales/7': sale(),
    'POST /sales/7/returns': sale({ refunded: '10.10', returns: [returned] }),
  })
  renderApp('/sales/history')
  await userEvent.click(await screen.findByRole('button', { name: 'Open invoice 000007' }))
  await userEvent.click(await screen.findByRole('button', { name: 'Return items' }))
  const dialog = within(await screen.findByRole('dialog'))
  expect(dialog.getByRole('button', { name: /Refund/ })).toBeDisabled()

  const [units] = dialog.getAllByLabelText('Units of Gloves to return')
  await userEvent.clear(units)
  await userEvent.type(units, '1')
  await userEvent.click(dialog.getAllByLabelText('Put back on the shelf')[0])
  await userEvent.type(dialog.getByLabelText('Reason'), 'Wrong size')
  await userEvent.click(dialog.getByRole('button', { name: /Refund .*10\.10/ }))
  expect(await screen.findByText(/Give back .*10\.10/)).toBeInTheDocument()
  expect(api.requests('POST /sales/7/returns')[0].body).toMatchObject({
    items: [{ sale_item_id: 1, quantity: 1, restock: false }],
    refund_method: 'cash',
    reason: 'Wrong size',
  })
})

test('a cesarean section bill has its own products, history and receipt', async () => {
  const bill = sale({ section: 'cesarean' })
  const api = fakeApi({
    'GET /cesarean/products': [gloves],
    'POST /cesarean': bill,
    'GET /sales/products': [drops],
  })
  renderApp('/sales')
  await add('Eye drops')
  await userEvent.click(await screen.findByRole('link', { name: 'New Bill' }))
  await add('Gloves')
  // The cart of the other section stays behind.
  expect(screen.queryByLabelText('Quantity of Eye drops')).not.toBeInTheDocument()
  await userEvent.type(screen.getByLabelText('Patient (optional)'), 'Samad')
  await userEvent.click(screen.getByRole('button', { name: /Complete bill/ }))
  const receipt = within(await screen.findByRole('article', { name: 'Receipt for invoice 000007' }))
  expect(receipt.getByRole('heading', { name: 'Cesarean Section' })).toBeInTheDocument()
  expect(receipt.getByText('Patient: Samad')).toBeInTheDocument()
  expect(api.requests('POST /sales')).toHaveLength(0)
  const { body } = api.requests('POST /cesarean')[0]
  expect(body).toMatchObject({ items: [{ product_id: 1, quantity: 1 }], customer_name: 'Samad' })
  expect(body).not.toHaveProperty('section')
})

test('cesarean section returns need their own permission', async () => {
  const bill = sale({ section: 'cesarean' })
  const handlers = { 'GET /cesarean': pageOf(bill), 'GET /cesarean/7': bill }
  const permissions = ['cesarean.view', 'sales.return']
  const user = { ...adminUser, permissions }
  fakeApi({ ...handlers, 'POST /auth/refresh': session(user) })
  renderApp('/cesarean/history')
  await userEvent.click(await screen.findByRole('button', { name: 'Open invoice 000007' }))
  await screen.findByRole('article')
  expect(screen.queryByRole('button', { name: 'Return items' })).not.toBeInTheDocument()
})

test('amounts stay exact', () => {
  expect(toPaisa('9999999999.99')).toBe(999999999999n)
  expect(toPaisa('5.')).toBeNull()
  expect(fromPaisa(5n)).toBe('0.05')
  expect(fromPaisa(-1230n)).toBe('-12.30')
  // The same figures as in the server's test for partial returns.
  const line = { quantity: 3, net_amount: '21.43', returned_quantity: 0, refunded: '0.00' }
  expect(refundOf(line, 1)).toBe(714n)
  expect(refundOf({ ...line, returned_quantity: 1, refunded: '7.14' }, 1)).toBe(715n)
  expect(refundOf({ ...line, returned_quantity: 2, refunded: '14.29' }, 1)).toBe(714n)
  expect(receiptLines(sale().items)).toEqual([
    { code: 'CODE-1', name: 'Gloves', price: '10.10', quantity: 3, amount: 3030n },
  ])
})
