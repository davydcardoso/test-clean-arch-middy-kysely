import type { FinanceEntriesTable } from '../../../../shared/infra/db/kysely/database.types'
import { FinanceEntry } from '../../domain/entities/finance-entry.entity'

export const financeEntryPersistenceMapper = {
  toDomain(record: FinanceEntriesTable): FinanceEntry {
    return FinanceEntry.create({
      id: record.id,
      type: record.type,
      description: record.description,
      amount: Number(record.amount),
      occurredAt: new Date(record.occurred_at),
      userId: record.user_id,
      createdAt: new Date(record.created_at),
      updatedAt: new Date(record.updated_at)
    })
  },
  toPersistence(entry: FinanceEntry): FinanceEntriesTable {
    return {
      id: entry.id,
      type: entry.type,
      description: entry.description,
      amount: entry.amount.toNumber().toFixed(2),
      occurred_at: entry.occurredAt,
      user_id: entry.userId,
      created_at: entry.createdAt,
      updated_at: entry.updatedAt
    }
  }
}
