import { AxiosError } from 'axios'

import { apiClient } from '../services/apiClient'

const permissions = [
  'dashboard.view',
  'products.view',
  'products.manage',
  'inventory.view',
  'inventory.manage',
  'stock_adjustments.create',
  'stock_adjustments.reverse',
  'sales.view',
  'sales.create',
  'sales.discount',
  'sales.return',
  'sales.delete',
  'recycle_bin.manage',
  'cesarean.view',
  'cesarean.create',
  'cesarean.discount',
  'cesarean.return',
  'reports.view',
  'activity.view',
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
  product_code: `CODE-${id}`,
  barcode: null,
  product_type: 'surgical',
  expiry_date: '2030-01-31',
  expiry_status: 'normal',
  purchase_price: null,
  selling_price: '150.50',
  minimum_stock: 0,
  description: null,
  is_active: true,
  stock_quantity: 40,
  usable_quantity: 40,
  stock_level: 'in_stock',
  ...extra,
})

export const batch = (id, extra) => ({
  id,
  product: { id: 1, name: 'Surgical gloves', product_code: 'CODE-1' },
  batch_number: `LOT-${id}`,
  expiry_date: '2030-01-31',
  expiry_status: 'normal',
  manufacturing_date: null,
  unit_cost: '90.00',
  on_hold: false,
  quantity: 40,
  ...extra,
})

export const vendor = (id, name, extra) => ({
  id,
  name,
  address: null,
  is_active: true,
  outstanding: '0.00',
  can_delete: true,
  ...extra,
})

export const movement = (id, extra) => ({
  id,
  occurred_at: '2026-12-24T20:30:00Z',
  kind: 'received',
  product: { id: 1, name: 'Surgical gloves', product_code: 'CODE-1' },
  batch_id: 1,
  batch_number: 'LOT-1',
  expiry_date: '2030-01-31',
  quantity: 40,
  previous_quantity: 0,
  new_quantity: 40,
  unit_cost: '90.00',
  purchase_type: null,
  purchase: null,
  vendor: null,
  reference: null,
  note: null,
  user_name: 'Test Admin',
  reverses_id: null,
  reversed_by_id: null,
  ...extra,
})

const credit = {
  quantity: 60,
  cost: '900.30',
  paid: '300.10',
  outstanding: '600.20',
  paid_today: '100.05',
  paid_this_month: '200.10',
}

export const kpis = {
  today: '2026-12-25',
  date_from: '2026-12-01',
  date_to: '2026-12-25',
  stock_cost: {
    incoming: '287687.95',
    incoming_without_cost: 5,
    remaining: '250000.50',
    unusable: '37687.45',
    units_without_cost: 17,
  },
  credit,
  sales: {
    sections: ['general', 'cesarean'],
    total_count: 1204,
    today: { count: 6, amount: '350.00', refunds: '0.00' },
    month: { count: 85, amount: '5350.00', refunds: '40.00' },
    year: { count: 940, amount: '61200.50', refunds: '0.00' },
  },
}

export const stockSummary = {
  total_products: 12,
  total_stock: 1250,
  medicine_stock: 800,
  surgical_stock: 450,
  low_stock: 4,
  expiry_warning: 3,
  expiry_danger: 2,
  near_expiry: 4,
  expired: 1,
  credit,
}

export const summary = {
  low_stock: 4,
  expiry_warning: 3,
  expiry_danger: 2,
  expired: 1,
  expiring_batches: [
    batch(9, {
      product: { id: 9, name: 'Old gauze', product_code: 'G' },
      expiry_date: '2020-01-01',
      expiry_status: 'expired',
    }),
  ],
  low_stock_products: [
    product(8, 'Face masks', { usable_quantity: 0, stock_quantity: 0, stock_level: 'out' }),
  ],
  recent_movements: [movement(5, { product: { id: 7, name: 'Bandage', product_code: 'B' } })],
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
    'GET /dashboard/kpis': kpis,
    'GET /inventory/summary': stockSummary,
    'GET /settings': {
      business_name: 'ZK Pharmacy',
      business_phone: null,
      currency_code: 'PKR',
      timezone: 'Asia/Karachi',
      expiry_warning_months: 6,
      expiry_danger_months: 3,
    },
    'GET /products': pageOf(product(1, 'Surgical gloves')),
    'GET /inventory/stock': pageOf(product(1, 'Surgical gloves')),
    'GET /inventory/products/1/batches': [batch(1)],
    'GET /inventory/movements': pageOf(movement(1)),
    'GET /vendors': pageOf(vendor(3, 'Lahore Medico', { address: '12 Mall Road' })),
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
