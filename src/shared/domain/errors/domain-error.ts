import { AppError, type AppErrorCode } from '../../application/contracts/app-error'

export abstract class DomainError extends AppError {
  protected constructor(message: string, code: AppErrorCode, details?: unknown) {
    super(message, code, details)
  }
}
