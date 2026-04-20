import { randomUUID } from 'node:crypto'

import { ValidationAppError } from '../../../../shared/application/contracts/app-error'
import { PositiveAmount } from '../value-objects/positive-amount'

export type FinanceEntryType = 'income' | 'expense'

type CreateFinanceEntryProps = {
  id?: string
  type: FinanceEntryType
  description: string
  amount: number
  occurredAt: Date
  userId?: string | null
  createdAt?: Date
  updatedAt?: Date
}

export class FinanceEntry {
  private constructor(
    public readonly id: string,
    public readonly type: FinanceEntryType,
    public readonly description: string,
    public readonly amount: PositiveAmount,
    public readonly occurredAt: Date,
    public readonly userId: string | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  static create(props: CreateFinanceEntryProps): FinanceEntry {
    const description = props.description.trim()

    if (!description) {
      throw new ValidationAppError('Finance entry description is required')
    }

    const now = props.updatedAt ?? new Date()

    return new FinanceEntry(
      props.id ?? randomUUID(),
      props.type,
      description,
      PositiveAmount.create(props.amount),
      props.occurredAt,
      props.userId ?? null,
      props.createdAt ?? now,
      now
    )
  }
}
