import { createAppContainer } from '../../../../../bootstrap/lambda/container'
import { createHttpHandler } from '../../../../../bootstrap/lambda/http-handler'
import { registerRoutes } from '../../../../../bootstrap/lambda/register-routes'

const container = createAppContainer()

export const handler = createHttpHandler({
  logger: container.logger.child({ module: 'finance' }),
  registerRoutes: (router) => registerRoutes(router, container, ['finance'])
})
