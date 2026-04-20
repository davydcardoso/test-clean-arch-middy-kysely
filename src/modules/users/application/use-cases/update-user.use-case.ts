import type { TransactionManager } from '../../../../shared/application/ports/transaction-manager'
import { DuplicateUserEmailError } from '../../domain/errors/duplicate-user-email-error'
import { UserNotFoundError } from '../../domain/errors/user-not-found-error'
import type { UserDto } from '../dto/user.dto'
import type { UsersRepository } from '../ports/users-repository'

type UpdateUserInput = {
  id: string
  name: string
  email: string
}

export class UpdateUserUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly transactionManager: TransactionManager
  ) {}

  async execute(input: UpdateUserInput): Promise<UserDto> {
    return this.transactionManager.run(async (ctx) => {
      const currentUser = await this.usersRepository.findById(input.id, ctx)

      if (!currentUser) {
        throw new UserNotFoundError(input.id)
      }

      const userWithSameEmail = await this.usersRepository.findByEmail(input.email, ctx)

      if (userWithSameEmail && userWithSameEmail.id !== currentUser.id) {
        throw new DuplicateUserEmailError(input.email)
      }

      const updatedUser = currentUser.update({
        name: input.name,
        email: input.email
      })

      await this.usersRepository.update(updatedUser, ctx)

      return {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email.toString(),
        createdAt: updatedUser.createdAt.toISOString(),
        updatedAt: updatedUser.updatedAt.toISOString()
      }
    })
  }
}
