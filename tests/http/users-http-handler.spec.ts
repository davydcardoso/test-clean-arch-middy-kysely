import assert from 'node:assert/strict'
import type { APIGatewayProxyEventV2, Context } from 'aws-lambda'

import type { TestCase } from '../helpers/test-runner'
import { UsersController } from '../../src/modules/users/interface/http/controllers/users.controller'
import { createHttpHandler } from '../../src/bootstrap/lambda/http-handler'
import { registerRoutes } from '../../src/bootstrap/lambda/register-routes'
import type { AppContainer } from '../../src/bootstrap/lambda/container'
import { ConsoleLogger } from '../../src/shared/infra/observability/logger'

const createEvent = (body: string): APIGatewayProxyEventV2 => ({
  version: '2.0',
  routeKey: 'POST /users',
  rawPath: '/users',
  rawQueryString: '',
  headers: {
    'content-type': 'application/json'
  },
  requestContext: {
    accountId: 'account',
    apiId: 'api',
    domainName: 'localhost',
    domainPrefix: 'localhost',
    http: {
      method: 'POST',
      path: '/users',
      protocol: 'HTTP/1.1',
      sourceIp: '127.0.0.1',
      userAgent: 'vitest'
    },
    requestId: 'request-id',
    routeKey: 'POST /users',
    stage: '$default',
    time: new Date().toISOString(),
    timeEpoch: Date.now()
  },
  isBase64Encoded: false,
  body,
  pathParameters: undefined,
  queryStringParameters: undefined,
  stageVariables: undefined
})

const context = {
  awsRequestId: 'aws-request-id'
} as Context

const createController = (): UsersController =>
  new UsersController(
    {
      execute: async (input: { name: string; email: string }) => ({
        id: 'user-id',
        name: input.name,
        email: input.email,
        createdAt: new Date('2024-01-01T00:00:00.000Z').toISOString(),
        updatedAt: new Date('2024-01-01T00:00:00.000Z').toISOString()
      })
    } as any,
    {} as any,
    {} as any,
    {} as any,
    {} as any
  )

const createContainer = (): AppContainer =>
  ({
    db: {} as any,
    logger: new ConsoleLogger({ test: 'users-http-handler' }),
    usersController: createController(),
    financeController: {} as any
  }) as AppContainer

export const usersHttpHandlerTests: TestCase[] = [
  {
    name: 'returns 201 for a valid request',
    run: async () => {
    const container = createContainer()
    const handler = createHttpHandler({
      logger: container.logger,
      registerRoutes: (router) => registerRoutes(router, container, ['users'])
    })

    const response = await handler(
      createEvent(JSON.stringify({ name: 'Ada', email: 'ada@example.com' })),
      context
    )

    assert.equal(response.statusCode, 201)
    assert.deepEqual(JSON.parse(response.body as string), {
      data: {
        id: 'user-id',
        name: 'Ada',
        email: 'ada@example.com',
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }
    })
    }
  },
  {
    name: 'returns 400 when the request body is invalid',
    run: async () => {
      const container = createContainer()
      const handler = createHttpHandler({
        logger: container.logger,
        registerRoutes: (router) => registerRoutes(router, container, ['users'])
      })

      const response = await handler(
        createEvent(JSON.stringify({ name: '', email: 'invalid-email' })),
        context
      )

      assert.equal(response.statusCode, 400)
    }
  }
]
