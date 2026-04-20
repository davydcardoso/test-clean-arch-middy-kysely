import type { CashFlowSummaryDto } from '../../../application/dto/cash-flow-summary.dto'
import type { FinanceEntryDto } from '../../../application/dto/finance-entry.dto'

export const presentFinanceEntry = (entry: FinanceEntryDto) => entry

export const presentCashFlowSummary = (summary: CashFlowSummaryDto) => summary
