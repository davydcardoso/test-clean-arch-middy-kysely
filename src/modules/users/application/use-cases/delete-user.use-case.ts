import type { TransactionManager } from '../../../../shared/application/ports/transaction-manager'
import { UserNotFoundError } from '../../domain/errors/user-not-found-error'
import type { UsersRepository } from '../ports/users-repository'

export class DeleteUserUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly transactionManager: TransactionManager
  ) {}

  async execute(userId: string): Promise<void> {
    await this.transactionManager.run(async (ctx) => {
      const user = await this.usersRepository.findById(userId, ctx)

      if (!user) {
        throw new UserNotFoundError(userId)
      }

      await this.usersRepository.delete(userId, ctx)
    })
  }
}
