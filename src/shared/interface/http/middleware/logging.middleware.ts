import type { MiddlewareObj } from '@middy/core'
import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyStructuredResultV2
} from 'aws-lambda'

import type { Logger } from '../../../infra/observability/logger'

type ObservableApiGatewayEvent = APIGatewayProxyEventV2 & {
  correlationId?: string
}

export const loggingMiddleware = (
  logger: Logger
): MiddlewareObj<ObservableApiGatewayEvent, APIGatewayProxyStructuredResultV2> => ({
  before: async (request) => {
    logger.info('incoming_request', {
      requestId: request.event.requestContext.requestId,
      correlationId: request.event.correlationId,
      method: request.event.requestContext.http.method,
      path: request.event.rawPath
    })
  },
  after: async (request) => {
    logger.info('request_completed', {
      requestId: request.event.requestContext.requestId,
      correlationId: request.event.correlationId,
      method: request.event.requestContext.http.method,
      path: request.event.rawPath,
      statusCode: request.response?.statusCode
    })
  },
  onError: async (request) => {
    logger.error('request_failed', {
      requestId: request.event.requestContext.requestId,
      correlationId: request.event.correlationId,
      method: request.event.requestContext.http.method,
      path: request.event.rawPath,
      errorName: request.error?.name,
      errorMessage: request.error?.message
    })
  }
})
