import type { TransactionContext } from '../../../../shared/application/ports/transaction-manager'
import type { User } from '../../domain/entities/user.entity'

export interface UsersRepository {
  create(user: User, ctx?: TransactionContext): Promise<void>
  findById(id: string, ctx?: TransactionContext): Promise<User | null>
  findByEmail(email: string, ctx?: TransactionContext): Promise<User | null>
  list(ctx?: TransactionContext): Promise<User[]>
  update(user: User, ctx?: TransactionContext): Promise<void>
  delete(id: string, ctx?: TransactionContext): Promise<void>
}
