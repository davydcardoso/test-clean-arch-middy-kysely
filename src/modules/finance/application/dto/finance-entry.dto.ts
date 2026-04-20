import type { FinanceEntryType } from '../../domain/entities/finance-entry.entity'

export type FinanceEntryDto = {
  id: string
  type: FinanceEntryType
  description: string
  amount: number
  occurredAt: string
  userId: string | null
  createdAt: string
  updatedAt: string
}
