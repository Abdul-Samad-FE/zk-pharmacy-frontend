import { z } from 'zod'

const code = z
  .string()
  .trim()
  .max(50, 'Use at most 50 characters')
  .regex(/^[A-Za-z0-9._/-]*$/, 'Use only letters, numbers, and . _ / -')

// Amounts stay text all the way, because numbers in JavaScript are not exact.
const amount = z
  .string()
  .nullable()
  .refine((value) => !value || /^\d{1,10}(\.\d{1,2})?$/.test(value), {
    message: 'Enter an amount such as 150 or 150.50',
  })

export const productSchema = z.object({
  name: z.string().trim().min(1, 'Enter the product name').max(200, 'Name is too long'),
  product_type: z.enum(['surgical', 'other'], 'Choose a type'),
  sku: code.min(1, 'Enter an SKU'),
  barcode: code,
  expiry_date: z.string().nullable(),
  purchase_price: amount,
  selling_price: amount.refine(Boolean, { message: 'Enter the selling price' }),
  minimum_stock: z.number('Enter a number').int('Enter a whole number').min(0).max(1_000_000),
  description: z.string().trim().max(1000, 'Description is too long'),
})
