import type { UserDto } from '../dto/user.dto'
import type { UsersRepository } from '../ports/users-repository'

export class ListUsersUseCase {
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute(): Promise<UserDto[]> {
    const users = await this.usersRepository.list()

    return users.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email.toString(),
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString()
    }))
  }
}
