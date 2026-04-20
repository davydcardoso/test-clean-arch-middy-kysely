import { randomUUID } from 'node:crypto'

import { ValidationAppError } from '../../../../shared/application/contracts/app-error'
import { Email } from '../value-objects/email'

type CreateUserProps = {
  id?: string
  name: string
  email: string
  createdAt?: Date
  updatedAt?: Date
}

export class User {
  private constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly email: Email,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  static create(props: CreateUserProps): User {
    const name = props.name.trim()

    if (!name) {
      throw new ValidationAppError('User name is required')
    }

    const now = props.updatedAt ?? new Date()

    return new User(
      props.id ?? randomUUID(),
      name,
      Email.create(props.email),
      props.createdAt ?? now,
      now
    )
  }

  update(props: { name: string; email: string }): User {
    return User.create({
      id: this.id,
      name: props.name,
      email: props.email,
      createdAt: this.createdAt,
      updatedAt: new Date()
    })
  }
}
