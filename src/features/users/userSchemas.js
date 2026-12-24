import { z } from 'zod'

import { newPassword } from '../auth/authSchemas'

const profile = {
  full_name: z.string().trim().min(1, 'Enter the full name').max(150, 'Name is too long'),
  email: z.union([z.literal(''), z.email('Enter a valid email address')]),
  role_ids: z.array(z.number()).min(1, 'Choose at least one role'),
}

export const editUserSchema = z.object(profile)

export const createUserSchema = z.object({
  ...profile,
  username: z
    .string()
    .trim()
    .min(3, 'Use at least 3 characters')
    .max(50, 'Username is too long')
    .regex(/^[A-Za-z0-9._-]+$/, 'Use only letters, numbers, dots, hyphens and underscores'),
  password: newPassword,
})

export const resetPasswordSchema = z.object({ password: newPassword })
