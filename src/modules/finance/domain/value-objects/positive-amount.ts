import { DomainError } from '../../../../shared/domain/errors/domain-error'

export class InvalidAmountError extends DomainError {
  constructor(amount: number) {
    super(`Amount must be positive: ${amount}`, 'validation_error')
  }
}

export class PositiveAmount {
  private constructor(private readonly value: number) {}

  static create(value: number): PositiveAmount {
    if (!Number.isFinite(value) || value <= 0) {
      throw new InvalidAmountError(value)
    }

    return new PositiveAmount(value)
  }

  toNumber(): number {
    return this.value
  }
}
