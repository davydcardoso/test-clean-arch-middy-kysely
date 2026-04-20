import type { AppContainer } from './container'
import type { HttpRouter } from '../../shared/interface/http/router/http-router'

export type EnabledModule = 'users' | 'finance'

const registerUsersRoutes = (router: HttpRouter, container: AppContainer): void => {
  router.register('POST', '/users', (request) => container.usersController.create(request))
  router.register('GET', '/users', () => container.usersController.list())
  router.register('GET', '/users/:id', (request) => container.usersController.getById(request))
  router.register('PUT', '/users/:id', (request) => container.usersController.update(request))
  router.register('DELETE', '/users/:id', (request) => container.usersController.delete(request))
}

const registerFinanceRoutes = (router: HttpRouter, container: AppContainer): void => {
  router.register('POST', '/finance/incomes', (request) =>
    container.financeController.createIncome(request)
  )
  router.register('POST', '/finance/expenses', (request) =>
    container.financeController.createExpense(request)
  )
  router.register('GET', '/finance/entries', (request) =>
    container.financeController.listEntries(request)
  )
  router.register('GET', '/finance/summary', (request) =>
    container.financeController.getSummary(request)
  )
}

export const registerRoutes = (
  router: HttpRouter,
  container: AppContainer,
  enabledModules: EnabledModule[]
): void => {
  if (enabledModules.includes('users')) {
    registerUsersRoutes(router, container)
  }

  if (enabledModules.includes('finance')) {
    registerFinanceRoutes(router, container)
  }
}
