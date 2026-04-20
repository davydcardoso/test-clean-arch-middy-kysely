import type { TransactionContext } from '../../../../shared/application/ports/transaction-manager'
import type { DatabaseClient } from '../../../../shared/infra/db/kysely/client'
import { resolveQueryExecutor } from '../../../../shared/infra/db/kysely/transaction-manager'
import type { User } from '../../domain/entities/user.entity'
import type { UsersRepository } from '../../application/ports/users-repository'
import { userPersistenceMapper } from '../mappers/user-persistence.mapper'

export class KyselyUsersRepository implements UsersRepository {
  constructor(private readonly db: DatabaseClient) {}

  async create(user: User, ctx?: TransactionContext): Promise<void> {
    const executor = resolveQueryExecutor(this.db, ctx)

    await executor
      .insertInto('users')
      .values(userPersistenceMapper.toPersistence(user))
      .execute()
  }

  async findById(id: string, ctx?: TransactionContext): Promise<User | null> {
    const executor = resolveQueryExecutor(this.db, ctx)
    const row = await executor
      .selectFrom('users')
      .selectAll()
      .where('id', '=', id)
      .executeTakeFirst()

    return row ? userPersistenceMapper.toDomain(row) : null
  }

  async findByEmail(email: string, ctx?: TransactionContext): Promise<User | null> {
    const executor = resolveQueryExecutor(this.db, ctx)
    const row = await executor
      .selectFrom('users')
      .selectAll()
      .where('email', '=', email.trim().toLowerCase())
      .executeTakeFirst()

    return row ? userPersistenceMapper.toDomain(row) : null
  }

  async list(ctx?: TransactionContext): Promise<User[]> {
    const executor = resolveQueryExecutor(this.db, ctx)
    const rows = await executor
      .selectFrom('users')
      .selectAll()
      .orderBy('created_at', 'desc')
      .execute()

    return rows.map(userPersistenceMapper.toDomain)
  }

  async update(user: User, ctx?: TransactionContext): Promise<void> {
    const executor = resolveQueryExecutor(this.db, ctx)
    const persistence = userPersistenceMapper.toPersistence(user)

    await executor
      .updateTable('users')
      .set({
        name: persistence.name,
        email: persistence.email,
        updated_at: persistence.updated_at
      })
      .where('id', '=', user.id)
      .execute()
  }

  async delete(id: string, ctx?: TransactionContext): Promise<void> {
    const executor = resolveQueryExecutor(this.db, ctx)

    await executor.deleteFrom('users').where('id', '=', id).execute()
  }
}
