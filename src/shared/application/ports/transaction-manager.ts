export interface TransactionContext {
  readonly transactionId: string
}

export interface TransactionManager {
  run<T>(fn: (ctx: TransactionContext) => Promise<T>): Promise<T>
}
