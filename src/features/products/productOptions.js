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

export const toOptions = (labels, all) => [
  { value: '', label: all },
  ...Object.entries(labels).map(([value, label]) => ({ value, label: label.label ?? label })),
]
