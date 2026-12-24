import { z } from 'zod'

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username').max(50, 'Username is too long'),
  password: z.string().min(1, 'Enter your password').max(128, 'Password is too long'),
})
