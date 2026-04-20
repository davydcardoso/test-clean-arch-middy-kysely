import type { TransactionContext } from '../../../../shared/application/ports/transaction-manager'
import type { FinanceEntry, FinanceEntryType } from '../../domain/entities/finance-entry.entity'

export type FinanceEntryFilters = {
  type?: FinanceEntryType
  from?: Date
  to?: Date
}

export type FinanceSummary = {
  totalIncome: number
  totalExpense: number
}

export interface FinanceEntriesRepository {
  create(entry: FinanceEntry, ctx?: TransactionContext): Promise<void>
  list(filters: FinanceEntryFilters, ctx?: TransactionContext): Promise<FinanceEntry[]>
  summarize(filters: FinanceEntryFilters, ctx?: TransactionContext): Promise<FinanceSummary>
}
