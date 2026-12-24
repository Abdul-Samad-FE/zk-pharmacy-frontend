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
  'ZK Pharmacy Management System',
  'Dashboard',
  'Products',
  'Stock Overview',
  'Stock Movements',
  'SalesComing soon',
  'Sales HistoryComing soon',
]

test('administrator navigation, with no department, supplier or purchase entries', async () => {
  fakeApi()
  renderApp('/')
  expect(await navigationLabels()).toEqual([
    ...shared,
    'Users',
    'Roles & Permissions',
    'Settings',
  ])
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

test('dashboard shows API figures and marks stock figures as unavailable', async () => {
  fakeApi()
  renderApp('/')
  const figure = async (label) => (await screen.findByText(label)).nextSibling
  expect(await figure('Expiry Warning')).toHaveTextContent('3')
  expect(await figure('Low Stock')).toHaveTextContent('Not available yet')
  expect(within(await figure('Expiry Danger')).getByRole('link')).toHaveAttribute(
    'href',
    '/inventory/products?is_active=true&expiry_status=danger',
  )
  expect(screen.getByText('Old gauze')).toBeInTheDocument()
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
  ['/sales', 'Coming soon'],
  ['/inventory/stock', 'Not built yet'],
  ['/nowhere', 'There is nothing at this address.'],
])('%s says "%s"', async (path, text) => {
  fakeApi()
  renderApp(path)
  const main = await screen.findByRole('main')
  expect(await within(main).findByText(text)).toBeInTheDocument()
})
