import { randomUUID } from 'node:crypto'

import type { MiddlewareObj } from '@middy/core'
import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyStructuredResultV2
} from 'aws-lambda'

type MutableApiGatewayEvent = APIGatewayProxyEventV2 & {
  correlationId?: string
}

const CORRELATION_HEADER = 'x-correlation-id'

export const correlationIdMiddleware = (): MiddlewareObj<
  MutableApiGatewayEvent,
  APIGatewayProxyStructuredResultV2
> => ({
  before: async (request) => {
    const incomingHeader =
      request.event.headers?.[CORRELATION_HEADER] ??
      request.event.headers?.[CORRELATION_HEADER.toUpperCase()]

    request.event.correlationId =
      incomingHeader ?? request.event.requestContext.requestId ?? randomUUID()
  },
  after: async (request) => {
    request.response = {
      ...request.response,
      headers: {
        ...(request.response?.headers ?? {}),
        [CORRELATION_HEADER]: request.event.correlationId ?? randomUUID()
      }
    }
  },
  onError: async (request) => {
    request.response = {
      ...request.response,
      headers: {
        ...(request.response?.headers ?? {}),
        [CORRELATION_HEADER]: request.event.correlationId ?? randomUUID()
      }
    }
  }
})
