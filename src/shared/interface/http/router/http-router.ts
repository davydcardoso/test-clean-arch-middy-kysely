import { NotFoundAppError } from '../../../application/contracts/app-error'
import type { HttpRequest, HttpResponse } from '../contracts/http'

export type RouteHandler = (request: HttpRequest) => Promise<HttpResponse>

type RouteDefinition = {
  method: string
  path: string
  handler: RouteHandler
}

type MatchResult = {
  handler: RouteHandler
  params: Record<string, string>
}

const normalizePath = (path: string): string => {
  if (!path || path === '/') {
    return '/'
  }

  const trimmed = path.replace(/\/+$/, '')
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`
}

const matchPath = (
  template: string,
  actualPath: string
): Record<string, string> | null => {
  const templateSegments = normalizePath(template).split('/').filter(Boolean)
  const pathSegments = normalizePath(actualPath).split('/').filter(Boolean)

  if (templateSegments.length !== pathSegments.length) {
    return null
  }

  const params: Record<string, string> = {}

  for (let index = 0; index < templateSegments.length; index += 1) {
    const templateSegment = templateSegments[index]
    const pathSegment = pathSegments[index]

    if (templateSegment.startsWith(':')) {
      params[templateSegment.slice(1)] = decodeURIComponent(pathSegment)
      continue
    }

    if (templateSegment !== pathSegment) {
      return null
    }
  }

  return params
}

export class HttpRouter {
  private readonly routes: RouteDefinition[] = []

  register(method: string, path: string, handler: RouteHandler): void {
    this.routes.push({
      method: method.toUpperCase(),
      path: normalizePath(path),
      handler
    })
  }

  async dispatch(request: HttpRequest): Promise<HttpResponse> {
    const match = this.findRoute(request.requestContext.method, request.requestContext.path)

    if (!match) {
      throw new NotFoundAppError('Route not found')
    }

    return match.handler({
      ...request,
      params: {
        ...request.params,
        ...match.params
      }
    })
  }

  private findRoute(method: string, path: string): MatchResult | null {
    for (const route of this.routes) {
      if (route.method !== method.toUpperCase()) {
        continue
      }

      const params = matchPath(route.path, path)

      if (params) {
        return {
          handler: route.handler,
          params
        }
      }
    }

    return null
  }
}
