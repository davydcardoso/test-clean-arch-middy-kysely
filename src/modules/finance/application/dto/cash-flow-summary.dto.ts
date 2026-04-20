export type CashFlowSummaryDto = {
  totalIncome: number
  totalExpense: number
  balance: number
  range: {
    from?: string
    to?: string
  }
}
