import { fromPaisa, toPaisa } from '../../utils/money'

/** How new stock is paid for. */
export const PURCHASE_TYPES = {
  counter: { label: 'Counter', hint: 'Paid in full now' },
  credit: { label: 'Credit', hint: 'Pay later, in one or more payments' },
}

/** Quantity times unit cost in paisa, or null until both are entered. For display only: the
 * server calculates the amounts it records. */
export const totalCost = (quantity, unitCost) => {
  const cost = toPaisa(unitCost)
  return Number.isInteger(quantity) && quantity > 0 && cost !== null
    ? BigInt(quantity) * cost
    : null
}

export const rupees = (paisa) => (paisa === null ? null : fromPaisa(paisa))

/** Stock received before vendors existed has none. */
export const vendorName = (vendor) => vendor?.name ?? 'Not recorded'

export const isPaid = (purchase) => toPaisa(purchase.balance) === 0n
