import type { MiddlewareObj } from '@middy/core'
import type { APIGatewayProxyEventV2 } from 'aws-lambda'

import { ValidationAppError } from '../../../application/contracts/app-error'

type MutableApiGatewayEvent = APIGatewayProxyEventV2 & {
  parsedBody?: unknown
}

const parseJsonBody = (body: string): unknown => {
  try {
    return JSON.parse(body)
  } catch (error) {
    throw new ValidationAppError('Request body must be a valid JSON document', error)
  }
}

export const jsonBodyParserMiddleware = (): MiddlewareObj<MutableApiGatewayEvent> => ({
  before: async (request) => {
    const { event } = request
    const contentType = event.headers?.['content-type'] ?? event.headers?.['Content-Type']

    if (!event.body) {
      event.parsedBody = undefined
      return
    }

    if (typeof event.body !== 'string') {
      event.parsedBody = event.body
      return
    }

    if (contentType?.includes('application/json')) {
      event.parsedBody = parseJsonBody(event.body)
      return
    }

    event.parsedBody = event.body
  }
})
