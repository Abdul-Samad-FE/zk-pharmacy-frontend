import { z } from 'zod'

import { amount, optionalText, wholeNumber } from '../../utils/fields'
import { stockFields, withPurchaseRules } from '../inventory/stockSchema'

const code = optionalText(50).regex(
  /^[A-Za-z0-9._/-]*$/,
  'Use only letters, numbers, and . _ / -',
)

export const editSchema = z.object({
  name: z.string().trim().min(1, 'Enter the product name').max(200, 'Name is too long'),
  product_type: z.enum(['surgical', 'other'], 'Choose a type'),
  product_code: code.min(1, 'Enter a product code'),
  barcode: code,
  // Products added earlier can be without one.
  purchase_price: amount,
  selling_price: amount.refine(Boolean, { message: 'Enter the selling price' }),
  minimum_stock: wholeNumber,
  description: optionalText(1000),
})

/** For users who may not add stock. */
export const createSchema = editSchema.extend({
  purchase_price: amount.refine(Boolean, { message: 'Enter the purchase price' }),
})

/** A new product comes with its first stock. The purchase price is what one unit cost. */
export const createWithStockSchema = withPurchaseRules(
  createSchema.extend(stockFields),
  'purchase_price',
)
