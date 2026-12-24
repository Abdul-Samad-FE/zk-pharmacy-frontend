export const PAYMENT_METHODS = {
  cash: 'Cash',
  card: 'Card',
  transfer: 'Bank or mobile transfer',
}

export const paymentOptions = Object.entries(PAYMENT_METHODS).map(([value, label]) => ({
  value,
  label,
}))
