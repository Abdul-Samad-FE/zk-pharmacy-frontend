import { z } from 'zod'

import { amount, optionalText, quantity, requiredDate } from '../../utils/fields'
import { toPaisa } from '../../utils/money'
import { totalCost } from './purchases'

/** What is entered about stock that comes in, for a new product or an existing one. */
export const stockFields = {
  kind: z.string(),
  purchase_type: z.string().nullable(),
  vendor_id: z.number().nullable(),
  initial_payment: amount,
  payment_received_by: optionalText(100),
  quantity,
  expiry_date: requiredDate,
  batch_number: optionalText(50),
  manufacturing_date: z.string().nullable(),
  reference: optionalText(100),
  note: optionalText(500),
}

export const EMPTY_STOCK = {
  kind: 'received',
  purchase_type: null,
  vendor_id: null,
  initial_payment: null,
  payment_received_by: '',
  quantity: null,
  expiry_date: null,
  batch_number: '',
  manufacturing_date: null,
  reference: '',
  note: '',
}

const isPaidLater = (values) => values.kind === 'received' && values.purchase_type === 'credit'
const paysNow = (values) => isPaidLater(values) && toPaisa(values.initial_payment) > 0n

/** Adds the rules for new stock. `costField` holds what one unit cost. */
export function withPurchaseRules(schema, costField) {
  // Checked even while other fields are still wrong, so all messages show at once.
  const rule = (field, message, isValid) => [
    (values) => values.kind !== 'received' || isValid(values),
    { path: [field], message, when: () => true },
  ]
  return (
    schema
      .refine(
        ...rule('purchase_type', 'Choose counter or credit stock', (values) =>
          Boolean(values.purchase_type),
        ),
      )
      .refine(...rule('vendor_id', 'Choose the vendor', (values) => Boolean(values.vendor_id)))
      .refine(...rule(costField, 'Enter what one unit cost', (values) => Boolean(values[costField])))
      .refine(
        ...rule(
          costField,
          'Credit stock must have a cost',
          (values) => !isPaidLater(values) || toPaisa(values[costField]) !== 0n,
        ),
      )
      .refine(
        ...rule('initial_payment', 'This is more than the total cost', (values) => {
          const cost = totalCost(values.quantity, values[costField])
          const paid = toPaisa(values.initial_payment)
          return !isPaidLater(values) || cost === null || paid === null || paid <= cost
        }),
      )
      .refine(
        ...rule(
          'payment_received_by',
          'Enter who received the money',
          (values) => !paysNow(values) || Boolean(values.payment_received_by),
        ),
      )
      // The server refuses details that do not belong to the entry.
      .transform((values) => {
        const isPurchase = values.kind === 'received'
        return {
          ...values,
          purchase_type: isPurchase ? values.purchase_type : null,
          vendor_id: isPurchase ? values.vendor_id : null,
          initial_payment: paysNow(values) ? values.initial_payment : null,
          payment_received_by: paysNow(values) ? values.payment_received_by : null,
        }
      })
  )
}
