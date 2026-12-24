const amountFormat = new Intl.NumberFormat('en-PK', {
  style: 'currency',
  currency: 'PKR',
  minimumFractionDigits: 2,
})

/** The API sends amounts as text. Intl formats text exactly, without rounding it first. */
export function formatAmount(value) {
  return value == null ? '–' : amountFormat.format(value)
}
