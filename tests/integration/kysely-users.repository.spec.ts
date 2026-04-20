import assert from 'node:assert/strict'
import { Kysely, PostgresDialect } from 'kysely'
import { newDb } from 'pg-mem'

import type { TestCase } from '../helpers/test-runner'
import type { Database } from '../../src/shared/infra/db/kysely/database.types'
import { KyselyTransactionManager } from '../../src/shared/infra/db/kysely/transaction-manager'
import { KyselyUsersRepository } from '../../src/modules/users/infra/repositories/kysely-users.repository'
import { User } from '../../src/modules/users/domain/entities/user.entity'
import { up } from '../../src/shared/infra/db/migrations/001_initial-schema'

const createIntegrationDatabase = async (): Promise<Kysely<Database>> => {
  const memoryDb = newDb()
  const adapter = memoryDb.adapters.createPg()
  const pool = new adapter.Pool()

  const db = new Kysely<Database>({
    dialect: new PostgresDialect({
      pool
    })
  })

  await up(db)

  return db
}

export const kyselyUsersRepositoryTests: TestCase[] = [
  {
    name: 'persists and retrieves users through the repository contract',
    run: async () => {
    const db = await createIntegrationDatabase()
    const repository = new KyselyUsersRepository(db as any)
    const transactionManager = new KyselyTransactionManager(db)

    const user = User.create({
      name: 'Linus Torvalds',
      email: 'linus@example.com'
    })

    await transactionManager.run(async (ctx) => {
      await repository.create(user, ctx)
    })

    const storedUser = await repository.findById(user.id)
    const users = await repository.list()

      try {
        assert.equal(storedUser?.email.toString(), 'linus@example.com')
        assert.equal(users.length, 1)
      } finally {
        await db.destroy()
      }
    }
  }
]
