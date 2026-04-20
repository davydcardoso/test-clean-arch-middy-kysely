import { ZodError } from 'zod'

import {
  AppError,
  ConflictAppError,
  InternalAppError,
  NotFoundAppError,
  ValidationAppError
} from '../../../application/contracts/app-error'
import type { HttpResponse } from '../contracts/http'
import { json } from '../response/http-response'

const toAppError = (error: unknown): AppError => {
  if (error instanceof AppError) {
    return error
  }

  if (error instanceof ZodError) {
    return new ValidationAppError('Invalid request data', error.flatten())
  }

  return new InternalAppError('Internal server error', error)
}

export const errorToHttpResponse = (error: unknown): HttpResponse => {
  const appError = toAppError(error)

  if (appError instanceof ValidationAppError) {
    return json(400, {
      message: appError.message,
      code: appError.code,
      details: appError.details
    })
  }

  if (appError instanceof NotFoundAppError) {
    return json(404, {
      message: appError.message,
      code: appError.code
    })
  }

  if (appError instanceof ConflictAppError) {
    return json(409, {
      message: appError.message,
      code: appError.code
    })
  }

  return json(500, {
    message: 'Internal server error',
    code: appError.code
  })
}
