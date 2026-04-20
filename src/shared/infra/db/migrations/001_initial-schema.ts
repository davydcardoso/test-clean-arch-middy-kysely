import { sql, type Kysely } from 'kysely'

import type { Database } from '../kysely/database.types'

export async function up(db: Kysely<Database>): Promise<void> {
  await db.schema
    .createTable('users')
    .ifNotExists()
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('name', 'varchar(255)', (column) => column.notNull())
    .addColumn('email', 'varchar(255)', (column) => column.notNull().unique())
    .addColumn('created_at', 'timestamptz', (column) => column.notNull())
    .addColumn('updated_at', 'timestamptz', (column) => column.notNull())
    .execute()

  await db.schema
    .createTable('finance_entries')
    .ifNotExists()
    .addColumn('id', 'uuid', (column) => column.primaryKey())
    .addColumn('type', 'varchar(20)', (column) => column.notNull())
    .addColumn('description', 'varchar(255)', (column) => column.notNull())
    .addColumn('amount', sql`numeric(14,2)`, (column) => column.notNull())
    .addColumn('occurred_at', 'timestamptz', (column) => column.notNull())
    .addColumn('user_id', 'uuid')
    .addColumn('created_at', 'timestamptz', (column) => column.notNull())
    .addColumn('updated_at', 'timestamptz', (column) => column.notNull())
    .addCheckConstraint(
      'finance_entries_type_check',
      sql`type in ('income', 'expense')`
    )
    .addCheckConstraint('finance_entries_amount_positive_check', sql`amount > 0`)
    .execute()

  await db.schema
    .createIndex('finance_entries_occurred_at_idx')
    .ifNotExists()
    .on('finance_entries')
    .column('occurred_at')
    .execute()
}

export async function down(db: Kysely<Database>): Promise<void> {
  await db.schema.dropTable('finance_entries').ifExists().execute()
  await db.schema.dropTable('users').ifExists().execute()
}
