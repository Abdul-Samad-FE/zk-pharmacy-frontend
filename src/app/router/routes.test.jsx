import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { adminUser, failure, fakeApi, session } from '../../test/fakeApi'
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

test('administrator navigation, with no department, supplier or purchase entries', async () => {
  fakeApi()
  renderApp('/')
  const labels = await navigationLabels()
  expect(labels.filter((label) => !shared.includes(label))).toEqual([
    'Reports',
    'New Sale',
    'Sales History',
    'New Bill',
    'Bill History',
    'Users',
    'Roles & Permissions',
    'Activity History',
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

test('dashboard shows API figures, linked to the matching stock', async () => {
  fakeApi()
  renderApp('/')
  const figure = async (label) => (await screen.findByText(label)).nextSibling
  expect(await figure('Expiry Warning')).toHaveTextContent('3')
  expect(await figure('Total Stock (units)')).toHaveTextContent('1,250')
  expect(within(await figure('Low or Out of Stock')).getByRole('link')).toHaveAttribute(
    'href',
    '/inventory/stock?stock_level=low_or_out',
  )
  for (const name of ['Old gauze', 'Face masks', 'Bandage']) {
    expect(screen.getByText(name)).toBeInTheDocument()
  }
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
