import { FinanceController } from '../../modules/finance/interface/http/controllers/finance.controller'
import { CreateExpenseEntryUseCase } from '../../modules/finance/application/use-cases/create-expense-entry.use-case'
import { CreateIncomeEntryUseCase } from '../../modules/finance/application/use-cases/create-income-entry.use-case'
import { GetCashFlowSummaryUseCase } from '../../modules/finance/application/use-cases/get-cash-flow-summary.use-case'
import { ListFinanceEntriesUseCase } from '../../modules/finance/application/use-cases/list-finance-entries.use-case'
import { KyselyFinanceEntriesRepository } from '../../modules/finance/infra/repositories/kysely-finance-entries.repository'
import { UsersController } from '../../modules/users/interface/http/controllers/users.controller'
import { CreateUserUseCase } from '../../modules/users/application/use-cases/create-user.use-case'
import { DeleteUserUseCase } from '../../modules/users/application/use-cases/delete-user.use-case'
import { GetUserByIdUseCase } from '../../modules/users/application/use-cases/get-user-by-id.use-case'
import { ListUsersUseCase } from '../../modules/users/application/use-cases/list-users.use-case'
import { UpdateUserUseCase } from '../../modules/users/application/use-cases/update-user.use-case'
import { KyselyUsersRepository } from '../../modules/users/infra/repositories/kysely-users.repository'
import { loadConfig } from '../../shared/infra/config/env'
import { createDatabaseClient, type DatabaseClient } from '../../shared/infra/db/kysely/client'
import { KyselyTransactionManager } from '../../shared/infra/db/kysely/transaction-manager'
import { ConsoleLogger, type Logger } from '../../shared/infra/observability/logger'

export type AppContainer = {
  db: DatabaseClient
  logger: Logger
  usersController: UsersController
  financeController: FinanceController
}

type CreateAppContainerOptions = {
  db?: DatabaseClient
  logger?: Logger
}

export const createAppContainer = (
  options: CreateAppContainerOptions = {}
): AppContainer => {
  const config = loadConfig()
  const db = options.db ?? createDatabaseClient(config.database)
  const logger = options.logger ?? new ConsoleLogger({ service: 'serverless-backend' })
  const transactionManager = new KyselyTransactionManager(db)

  const usersRepository = new KyselyUsersRepository(db)
  const financeEntriesRepository = new KyselyFinanceEntriesRepository(db)

  const usersController = new UsersController(
    new CreateUserUseCase(usersRepository, transactionManager),
    new GetUserByIdUseCase(usersRepository),
    new ListUsersUseCase(usersRepository),
    new UpdateUserUseCase(usersRepository, transactionManager),
    new DeleteUserUseCase(usersRepository, transactionManager)
  )

  const financeController = new FinanceController(
    new CreateIncomeEntryUseCase(financeEntriesRepository, transactionManager),
    new CreateExpenseEntryUseCase(financeEntriesRepository, transactionManager),
    new ListFinanceEntriesUseCase(financeEntriesRepository),
    new GetCashFlowSummaryUseCase(financeEntriesRepository)
  )

  return {
    db,
    logger,
    usersController,
    financeController
  }
}
