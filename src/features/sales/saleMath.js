import { toPaisa } from '../../utils/money'

/** The cart's total before discount, in paisa. */
export const subtotalOf = (lines) =>
  lines.reduce(
    (sum, { product, quantity }) => sum + toPaisa(product.selling_price) * BigInt(quantity ?? 0),
    0n,
  )

/**
 * What returning `quantity` more units of a sold item refunds, in paisa. The same rule as
 * the server: from the running total, so returning everything refunds what was paid.
 */
export function refundOf(item, quantity) {
  const sold = BigInt(item.quantity)
  const units = BigInt(item.returned_quantity + quantity)
  const upToNow = (toPaisa(item.net_amount) * units * 2n + sold) / (sold * 2n)
  return upToNow - toPaisa(item.refunded)
}

/** Lines for the receipt: one per product, whichever batches the units came from. */
export function receiptLines(items) {
  const lines = new Map()
  for (const { product_code: code, product_name: name, unit_price: price, quantity } of items) {
    const line = lines.get(code) ?? { code, name, price, quantity: 0 }
    line.quantity += quantity
    lines.set(code, line)
  }
  return [...lines.values()].map((line) => ({
    ...line,
    amount: toPaisa(line.price) * BigInt(line.quantity),
  }))
}
