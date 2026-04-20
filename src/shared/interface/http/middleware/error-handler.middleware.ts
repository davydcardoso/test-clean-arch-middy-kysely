import type { MiddlewareObj } from '@middy/core'
import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyStructuredResultV2
} from 'aws-lambda'

import { errorToHttpResponse } from '../errors/error-to-http'

type ErrorAwareApiGatewayEvent = APIGatewayProxyEventV2 & {
  correlationId?: string
}

const serializeBody = (body: unknown): string => JSON.stringify(body)

export const errorHandlerMiddleware = (): MiddlewareObj<
  ErrorAwareApiGatewayEvent,
  APIGatewayProxyStructuredResultV2
> => ({
  onError: async (request) => {
    const httpResponse = errorToHttpResponse(request.error)

    request.response = {
      statusCode: httpResponse.statusCode,
      headers: {
        ...(httpResponse.headers ?? {}),
        'content-type': 'application/json',
        'x-correlation-id':
          request.event.correlationId ?? request.event.requestContext.requestId
      },
      body: serializeBody(httpResponse.body)
    }
  }
})
