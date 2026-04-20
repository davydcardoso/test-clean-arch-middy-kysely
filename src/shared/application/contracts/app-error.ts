export type AppErrorCode =
  | 'validation_error'
  | 'not_found'
  | 'conflict'
  | 'internal_error'

export abstract class AppError extends Error {
  protected constructor(
    message: string,
    public readonly code: AppErrorCode,
    public readonly details?: unknown
  ) {
    super(message)
    this.name = new.target.name
  }
}

export class ValidationAppError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 'validation_error', details)
  }
}

export class NotFoundAppError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 'not_found', details)
  }
}

export class ConflictAppError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 'conflict', details)
  }
}

export class InternalAppError extends AppError {
  constructor(message = 'Internal server error', details?: unknown) {
    super(message, 'internal_error', details)
  }
}
