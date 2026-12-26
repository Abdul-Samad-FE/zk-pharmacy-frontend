import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { adminUser, failure, fakeApi, movement, pageOf, product, session } from '../../test/fakeApi'
import { chooseVendor } from '../../test/chooseVendor'
import { renderApp } from '../../test/renderApp'
import { formatDate } from '../../utils/dateTime'
import { formatAmount } from '../../utils/money'

const rowOf = async (name) =>
  within((await screen.findByText(name, { selector: 'td' })).closest('tr'))

const dialogTitled = async (title) => (await screen.findByText(title)).closest('[role=dialog]')

test('amounts and dates are formatted without changing them', () => {
  expect(formatAmount('9999999999.99')).toMatch(/9,999,999,999\.99$/)
  expect(formatDate('2027-03-24')).toBe('24 Mar 2027')
})

test('each product shows its type and expiry status in words', async () => {
  fakeApi({
    'GET /products': pageOf(
      product(1, 'Gloves'),
      product(2, 'Syrup', { product_type: 'other', expiry_status: 'warning' }),
      product(3, 'Drops', { product_type: 'other', expiry_status: 'danger' }),
      product(4, 'Tablets', { product_type: 'other', expiry_status: 'expired' }),
      product(5, 'Scissors', { expiry_date: null, expiry_status: 'no_date' }),
    ),
  })
  renderApp('/inventory/products')
  expect((await rowOf('Gloves')).getByText('Normal')).toBeInTheDocument()
  expect((await rowOf('Gloves')).getByText('Surgical')).toBeInTheDocument()
  expect((await rowOf('Syrup')).getByText('Warning')).toBeInTheDocument()
  expect((await rowOf('Syrup')).getByText('Other')).toBeInTheDocument()
  expect((await rowOf('Drops')).getByText('Danger')).toBeInTheDocument()
  expect((await rowOf('Tablets')).getByText('Expired')).toBeInTheDocument()
  expect((await rowOf('Scissors')).getByText('No expiry date')).toBeInTheDocument()
})

test('filters in the address are sent to the API', async () => {
  const api = fakeApi()
  renderApp('/inventory/products?expiry_status=danger&product_type=other')
  await screen.findByText('Surgical gloves')
  expect(api.requests('GET /products')[0].params).toEqual({
    expiry_status: 'danger',
    product_type: 'other',
    page: 1,
    page_size: 20,
  })
})

test('a doctor sees products but no way to change them', async () => {
  const doctor = { ...adminUser, role: 'Doctor', permissions: ['products.view'] }
  fakeApi({ 'POST /auth/refresh': session(doctor) })
  renderApp('/inventory/products')
  expect((await rowOf('Surgical gloves')).queryAllByRole('button')).toHaveLength(0)
  expect(screen.queryByRole('button', { name: /New product/ })).not.toBeInTheDocument()
})

const openNewProduct = async () => {
  renderApp('/inventory/products')
  await userEvent.click(await screen.findByRole('button', { name: /New product/ }))
  return within(await screen.findByRole('dialog'))
}

test('adds a product with its first stock, keeping amounts as exact text', async () => {
  const message = 'This product code is already used.'
  const api = fakeApi({
    'POST /products': failure(409, 'conflict', message, [{ field: 'body.product_code', message }]),
  })
  const dialog = await openNewProduct()
  const save = () => userEvent.click(dialog.getByRole('button', { name: /Add product/ }))
  await save()
  for (const text of [
    'Choose a type',
    'Enter the purchase price',
    'Enter the selling price',
    'Enter the expiry date',
    'Choose counter or credit stock',
    'Choose the vendor',
  ]) {
    expect((await dialog.findAllByText(text)).length).toBeGreaterThan(0)
  }
  expect(api.requests('POST /products')).toHaveLength(0)

  await userEvent.type(dialog.getByLabelText('Product name'), 'Bandage')
  await userEvent.click(dialog.getByLabelText('Surgical'))
  await userEvent.type(dialog.getByLabelText('Product code'), 'BND-1')
  await userEvent.type(dialog.getByLabelText('Purchase price'), '4.55')
  await userEvent.type(dialog.getByLabelText('Selling price'), '9999999999.99')
  await userEvent.type(dialog.getByLabelText('Quantity'), '25')
  await userEvent.type(dialog.getByLabelText('Expiry date'), '24 Mar 2027{Enter}')
  await chooseVendor(dialog)
  await userEvent.click(dialog.getByLabelText(/^Counter/))
  expect(dialog.getByText(/Total stock cost/)).toHaveTextContent(/113\.75/)
  await save()
  expect(await dialog.findByText(message)).toBeInTheDocument()
  expect(api.requests('POST /products')[0].body).toEqual({
    name: 'Bandage',
    product_type: 'surgical',
    product_code: 'BND-1',
    barcode: null,
    purchase_price: '4.55',
    selling_price: '9999999999.99',
    minimum_stock: 0,
    description: null,
    stock: {
      kind: 'received',
      purchase_type: 'counter',
      vendor_id: 3,
      initial_payment: null,
      payment_received_by: null,
      quantity: 25,
      expiry_date: '2027-03-24',
      batch_number: null,
      manufacturing_date: null,
      reference: null,
      note: null,
    },
  })
})

test('a problem with the stock is shown next to its field', async () => {
  const error = (field, message) => ({ field, message })
  fakeApi({
    'POST /products': failure(422, 'validation_error', 'Not valid', [
      error('body.stock.batch_number', 'Batch is wrong'),
      error('body.unit_cost', 'The total cost is too large.'),
    ]),
  })
  const dialog = await openNewProduct()
  await userEvent.type(dialog.getByLabelText('Product name'), 'Bandage')
  await userEvent.click(dialog.getByLabelText('Surgical'))
  await userEvent.type(dialog.getByLabelText('Product code'), 'BND-1')
  await userEvent.type(dialog.getByLabelText('Purchase price'), '4')
  await userEvent.type(dialog.getByLabelText('Selling price'), '5')
  await userEvent.type(dialog.getByLabelText('Quantity'), '25')
  await userEvent.type(dialog.getByLabelText('Expiry date'), '24 Mar 2027{Enter}')
  await chooseVendor(dialog)
  await userEvent.click(dialog.getByLabelText(/^Counter/))
  await userEvent.click(dialog.getByRole('button', { name: /Add product/ }))
  expect(await dialog.findByText('Batch is wrong')).toBeInTheDocument()
  expect(dialog.getByText('The total cost is too large.')).toBeInTheDocument()
})

test('without the permission to add stock, only the product is entered', async () => {
  const permissions = ['products.view', 'products.manage']
  fakeApi({ 'POST /auth/refresh': session({ ...adminUser, permissions }) })
  const dialog = await openNewProduct()
  expect(dialog.getByLabelText('Purchase price')).toBeInTheDocument()
  expect(dialog.queryByLabelText('Quantity')).not.toBeInTheDocument()
})

test('stock is added to an existing product, from the list or from its form', async () => {
  const api = fakeApi({ 'POST /inventory/stock-in': [movement(1, { quantity: 30 })] })
  renderApp('/inventory/products')
  const row = await rowOf('Surgical gloves')
  expect(row.getByRole('button', { name: 'Add stock' })).toBeInTheDocument()
  await userEvent.click(row.getByRole('button', { name: 'Edit' }))
  const edit = within(await dialogTitled('Edit Surgical gloves'))
  expect(edit.getByText(/40 units in stock/)).toBeInTheDocument()
  await userEvent.click(edit.getByRole('button', { name: 'Add stock' }))

  const add = within(await dialogTitled('Add stock: Surgical gloves'))
  await userEvent.type(add.getByLabelText('Quantity'), '30')
  await userEvent.type(add.getByLabelText('Expiry date'), '24 Mar 2030{Enter}')
  await userEvent.type(add.getByLabelText('Cost per unit'), '5')
  await chooseVendor(add)
  await userEvent.click(add.getByLabelText(/^Counter/))
  await userEvent.click(add.getByRole('button', { name: /Add stock/ }))
  expect(await screen.findByText('30 units added')).toBeInTheDocument()
  expect(api.requests('POST /inventory/stock-in')[0].body).toMatchObject({
    product_id: 1,
    vendor_id: 3,
    quantity: 30,
    expiry_date: '2030-03-24',
  })
  expect(api.requests('PATCH /products/1')).toHaveLength(0)
})

test('deactivation asks first', async () => {
  const api = fakeApi({ 'PATCH /products/1': product(1, 'Surgical gloves', { is_active: false }) })
  renderApp('/inventory/products')
  await userEvent.click((await rowOf('Surgical gloves')).getByRole('button', { name: 'Deactivate' }))
  const dialog = within(await screen.findByRole('dialog'))
  expect(api.requests('PATCH /products/1')).toHaveLength(0)
  await userEvent.click(dialog.getByRole('button', { name: 'Deactivate' }))
  await waitFor(() =>
    expect(api.requests('PATCH /products/1')[0].body).toEqual({ is_active: false }),
  )
})
