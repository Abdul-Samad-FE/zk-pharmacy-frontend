import { z } from 'zod'

import { amount, optionalText, quantity, wholeNumber } from '../../utils/fields'

const code = optionalText(50).regex(
  /^[A-Za-z0-9._/-]*$/,
  'Use only letters, numbers, and . _ / -',
)

export const editSchema = z.object({
  name: z.string().trim().min(1, 'Enter the product name').max(200, 'Name is too long'),
  product_type: z.enum(['surgical', 'other'], 'Choose a type'),
  product_code: code.min(1, 'Enter a product code'),
  barcode: code,
  purchase_price: amount,
  selling_price: amount.refine(Boolean, { message: 'Enter the selling price' }),
  minimum_stock: wholeNumber,
  description: optionalText(1000),
})

/** A new product can come with the stock already on the shelf. */
export const createSchema = editSchema
  .extend({
    opening_quantity: quantity.nullable(),
    batch_number: optionalText(50),
    expiry_date: z.string().nullable(),
  })
  .refine((values) => values.opening_quantity || !(values.expiry_date || values.batch_number), {
    path: ['opening_quantity'],
    message: 'Enter how many units have this expiry date',
  })
  .refine((values) => values.expiry_date || !values.opening_quantity, {
    path: ['expiry_date'],
    message: 'Enter the expiry date',
  })
