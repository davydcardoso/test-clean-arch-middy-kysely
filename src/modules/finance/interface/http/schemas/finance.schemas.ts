import { z } from 'zod'

const optionalDateSchema = z
  .string()
  .datetime()
  .transform((value) => new Date(value))
  .optional()

export const createFinanceEntryBodySchema = z.object({
  description: z.string().trim().min(1),
  amount: z.number().positive(),
  occurredAt: z.string().datetime().transform((value) => new Date(value)),
  userId: z.string().uuid().optional().nullable()
})

export const financeEntriesQuerySchema = z.object({
  type: z.enum(['income', 'expense']).optional(),
  from: optionalDateSchema,
  to: optionalDateSchema
})

export const financeSummaryQuerySchema = z.object({
  from: optionalDateSchema,
  to: optionalDateSchema
})
