import { DomainError } from '../../../../shared/domain/errors/domain-error'

export class DuplicateUserEmailError extends DomainError {
  constructor(email: string) {
    super(`User email already exists: ${email}`, 'conflict')
  }
}
