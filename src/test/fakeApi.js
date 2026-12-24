import { AxiosError } from 'axios'

import { apiClient } from '../services/apiClient'

const permissions = [
  'dashboard.view',
  'products.view',
  'products.manage',
  'inventory.view',
  'users.view',
  'users.manage',
  'roles.view',
  'roles.manage',
  'settings.view',
  'settings.manage',
]

export const adminUser = {
  id: 1,
  username: 'admin',
  full_name: 'Test Admin',
  email: null,
  must_change_password: false,
  role: 'Super Admin',
  permissions,
}

export const session = (user = adminUser, token = 'token-1') => ({
  access_token: token,
  expires_in: 900,
  user,
})

export const pageOf = (...items) => ({ items, total: items.length, page: 1, page_size: 20 })

export const failure = (status, code, message, details = []) => ({
  status,
  data: { error: { code, message, details, request_id: 'req-1' } },
})

export const product = (id, name, extra) => ({
  id,
  name,
  sku: `SKU-${id}`,
  barcode: null,
  product_type: 'surgical',
  expiry_date: '2030-01-31',
  expiry_status: 'normal',
  purchase_price: null,
  selling_price: '150.50',
  minimum_stock: 0,
  description: null,
  is_active: true,
  ...extra,
})

export const summary = {
  total_products: 12,
  surgical_products: 5,
  other_products: 7,
  expiry_warning: 3,
  expiry_danger: 2,
  expired: 1,
  expiring_products: [
    product(9, 'Old gauze', { expiry_date: '2020-01-01', expiry_status: 'expired' }),
  ],
}

/**
 * Replaces the network under the real API client, so its interceptors are tested too.
 * Keys are "METHOD /path"; values are response data, `failure(...)`, or a function of
 * the request returning either.
 */
export function fakeApi(overrides = {}) {
  const calls = []
  const handlers = {
    'POST /auth/refresh': session(),
    'GET /health/ready': { status: 'ok' },
    'GET /dashboard/summary': summary,
    'GET /products': pageOf(product(1, 'Surgical gloves')),
    ...overrides,
  }
  apiClient.defaults.adapter = async (config) => {
    const key = `${config.method.toUpperCase()} ${config.url}`
    const body = config.data ? JSON.parse(config.data) : undefined
    const authorization = config.headers.get('Authorization')
    const call = { key, params: config.params, body, authorization }
    calls.push(call)
    if (!(key in handlers)) throw new Error(`Unexpected request: ${key}`)
    const handler = handlers[key]
    const result = typeof handler === 'function' ? handler(call) : handler
    const isFailure = Boolean(result?.data?.error)
    const response = {
      status: isFailure ? result.status : 200,
      data: isFailure ? result.data : result,
      headers: { 'content-type': 'application/json' },
      config,
    }
    if (isFailure) throw new AxiosError('failed', 'ERR', config, null, response)
    return response
  }
  return {
    handlers,
    calls,
    requests: (key) => calls.filter((call) => call.key === key),
  }
}
