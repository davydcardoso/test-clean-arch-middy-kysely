import { UserNotFoundError } from '../../domain/errors/user-not-found-error'
import type { UserDto } from '../dto/user.dto'
import type { UsersRepository } from '../ports/users-repository'

export class GetUserByIdUseCase {
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute(userId: string): Promise<UserDto> {
    const user = await this.usersRepository.findById(userId)

    if (!user) {
      throw new UserNotFoundError(userId)
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email.toString(),
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString()
    }
  }
}
