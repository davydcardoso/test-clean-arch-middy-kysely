import { z } from 'zod'

export const userIdParamsSchema = z.object({
  id: z.string().uuid()
})

export const createUserBodySchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email()
})

export const updateUserBodySchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email()
})
