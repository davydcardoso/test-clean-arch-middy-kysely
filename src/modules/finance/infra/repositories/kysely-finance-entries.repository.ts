import { sql } from 'kysely'

import type { TransactionContext } from '../../../../shared/application/ports/transaction-manager'
import type { DatabaseClient } from '../../../../shared/infra/db/kysely/client'
import { resolveQueryExecutor } from '../../../../shared/infra/db/kysely/transaction-manager'
import type { FinanceEntry } from '../../domain/entities/finance-entry.entity'
import type {
  FinanceEntriesRepository,
  FinanceEntryFilters,
  FinanceSummary
} from '../../application/ports/finance-entries.repository'
import { financeEntryPersistenceMapper } from '../mappers/finance-entry-persistence.mapper'

const applyFilters = <T>(query: T, filters: FinanceEntryFilters): T => {
  let currentQuery = query as any

  if (filters.type) {
    currentQuery = currentQuery.where('type', '=', filters.type)
  }

  if (filters.from) {
    currentQuery = currentQuery.where('occurred_at', '>=', filters.from)
  }

  if (filters.to) {
    currentQuery = currentQuery.where('occurred_at', '<=', filters.to)
  }

  return currentQuery as T
}

export class KyselyFinanceEntriesRepository implements FinanceEntriesRepository {
  constructor(private readonly db: DatabaseClient) {}

  async create(entry: FinanceEntry, ctx?: TransactionContext): Promise<void> {
    const executor = resolveQueryExecutor(this.db, ctx)

    await executor
      .insertInto('finance_entries')
      .values(financeEntryPersistenceMapper.toPersistence(entry))
      .execute()
  }

  async list(filters: FinanceEntryFilters, ctx?: TransactionContext): Promise<FinanceEntry[]> {
    const executor = resolveQueryExecutor(this.db, ctx)
    const rows = await applyFilters(
      executor
        .selectFrom('finance_entries')
        .selectAll()
        .orderBy('occurred_at', 'desc')
        .orderBy('created_at', 'desc'),
      filters
    ).execute()

    return rows.map(financeEntryPersistenceMapper.toDomain)
  }

  async summarize(
    filters: FinanceEntryFilters,
    ctx?: TransactionContext
  ): Promise<FinanceSummary> {
    const executor = resolveQueryExecutor(this.db, ctx)
    const row = await applyFilters(
      executor
        .selectFrom('finance_entries')
        .select([
          sql<number>`coalesce(sum(case when type = 'income' then amount::numeric else 0 end), 0)`.as(
            'totalIncome'
          ),
          sql<number>`coalesce(sum(case when type = 'expense' then amount::numeric else 0 end), 0)`.as(
            'totalExpense'
          )
        ]),
      filters
    ).executeTakeFirst()

    return {
      totalIncome: Number(row?.totalIncome ?? 0),
      totalExpense: Number(row?.totalExpense ?? 0)
    }
  }
}
