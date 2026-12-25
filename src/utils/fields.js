import { z } from 'zod'

/** Validation rules shared by several forms. */

// Amounts stay text all the way, because numbers in JavaScript are not exact.
export const amount = z
  .string()
  .nullable()
  .refine((value) => !value || /^\d{1,10}(\.\d{1,2})?$/.test(value), {
    message: 'Enter an amount such as 150 or 150.50',
  })

export const wholeNumber = z
  .number('Enter a number')
  .int('Enter a whole number')
  .min(0)
  .max(1_000_000, 'Enter at most 1,000,000')

export const quantity = wholeNumber.min(1, 'Enter at least 1')

export const requiredDate = z.string('Enter the expiry date').min(1, 'Enter the expiry date')

export const optionalText = (max) => z.string().trim().max(max, `Use at most ${max} characters`)

export const personName = optionalText(100).min(1, 'Enter who received the money')

/** The API expects null, not empty text, for a value that was left out. */
export const emptyToNull = (values) =>
  Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, value === '' ? null : value]),
  )
