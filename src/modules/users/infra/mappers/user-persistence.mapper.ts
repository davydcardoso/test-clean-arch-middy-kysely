import { User } from '../../domain/entities/user.entity'
import type { UsersTable } from '../../../../shared/infra/db/kysely/database.types'

export const userPersistenceMapper = {
  toDomain(record: UsersTable): User {
    return User.create({
      id: record.id,
      name: record.name,
      email: record.email,
      createdAt: new Date(record.created_at),
      updatedAt: new Date(record.updated_at)
    })
  },
  toPersistence(user: User): UsersTable {
    return {
      id: user.id,
      name: user.name,
      email: user.email.toString(),
      created_at: user.createdAt,
      updated_at: user.updatedAt
    }
  }
}
