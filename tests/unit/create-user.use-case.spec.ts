import assert from 'node:assert/strict'

import type { TestCase } from '../helpers/test-runner'
import type {
  TransactionContext,
  TransactionManager
} from '../../src/shared/application/ports/transaction-manager'
import { CreateUserUseCase } from '../../src/modules/users/application/use-cases/create-user.use-case'
import type { UsersRepository } from '../../src/modules/users/application/ports/users-repository'
import type { User } from '../../src/modules/users/domain/entities/user.entity'
import { DuplicateUserEmailError } from '../../src/modules/users/domain/errors/duplicate-user-email-error'

class InMemoryUsersRepository implements UsersRepository {
  private readonly users = new Map<string, User>()

  async create(user: User): Promise<void> {
    this.users.set(user.id, user)
  }

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) ?? null
  }

  async findByEmail(email: string): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.email.toString() === email.trim().toLowerCase()) {
        return user
      }
    }

    return null
  }

  async list(): Promise<User[]> {
    return Array.from(this.users.values())
  }

  async update(user: User): Promise<void> {
    this.users.set(user.id, user)
  }

  async delete(id: string): Promise<void> {
    this.users.delete(id)
  }
}

class FakeTransactionManager implements TransactionManager {
  async run<T>(fn: (ctx: TransactionContext) => Promise<T>): Promise<T> {
    return fn({
      transactionId: 'unit-test-transaction'
    })
  }
}

export const createUserUseCaseTests: TestCase[] = [
  {
    name: 'creates a user when the email is unique',
    run: async () => {
    const repository = new InMemoryUsersRepository()
    const useCase = new CreateUserUseCase(repository, new FakeTransactionManager())

    const user = await useCase.execute({
      name: 'Ada Lovelace',
      email: 'ada@example.com'
    })

    assert.ok(user.id)
    assert.equal(user.email, 'ada@example.com')
    }
  },
  {
    name: 'throws when the email is already in use',
    run: async () => {
      const repository = new InMemoryUsersRepository()
      const useCase = new CreateUserUseCase(repository, new FakeTransactionManager())

      await useCase.execute({
        name: 'Ada Lovelace',
        email: 'ada@example.com'
      })

      await assert.rejects(
        () =>
          useCase.execute({
        name: 'Grace Hopper',
        email: 'ada@example.com'
          }),
        DuplicateUserEmailError
      )
    }
  }
]
