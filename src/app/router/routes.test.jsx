import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'

import { ApiError, apiClient } from '../../services/apiClient'
import { renderApp } from '../../test/renderApp'

const department = (id, code, name) => ({
  id,
  code,
  name,
  description: `${name} description`,
  tracks_batches: code === 'MED',
  tracks_expiry: code === 'MED',
  is_active: true,
  updated_at: '2026-01-01T20:30:00Z',
})
const items = [
  department(1, 'MED', 'Medicine'),
  department(2, 'SUR', 'Surgical'),
  department(3, 'OT', 'OT'),
]

beforeEach(() => {
  vi.spyOn(apiClient, 'get').mockImplementation(async (url) => ({
    data: url.startsWith('/health')
      ? { status: 'ok' }
      : { items, total: 3, page: 1, page_size: 20 },
  }))
})

test('navigation lists departments from the API and no supplier or purchase entries', async () => {
  renderApp('/')
  // jsdom matches no min-width query, so this is the small-screen layout.
  await userEvent.click(await screen.findByRole('button', { name: 'Open navigation' }))
  const nav = await screen.findByRole('navigation', { name: 'Main' })
  expect(await within(nav).findByRole('link', { name: 'Surgical' })).toHaveAttribute(
    'href',
    '/inventory/departments/SUR',
  )
  const labels = within(nav).getAllByRole('link').map((link) => link.textContent)
  expect(labels).toEqual([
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
    'Users',
    'Roles & Permissions',
    'Departments',
    'Settings',
  ])
})

test('dashboard marks figures as unavailable instead of inventing numbers', async () => {
  renderApp('/')
  expect(await screen.findByText('Medicine Products')).toBeInTheDocument()
  expect(screen.getAllByText('Not available yet', { selector: 'dd' })).toHaveLength(8)
  expect(await screen.findByText('System connected')).toBeInTheDocument()
})

test('departments page shows API data in the pharmacy timezone', async () => {
  renderApp('/admin/departments')
  expect(await screen.findByText('Surgical description')).toBeInTheDocument()
  // 20:30 UTC is 01:30 the next day in Karachi.
  expect(screen.getAllByText(/02 Jan 2026.*01:30/)).toHaveLength(3)
})

test('departments page sends filters to the API', async () => {
  const router = renderApp('/admin/departments')
  await userEvent.type(await screen.findByLabelText('Search departments'), 'med{Enter}')
  expect(router.state.location.search).toBe('?search=med')
  expect(apiClient.get).toHaveBeenCalledWith(
    '/departments',
    expect.objectContaining({ params: expect.objectContaining({ search: 'med', page: 1 }) }),
  )
})

test('a failed request shows the reason and can be retried', async () => {
  apiClient.get.mockRejectedValue(
    new ApiError('The database is not available right now.', {
      code: 'database_unavailable',
      status: 503,
      requestId: 'abc123',
    }),
  )
  renderApp('/admin/departments')
  expect(await screen.findByText('The database is not available right now.')).toBeInTheDocument()
  expect(screen.getByText('Support reference: abc123')).toBeInTheDocument()

  apiClient.get.mockResolvedValue({ data: { items, total: 3, page: 1, page_size: 20 } })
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
  renderApp(path)
  const main = await screen.findByRole('main')
  expect(await within(main).findByText(text)).toBeInTheDocument()
})
