const amountFormat = new Intl.NumberFormat('en-PK', {
  style: 'currency',
  currency: 'PKR',
  minimumFractionDigits: 2,
})

/** The API sends amounts as text. Intl formats text exactly, without rounding it first. */
export function formatAmount(value) {
  return value == null ? '–' : amountFormat.format(value)
}

const plainFormat = new Intl.NumberFormat('en-PK', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Without the currency, for narrow columns. */
export const formatPlainAmount = (value) => plainFormat.format(value)

/** An amount as a whole number of paisa, for exact sums. Null if it is not an amount. */
export function toPaisa(value) {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value ?? '')
  return match ? BigInt(match[1] + (match[2] ?? '').padEnd(2, '0')) : null
}

export function fromPaisa(paisa) {
  const digits = String(paisa < 0n ? -paisa : paisa).padStart(3, '0')
  return `${paisa < 0n ? '-' : ''}${digits.slice(0, -2)}.${digits.slice(-2)}`
}
