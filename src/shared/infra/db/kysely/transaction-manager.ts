import { randomUUID } from 'node:crypto'

import type { Kysely, Transaction } from 'kysely'

import type {
  TransactionContext,
  TransactionManager
} from '../../../application/ports/transaction-manager'
import type { Database } from './database.types'

const TRANSACTION_SYMBOL = Symbol('kysely-transaction')

type KyselyTransactionContext = TransactionContext & {
  [TRANSACTION_SYMBOL]: Transaction<Database>
}

const createTransactionContext = (
  transaction: Transaction<Database>
): KyselyTransactionContext => ({
  transactionId: randomUUID(),
  [TRANSACTION_SYMBOL]: transaction
})

export const resolveQueryExecutor = (
  db: Kysely<Database>,
  ctx?: TransactionContext
): Kysely<Database> | Transaction<Database> => {
  if (!ctx) {
    return db
  }

  const maybeContext = ctx as Partial<KyselyTransactionContext>

  if (TRANSACTION_SYMBOL in maybeContext) {
    return maybeContext[TRANSACTION_SYMBOL] as Transaction<Database>
  }

  return db
}

export class KyselyTransactionManager implements TransactionManager {
  constructor(private readonly db: Kysely<Database>) {}

  async run<T>(fn: (ctx: TransactionContext) => Promise<T>): Promise<T> {
    return this.db.transaction().execute((transaction) =>
      fn(createTransactionContext(transaction))
    )
  }
}
