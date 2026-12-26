import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { adminUser, failure, fakeApi, movement, pageOf, session, vendor } from '../../test/fakeApi'
import { renderApp } from '../../test/renderApp'

const rowOf = async (name) =>
  within((await screen.findByText(name, { selector: 'td' })).closest('tr'))

test('vendors show what is owed and only offer delete when unused', async () => {
  fakeApi({
    'GET /vendors': pageOf(
      vendor(1, 'City Pharma'),
      vendor(2, 'Lahore Medico', {
        address: '12 Mall Road',
        outstanding: '900.50',
        can_delete: false,
      }),
    ),
  })
  renderApp('/inventory/vendors')
  const used = await rowOf('Lahore Medico')
  expect(used.getByText('12 Mall Road')).toBeInTheDocument()
  expect(used.getByRole('link', { name: /900\.50/ })).toHaveAttribute(
    'href',
    '/inventory/movements?group=credit&unpaid=true&search=Lahore%20Medico',
  )
  expect(used.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument()
  expect((await rowOf('City Pharma')).getByRole('button', { name: 'Delete' })).toBeInTheDocument()
})

test('adds a vendor, and a name in use is shown next to the field', async () => {
  const message = 'There is already a vendor with this name.'
  const api = fakeApi({
    'POST /vendors': failure(409, 'conflict', message, [{ field: 'body.name', message }]),
  })
  renderApp('/inventory/vendors')
  await userEvent.click(await screen.findByRole('button', { name: /New vendor/ }))
  const dialog = within(await screen.findByRole('dialog'))
  const save = () => userEvent.click(dialog.getByRole('button', { name: /Save vendor/ }))
  await save()
  expect(await dialog.findByText('Enter the vendor name')).toBeInTheDocument()
  await userEvent.type(dialog.getByLabelText('Vendor name'), 'Karachi Drugs')
  await save()
  expect(await dialog.findByText(message)).toBeInTheDocument()
  api.handlers['POST /vendors'] = vendor(9, 'Karachi Drugs')
  await userEvent.type(dialog.getByLabelText('Address (optional)'), 'Saddar')
  await save()
  expect(await screen.findByText('Vendor added')).toBeInTheDocument()
  expect(api.requests('POST /vendors')[1].body).toEqual({
    name: 'Karachi Drugs',
    address: 'Saddar',
  })
})

test('deleting a vendor asks first', async () => {
  const api = fakeApi({ 'DELETE /vendors/3': null })
  renderApp('/inventory/vendors')
  await userEvent.click((await rowOf('Lahore Medico')).getByRole('button', { name: 'Delete' }))
  const dialog = within(await screen.findByRole('dialog'))
  expect(api.requests('DELETE /vendors/3')).toHaveLength(0)
  await userEvent.click(dialog.getByRole('button', { name: 'Delete' }))
  await waitFor(() => expect(api.requests('DELETE /vendors/3')).toHaveLength(1))
  expect(await screen.findByText('Lahore Medico deleted')).toBeInTheDocument()
})

test('a vendor added while adding stock is chosen, and the stock is not sent yet', async () => {
  const api = fakeApi({
    'POST /vendors': vendor(9, 'Karachi Drugs'),
    'POST /inventory/stock-in': [movement(1)],
  })
  renderApp('/inventory/stock')
  await userEvent.click((await rowOf('Surgical gloves')).getByRole('button', { name: 'Add' }))
  const stock = within(await screen.findByRole('dialog'))
  await userEvent.type(stock.getByLabelText('Quantity'), '5')
  await userEvent.type(stock.getByLabelText('Expiry date'), '24 Mar 2030{Enter}')
  await userEvent.type(stock.getByLabelText('Cost per unit'), '2')
  await userEvent.click(stock.getByLabelText(/^Counter/))
  await userEvent.click(stock.getByRole('button', { name: 'New vendor' }))
  await userEvent.type(await screen.findByLabelText('Vendor name'), 'Karachi Drugs{Enter}')
  expect(await screen.findByText('Vendor added')).toBeInTheDocument()
  expect(api.requests('POST /inventory/stock-in')).toHaveLength(0)
  expect(await stock.findByText('Karachi Drugs')).toBeInTheDocument()
  await userEvent.click(stock.getByRole('button', { name: /Add stock/ }))
  await waitFor(() =>
    expect(api.requests('POST /inventory/stock-in')[0].body).toMatchObject({ vendor_id: 9 }),
  )
})

test('users who may not add stock have no vendors page', async () => {
  const assistant = { ...adminUser, permissions: ['products.view', 'inventory.view'] }
  const api = fakeApi({ 'POST /auth/refresh': session(assistant) })
  renderApp('/inventory/vendors')
  expect(await screen.findByRole('heading', { name: 'No access' })).toBeInTheDocument()
  expect(api.requests('GET /vendors')).toHaveLength(0)
})
