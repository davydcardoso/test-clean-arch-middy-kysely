import type { HttpRequest, HttpResponse } from '../../../../../shared/interface/http/contracts/http'
import { json } from '../../../../../shared/interface/http/response/http-response'
import type { CreateExpenseEntryUseCase } from '../../../application/use-cases/create-expense-entry.use-case'
import type { CreateIncomeEntryUseCase } from '../../../application/use-cases/create-income-entry.use-case'
import type { GetCashFlowSummaryUseCase } from '../../../application/use-cases/get-cash-flow-summary.use-case'
import type { ListFinanceEntriesUseCase } from '../../../application/use-cases/list-finance-entries.use-case'
import {
  presentCashFlowSummary,
  presentFinanceEntry
} from '../presenters/finance.presenter'
import {
  createFinanceEntryBodySchema,
  financeEntriesQuerySchema,
  financeSummaryQuerySchema
} from '../schemas/finance.schemas'

export class FinanceController {
  constructor(
    private readonly createIncomeEntryUseCase: CreateIncomeEntryUseCase,
    private readonly createExpenseEntryUseCase: CreateExpenseEntryUseCase,
    private readonly listFinanceEntriesUseCase: ListFinanceEntriesUseCase,
    private readonly getCashFlowSummaryUseCase: GetCashFlowSummaryUseCase
  ) {}

  async createIncome(request: HttpRequest): Promise<HttpResponse> {
    const input = createFinanceEntryBodySchema.parse(request.body)
    const entry = await this.createIncomeEntryUseCase.execute(input)

    return json(201, {
      data: presentFinanceEntry(entry)
    })
  }

  async createExpense(request: HttpRequest): Promise<HttpResponse> {
    const input = createFinanceEntryBodySchema.parse(request.body)
    const entry = await this.createExpenseEntryUseCase.execute(input)

    return json(201, {
      data: presentFinanceEntry(entry)
    })
  }

  async listEntries(request: HttpRequest): Promise<HttpResponse> {
    const filters = financeEntriesQuerySchema.parse(request.query)
    const entries = await this.listFinanceEntriesUseCase.execute(filters)

    return json(200, {
      items: entries.map(presentFinanceEntry)
    })
  }

  async getSummary(request: HttpRequest): Promise<HttpResponse> {
    const filters = financeSummaryQuerySchema.parse(request.query)
    const summary = await this.getCashFlowSummaryUseCase.execute(filters)

    return json(200, {
      data: presentCashFlowSummary(summary)
    })
  }
}
