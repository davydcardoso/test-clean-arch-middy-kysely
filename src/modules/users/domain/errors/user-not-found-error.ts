import { DomainError } from '../../../../shared/domain/errors/domain-error'

export class UserNotFoundError extends DomainError {
  constructor(userId: string) {
    super(`User not found: ${userId}`, 'not_found')
  }
}
