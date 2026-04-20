import type { TransactionManager } from '../../../../shared/application/ports/transaction-manager'
import { User } from '../../domain/entities/user.entity'
import { DuplicateUserEmailError } from '../../domain/errors/duplicate-user-email-error'
import type { UserDto } from '../dto/user.dto'
import type { UsersRepository } from '../ports/users-repository'

type CreateUserInput = {
  name: string
  email: string
}

const toUserDto = (user: User): UserDto => ({
  id: user.id,
  name: user.name,
  email: user.email.toString(),
  createdAt: user.createdAt.toISOString(),
  updatedAt: user.updatedAt.toISOString()
})

export class CreateUserUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly transactionManager: TransactionManager
  ) {}

  async execute(input: CreateUserInput): Promise<UserDto> {
    return this.transactionManager.run(async (ctx) => {
      const existingUser = await this.usersRepository.findByEmail(input.email, ctx)

      if (existingUser) {
        throw new DuplicateUserEmailError(input.email)
      }

      const user = User.create(input)
      await this.usersRepository.create(user, ctx)

      return toUserDto(user)
    })
  }
}
