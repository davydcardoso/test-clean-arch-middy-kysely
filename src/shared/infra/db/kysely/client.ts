import { Kysely, PostgresDialect } from 'kysely'
import { Pool } from 'pg'

import type { AppConfig } from '../../config/env'
import type { Database } from './database.types'

export type DatabaseClient = Kysely<Database>

export const createDatabaseClient = (config: AppConfig['database']): DatabaseClient =>
  new Kysely<Database>({
    dialect: new PostgresDialect({
      pool: new Pool({
        host: config.host,
        port: config.port,
        database: config.name,
        user: config.user,
        password: config.password,
        ssl: config.ssl
      })
    })
  })
