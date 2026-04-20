import type { HttpAuthContext } from '../../interface/http/contracts/http'

export const resolveAuthContextFromHeaders = (
  headers: Record<string, string | undefined>
): HttpAuthContext | undefined => {
  const userId = headers['x-user-id']

  if (!userId) {
    return undefined
  }

  return { userId }
}
