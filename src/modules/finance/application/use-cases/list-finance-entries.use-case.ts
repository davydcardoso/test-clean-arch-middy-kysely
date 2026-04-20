import type { FinanceEntryDto } from '../dto/finance-entry.dto'
import type { FinanceEntryFilters, FinanceEntriesRepository } from '../ports/finance-entries.repository'

export class ListFinanceEntriesUseCase {
  constructor(private readonly financeEntriesRepository: FinanceEntriesRepository) {}

  async execute(filters: FinanceEntryFilters): Promise<FinanceEntryDto[]> {
    const entries = await this.financeEntriesRepository.list(filters)

    return entries.map((entry) => ({
      id: entry.id,
      type: entry.type,
      description: entry.description,
      amount: entry.amount.toNumber(),
      occurredAt: entry.occurredAt.toISOString(),
      userId: entry.userId,
      createdAt: entry.createdAt.toISOString(),
      updatedAt: entry.updatedAt.toISOString()
    }))
  }
}
