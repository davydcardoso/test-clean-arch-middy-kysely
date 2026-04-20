import { DomainError } from '../../../../shared/domain/errors/domain-error'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export class InvalidEmailError extends DomainError {
  constructor(value: string) {
    super(`Invalid email: ${value}`, 'validation_error')
  }
}

export class Email {
  private constructor(private readonly value: string) {}

  static create(value: string): Email {
    const normalizedValue = value.trim().toLowerCase()

    if (!EMAIL_REGEX.test(normalizedValue)) {
      throw new InvalidEmailError(value)
    }

    return new Email(normalizedValue)
  }

  toString(): string {
    return this.value
  }
}
