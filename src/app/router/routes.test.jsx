import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

import { adminUser, failure, fakeApi, session } from '../../test/fakeApi'
import { renderApp } from '../../test/renderApp'

const cashier = {
  ...adminUser,
  roles: ['Cashier'],
  permissions: ['dashboard.view', 'departments.view', 'products.view', 'inventory.view'],
}

async function navigationLabels() {
  await userEvent.click(await screen.findByRole('button', { name: 'Open navigation' }))
  const drawer = await screen.findByRole('dialog')
  const nav = within(drawer).getByRole('navigation', { name: 'Main' })
  expect(await within(nav).findByRole('link', { name: 'Surgical' })).toHaveAttribute(
    'href',
    '/inventory/departments/SUR',
  )
  return within(nav).getAllByRole('link').map((link) => link.textContent)
}

const shared = [
  'ZK Pharmacy Management System',
  'Dashboard',
  'Products',
  'Medicine',
  'Surgical',
  'OT',
  'Stock Overview',
  'Stock Movements',
  'SalesComing soon',
  'Sales HistoryComing soon',
]

test('administrator navigation, with no supplier or purchase entries', async () => {
  fakeApi()
  renderApp('/')
  expect(await navigationLabels()).toEqual([
    ...shared,
    'Users',
    'Roles & Permissions',
    'Departments',
    'Settings',
  ])
})

test('navigation leaves out what the role cannot open', async () => {
  fakeApi({ 'POST /auth/refresh': session(cashier) })
  renderApp('/')
  expect(await navigationLabels()).toEqual([...shared, 'Departments'])
})

test('opening a page without permission requests no data', async () => {
  const api = fakeApi({ 'POST /auth/refresh': session(cashier) })
  renderApp('/admin/users')
  expect(await screen.findByRole('heading', { name: 'No access' })).toBeInTheDocument()
  expect(api.requests('GET /users')).toHaveLength(0)
})

test('dashboard marks figures as unavailable instead of inventing numbers', async () => {
  fakeApi()
  renderApp('/')
  expect(await screen.findByText('Medicine Products')).toBeInTheDocument()
  expect(screen.getAllByText('Not available yet', { selector: 'dd' })).toHaveLength(8)
  expect(await screen.findByText('System connected')).toBeInTheDocument()
})

test('departments page shows API data in the pharmacy timezone and sends filters', async () => {
  const api = fakeApi()
  const router = renderApp('/admin/departments')
  expect(await screen.findByText('Surgical description')).toBeInTheDocument()
  // 20:30 UTC is 01:30 the next day in Karachi.
  expect(screen.getAllByText(/02 Jan 2026.*01:30/)).toHaveLength(3)

  await userEvent.type(screen.getByLabelText('Search departments'), 'med{Enter}')
  expect(router.state.location.search).toBe('?search=med')
  expect(api.requests('GET /departments').at(-1).params).toEqual({
    search: 'med',
    page: 1,
    page_size: 20,
  })
})

test('a failed request shows the reason and can be retried', async () => {
  const api = fakeApi()
  const working = api.handlers['GET /departments']
  api.handlers['GET /departments'] = failure(503, 'database_unavailable', 'Database is down.')
  renderApp('/admin/departments')
  expect(await screen.findByText('Database is down.')).toBeInTheDocument()
  expect(screen.getByText('Support reference: req-1')).toBeInTheDocument()

  api.handlers['GET /departments'] = working
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('Surgical description')).toBeInTheDocument()
})

test.each([
  ['/sales', 'Coming soon'],
  ['/inventory/products', 'Not built yet'],
  ['/inventory/departments/OT', 'Not built yet'],
  ['/inventory/departments/NOPE', 'There is nothing at this address.'],
  ['/nowhere', 'There is nothing at this address.'],
])('%s says "%s"', async (path, text) => {
  fakeApi()
  renderApp(path)
  const main = await screen.findByRole('main')
  expect(await within(main).findByText(text)).toBeInTheDocument()
})
