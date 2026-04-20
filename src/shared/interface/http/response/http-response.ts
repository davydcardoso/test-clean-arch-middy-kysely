import type { HttpResponse } from '../contracts/http'

export const json = (
  statusCode: number,
  body: unknown,
  headers?: Record<string, string>
): HttpResponse => ({
  statusCode,
  headers: {
    'content-type': 'application/json',
    ...headers
  },
  body
})

export const noContent = (): HttpResponse => ({
  statusCode: 204,
  body: null
})
