import type { MiddlewareObj } from '@middy/core'
import type { APIGatewayProxyEventV2 } from 'aws-lambda'

import type { HttpAuthContext } from '../contracts/http'
import { resolveAuthContextFromHeaders } from '../../../infra/auth/header-auth'

type MutableApiGatewayEvent = APIGatewayProxyEventV2 & {
  authContext?: HttpAuthContext
}

export const authContextMiddleware = (): MiddlewareObj<MutableApiGatewayEvent> => ({
  before: async (request) => {
    request.event.authContext = resolveAuthContextFromHeaders({
      'x-user-id':
        request.event.headers?.['x-user-id'] ?? request.event.headers?.['X-User-Id']
    })
  }
})
