import { MOVEMENT_KINDS } from '../inventory/movementKinds'

const ACTIONS = {
  'auth.login': 'Signed in',
  'auth.login_failed': 'Failed sign-in',
  'auth.logout': 'Signed out',
  'auth.password_changed': 'Changed own password',
  'auth.refresh_token_reused': 'Session ended for safety',
  'batch.updated': 'Edited a batch',
  'product.created': 'Added a product',
  'product.updated': 'Edited a product',
  'role.updated': 'Changed permissions',
  'sale.created': 'Completed a sale',
  'sale.deleted': 'Deleted a sale',
  'sale.restored': 'Restored a sale',
  'sale.returned': 'Took back sold items',
  'settings.updated': 'Changed settings',
  'stock.payment_cancelled': 'Cancelled a credit stock payment',
  'stock.payment_recorded': 'Paid for credit stock',
  'system.seed': 'Added default data',
  'user.created': 'Added a user',
  'user.password_reset': 'Reset a password',
  'user.super_admin_created': 'Created the Super Admin',
  'user.updated': 'Edited a user',
  'vendor.created': 'Added a vendor',
  'vendor.deleted': 'Deleted a vendor',
  'vendor.updated': 'Edited a vendor',
}

export function actionText(action) {
  if (ACTIONS[action]) return ACTIONS[action]
  const [area, kind] = action.split('.')
  if (area === 'stock') return `Stock: ${MOVEMENT_KINDS[kind] ?? kind}`
  return action
}

const fieldText = (name) => {
  // Older entries use the former name of the product code.
  const text = (name === 'sku' ? 'product_code' : name).replaceAll('_', ' ')
  return text[0].toUpperCase() + text.slice(1)
}

function valueText(value) {
  if (value === null || value === undefined || value === '') return 'empty'
  if (typeof value === 'boolean') return value ? 'yes' : 'no'
  if (Array.isArray(value)) return value.join(', ') || 'none'
  if (typeof value === 'object') return Object.values(value).join(', ')
  return String(value)
}

/** What an entry changed: [{ field, before, after }]. `before` is missing for new records. */
export function changesOf({ before, after }) {
  return Object.keys(after ?? {})
    .filter((field) => !field.endsWith('_id'))
    .map((field) => ({
      field: fieldText(field),
      before: before && field in before ? valueText(before[field]) : undefined,
      after: valueText(after[field]),
    }))
}
