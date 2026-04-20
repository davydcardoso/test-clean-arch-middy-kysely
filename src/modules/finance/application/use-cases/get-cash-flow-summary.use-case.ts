import type { CashFlowSummaryDto } from '../dto/cash-flow-summary.dto'
import type { FinanceEntryFilters, FinanceEntriesRepository } from '../ports/finance-entries.repository'

export class GetCashFlowSummaryUseCase {
  constructor(private readonly financeEntriesRepository: FinanceEntriesRepository) {}

  async execute(filters: FinanceEntryFilters): Promise<CashFlowSummaryDto> {
    const summary = await this.financeEntriesRepository.summarize(filters)

    return {
      totalIncome: summary.totalIncome,
      totalExpense: summary.totalExpense,
      balance: summary.totalIncome - summary.totalExpense,
      range: {
        from: filters.from?.toISOString(),
        to: filters.to?.toISOString()
      }
    }
  }
}
