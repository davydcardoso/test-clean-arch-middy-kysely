import type { TransactionManager } from '../../../../shared/application/ports/transaction-manager'
import { FinanceEntry } from '../../domain/entities/finance-entry.entity'
import type { FinanceEntryDto } from '../dto/finance-entry.dto'
import type { FinanceEntriesRepository } from '../ports/finance-entries.repository'

type CreateIncomeEntryInput = {
  description: string
  amount: number
  occurredAt: Date
  userId?: string | null
}

export class CreateIncomeEntryUseCase {
  constructor(
    private readonly financeEntriesRepository: FinanceEntriesRepository,
    private readonly transactionManager: TransactionManager
  ) {}

  async execute(input: CreateIncomeEntryInput): Promise<FinanceEntryDto> {
    return this.transactionManager.run(async (ctx) => {
      const entry = FinanceEntry.create({
        ...input,
        type: 'income'
      })

      await this.financeEntriesRepository.create(entry, ctx)

      return {
        id: entry.id,
        type: entry.type,
        description: entry.description,
        amount: entry.amount.toNumber(),
        occurredAt: entry.occurredAt.toISOString(),
        userId: entry.userId,
        createdAt: entry.createdAt.toISOString(),
        updatedAt: entry.updatedAt.toISOString()
      }
    })
  }
}
