import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { adminUser, failure, fakeApi, kpis, session } from '../../test/fakeApi'
import { renderApp } from '../../test/renderApp'

const doctor = {
  ...adminUser,
  role: 'Doctor',
  permissions: ['dashboard.view', 'products.view', 'inventory.view'],
}

async function navigationLabels() {
  await userEvent.click(await screen.findByRole('button', { name: 'Open navigation' }))
  const drawer = await screen.findByRole('dialog')
  const nav = within(drawer).getByRole('navigation', { name: 'Main' })
  return within(nav).getAllByRole('link').map((link) => link.textContent)
}

const shared = [
  'ZK Pharmacy',
  'Dashboard',
  'Products',
  'Stock Overview',
  'Stock Movements',
]

test('administrator navigation, with no department entries', async () => {
  fakeApi()
  renderApp('/')
  const labels = await navigationLabels()
  expect(labels.filter((label) => !shared.includes(label))).toEqual([
    'Vendors',
    'Reports',
    'New Sale',
    'Sales History',
    'New Bill',
    'Bill History',
    'Users',
    'Roles & Permissions',
    'Activity History',
    'Restore / Recycle Bin',
    'Settings',
  ])
})

test('a Shop Assistant sells and sees no buttons that change anything else', async () => {
  const permissions = ['products.view', 'inventory.view', 'sales.view', 'sales.create']
  fakeApi({ 'POST /auth/refresh': session({ ...adminUser, role: 'Shop Assistant', permissions }) })
  renderApp('/inventory/products')
  expect(await screen.findByText('Surgical gloves')).toBeInTheDocument()
  for (const name of [/New product/, /Add stock/, /Edit/, /Deactivate/]) {
    expect(screen.queryByRole('button', { name })).not.toBeInTheDocument()
  }
  const labels = await navigationLabels()
  expect(labels).toContain('New Sale')
  expect(labels).not.toContain('New Bill')
})

test('navigation leaves out what the role cannot open', async () => {
  fakeApi({ 'POST /auth/refresh': session(doctor) })
  renderApp('/')
  expect(await navigationLabels()).toEqual(shared)
})

test('opening a page without permission requests no data', async () => {
  const api = fakeApi({ 'POST /auth/refresh': session(doctor) })
  renderApp('/admin/users')
  expect(await screen.findByRole('heading', { name: 'No access' })).toBeInTheDocument()
  expect(api.requests('GET /users')).toHaveLength(0)
})

const figure = async (label) => (await screen.findByText(label)).parentElement

test('dashboard shows cost and sales figures from the API', async () => {
  const api = fakeApi()
  renderApp('/?date_from=2026-11-01&date_to=2026-11-30')
  expect(await figure('Total Stock Cost')).toHaveTextContent(
    /287,687\.95.*came in, 01 Dec 2026 to 25 Dec 2026, except 5 units with no cost/,
  )
  expect(await figure('Total Remaining Stock Cost')).toHaveTextContent(
    /250,000\.50.*37,687\.45 more is expired or on hold.*17 units with no cost/,
  )
  expect(await figure('Total Sales Count')).toHaveTextContent('1,204')
  expect(await figure("Today's Sales")).toHaveTextContent(/Sales6.*350\.00/)
  expect(await figure('Monthly Sales')).toHaveTextContent(/Sales85.*5,350\.00.*40\.00 refunded/)
  expect(await figure('Annual Sales')).toHaveTextContent(/Sales940.*61,200\.50.*in 2026/)
  expect(screen.queryByText('Sales Amount')).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: '940' })).toHaveAttribute(
    'href',
    '/reports/sales?date_from=2026-01-01&date_to=2026-12-25',
  )
  expect(api.requests('GET /dashboard/kpis')[0].params).toEqual({
    date_from: '2026-11-01',
    date_to: '2026-11-30',
  })
  expect(await figure('Total Credit Stock Cost')).toHaveTextContent(/900\.30/)
  expect(await figure('Total Credit Paid')).toHaveTextContent(/300\.10/)
  expect(await figure('Outstanding Credit Balance')).toHaveTextContent(/600\.20/)
  expect(await figure("Today's Credit Payments")).toHaveTextContent(/100\.05/)
  expect(await figure('Monthly Credit Payments')).toHaveTextContent(/200\.10/)
  // Money that was paid is green, and money that is owed is red.
  const paid = async (label) => (await figure(label)).querySelector('dd').className === 'paid'
  expect(await paid('Total Credit Paid')).toBe(true)
  expect(await paid("Today's Credit Payments")).toBe(true)
  expect(await paid('Outstanding Credit Balance')).toBe(false)
  for (const label of ['Total Products', 'Total Stock Quantity', 'Low Stock Items']) {
    expect(screen.queryByText(label)).not.toBeInTheDocument()
  }
  for (const name of ['Old gauze', 'Face masks', 'Bandage']) {
    expect(await screen.findByText(name)).toBeInTheDocument()
  }
})

test('the dashboard says when nothing is sold and leaves out what is not allowed', async () => {
  const none = { count: 0, amount: '0.00', refunds: '0.00' }
  fakeApi({
    'GET /dashboard/kpis': {
      ...kpis,
      stock_cost: null,
      credit: null,
      sales: { sections: ['general'], total_count: 0, today: none, month: none, year: none },
    },
  })
  renderApp('/')
  expect(await figure('Total Sales Count')).toHaveTextContent('No sales recorded yet')
  expect(screen.queryByText('Total Stock Cost')).not.toBeInTheDocument()
  expect(screen.queryByText('Total Credit Paid')).not.toBeInTheDocument()
})

test('stock figures are on Stock Overview, above the list they filter', async () => {
  const api = fakeApi()
  renderApp('/inventory/stock')
  expect(await figure('Total Products')).toHaveTextContent('12')
  expect(await figure('Total Stock Quantity')).toHaveTextContent('1,250')
  expect(await figure('Medicine Stock')).toHaveTextContent('800')
  expect(await figure('Surgical (OT) Stock')).toHaveTextContent('450')
  expect(await figure('Near Expiry Items')).toHaveTextContent('42 Danger, 3 Warning')
  expect(await figure('Expired Stock Items')).toHaveTextContent('1')
  expect(await figure('Credited Stock Quantity')).toHaveTextContent('60')
  expect(await figure('Credited Stock Value')).toHaveTextContent(/900\.30/)
  expect(await figure('Outstanding Credit Balance')).toHaveTextContent(/600\.20/)
  await userEvent.click(within(await figure('Low Stock Items')).getByRole('link'))
  await waitFor(() =>
    expect(api.requests('GET /inventory/stock').at(-1).params).toMatchObject({
      stock_level: 'low_or_out',
    }),
  )
})

test('the bell lists what needs attention', async () => {
  fakeApi()
  renderApp('/admin/settings')
  await userEvent.click(await screen.findByRole('button', { name: /some need attention/ }))
  const link = await screen.findByRole('link', { name: '1 product with expired stock' })
  expect(link).toHaveAttribute('href', '/inventory/stock?expiry_status=expired')
})

test('a failed request shows the reason and can be retried', async () => {
  const api = fakeApi()
  const working = api.handlers['GET /products']
  api.handlers['GET /products'] = failure(503, 'database_unavailable', 'Database is down.')
  renderApp('/inventory/products')
  expect(await screen.findByText('Database is down.')).toBeInTheDocument()
  expect(screen.getByText('Support reference: req-1')).toBeInTheDocument()

  api.handlers['GET /products'] = working
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('Surgical gloves')).toBeInTheDocument()
})

test.each([
  ['/nowhere', 'There is nothing at this address.'],
])('%s says "%s"', async (path, text) => {
  fakeApi()
  renderApp(path)
  const main = await screen.findByRole('main')
  expect(await within(main).findByText(text)).toBeInTheDocument()
})
