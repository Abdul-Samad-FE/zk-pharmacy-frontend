export const PRODUCT_TYPES = { surgical: 'Surgical', other: 'Other' }

/** Labels and colours for the status worked out by the API. */
export const EXPIRY_STATUSES = {
  normal: { label: 'Normal', color: 'success' },
  warning: { label: 'Warning', color: 'warning' },
  danger: { label: 'Danger', color: 'error' },
  // Solid, so it stands apart from products that can still be used.
  expired: { label: 'Expired', color: 'error', variant: 'solid' },
  no_date: { label: 'No expiry date', color: 'default' },
}

/** Only levels that need attention have a colour. */
export const STOCK_LEVELS = {
  in_stock: { label: 'In stock' },
  low: { label: 'Low', color: 'warning' },
  out: { label: 'Out of stock', color: 'error' },
}

export const STOCK_FILTERS = {
  in_stock: 'In stock',
  low_or_out: 'Low or out of stock',
  low: 'Low',
  out: 'Out of stock',
}

export const toOptions = (labels, all) => [
  { value: '', label: all },
  ...Object.entries(labels).map(([value, label]) => ({ value, label: label.label ?? label })),
]
