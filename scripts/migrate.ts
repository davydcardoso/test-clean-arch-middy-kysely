import { FileMigrationProvider, Migrator } from 'kysely'
import { promises as fs } from 'node:fs'
import path from 'node:path'

import { createDatabaseClient } from '../src/shared/infra/db/kysely/client'
import { loadConfig } from '../src/shared/infra/config/env'

const direction = process.argv[2]

const config = loadConfig()
const db = createDatabaseClient(config.database)

const migrator = new Migrator({
  db,
  provider: new FileMigrationProvider({
    fs,
    path,
    migrationFolder: path.join(process.cwd(), 'src', 'shared', 'infra', 'db', 'migrations')
  })
})

const run = async (): Promise<void> => {
  const result =
    direction === 'down' ? await migrator.migrateDown() : await migrator.migrateToLatest()

  result.results?.forEach((migration) => {
    console.log(`${migration.status}: ${migration.migrationName}`)
  })

  if (result.error) {
    console.error(result.error)
    process.exitCode = 1
  }

  await db.destroy()
}

void run()
