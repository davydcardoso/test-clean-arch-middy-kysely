import middy from '@middy/core'
import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyStructuredResultV2,
  Context
} from 'aws-lambda'

import type { HttpRequest, HttpResponse } from '../../shared/interface/http/contracts/http'
import { authContextMiddleware } from '../../shared/interface/http/middleware/auth-context.middleware'
import { correlationIdMiddleware } from '../../shared/interface/http/middleware/correlation-id.middleware'
import { errorHandlerMiddleware } from '../../shared/interface/http/middleware/error-handler.middleware'
import { jsonBodyParserMiddleware } from '../../shared/interface/http/middleware/json-body-parser.middleware'
import { loggingMiddleware } from '../../shared/interface/http/middleware/logging.middleware'
import { HttpRouter } from '../../shared/interface/http/router/http-router'
import type { Logger } from '../../shared/infra/observability/logger'

type LambdaHttpEvent = APIGatewayProxyEventV2 & {
  parsedBody?: unknown
  correlationId?: string
  authContext?: HttpRequest['auth']
}

type CreateHttpHandlerOptions = {
  logger: Logger
  registerRoutes: (router: HttpRouter) => void
}

const normalizeHeaders = (
  headers: APIGatewayProxyEventV2['headers']
): Record<string, string | undefined> => {
  const normalizedHeaders: Record<string, string | undefined> = {}

  for (const [key, value] of Object.entries(headers ?? {})) {
    normalizedHeaders[key.toLowerCase()] = value
  }

  return normalizedHeaders
}

const serializeResponse = (
  response: HttpResponse,
  correlationId: string
): APIGatewayProxyStructuredResultV2 => ({
  statusCode: response.statusCode,
  headers: {
    'content-type': 'application/json',
    ...(response.headers ?? {}),
    'x-correlation-id': correlationId
  },
  body: JSON.stringify(response.body)
})

const toHttpRequest = (
  event: LambdaHttpEvent,
  context: Context
): HttpRequest => ({
  params: {},
  query: event.queryStringParameters ?? {},
  headers: normalizeHeaders(event.headers),
  body: event.parsedBody,
  auth: event.authContext,
  requestContext: {
    requestId: context.awsRequestId,
    correlationId: event.correlationId ?? context.awsRequestId,
    method: event.requestContext.http.method,
    path: event.rawPath
  }
})

export const createHttpHandler = ({
  logger,
  registerRoutes
}: CreateHttpHandlerOptions) => {
  const router = new HttpRouter()
  registerRoutes(router)

  const baseHandler = async (
    event: LambdaHttpEvent,
    context: Context
  ): Promise<APIGatewayProxyStructuredResultV2> => {
    const request = toHttpRequest(event, context)
    const response = await router.dispatch(request)

    return serializeResponse(response, request.requestContext.correlationId)
  }

  return middy(baseHandler)
    .use(correlationIdMiddleware())
    .use(loggingMiddleware(logger))
    .use(authContextMiddleware())
    .use(jsonBodyParserMiddleware())
    .use(errorHandlerMiddleware())
}
