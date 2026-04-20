export type HttpAuthContext = {
  userId: string
}

export type HttpRequest<TBody = unknown> = {
  params: Record<string, string | undefined>
  query: Record<string, string | undefined>
  headers: Record<string, string | undefined>
  body: TBody
  auth?: HttpAuthContext
  requestContext: {
    requestId: string
    correlationId: string
    method: string
    path: string
  }
}

export type HttpResponse = {
  statusCode: number
  headers?: Record<string, string>
  body: unknown
}
