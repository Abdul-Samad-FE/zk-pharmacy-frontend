import { z } from 'zod'

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username').max(50, 'Username is too long'),
  password: z.string().min(1, 'Enter your password').max(128, 'Password is too long'),
})

export const newPassword = z
  .string()
  .min(10, 'Use at least 10 characters')
  .max(128, 'Use at most 128 characters')

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, 'Enter your current password').max(128, 'Too long'),
    new_password: newPassword,
    repeat_password: z.string(),
  })
  .refine((values) => values.new_password === values.repeat_password, {
    path: ['repeat_password'],
    message: 'The passwords do not match',
  })
