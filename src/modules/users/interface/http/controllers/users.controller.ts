import type { HttpRequest, HttpResponse } from '../../../../../shared/interface/http/contracts/http'
import { json, noContent } from '../../../../../shared/interface/http/response/http-response'
import type { CreateUserUseCase } from '../../../application/use-cases/create-user.use-case'
import type { DeleteUserUseCase } from '../../../application/use-cases/delete-user.use-case'
import type { GetUserByIdUseCase } from '../../../application/use-cases/get-user-by-id.use-case'
import type { ListUsersUseCase } from '../../../application/use-cases/list-users.use-case'
import type { UpdateUserUseCase } from '../../../application/use-cases/update-user.use-case'
import { presentUser } from '../presenters/user.presenter'
import {
  createUserBodySchema,
  updateUserBodySchema,
  userIdParamsSchema
} from '../schemas/users.schemas'

export class UsersController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly getUserByIdUseCase: GetUserByIdUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase
  ) {}

  async create(request: HttpRequest): Promise<HttpResponse> {
    const input = createUserBodySchema.parse(request.body)
    const user = await this.createUserUseCase.execute(input)

    return json(201, {
      data: presentUser(user)
    })
  }

  async list(): Promise<HttpResponse> {
    const users = await this.listUsersUseCase.execute()

    return json(200, {
      items: users.map(presentUser)
    })
  }

  async getById(request: HttpRequest): Promise<HttpResponse> {
    const { id } = userIdParamsSchema.parse(request.params)
    const user = await this.getUserByIdUseCase.execute(id)

    return json(200, {
      data: presentUser(user)
    })
  }

  async update(request: HttpRequest): Promise<HttpResponse> {
    const { id } = userIdParamsSchema.parse(request.params)
    const input = updateUserBodySchema.parse(request.body)
    const user = await this.updateUserUseCase.execute({
      id,
      ...input
    })

    return json(200, {
      data: presentUser(user)
    })
  }

  async delete(request: HttpRequest): Promise<HttpResponse> {
    const { id } = userIdParamsSchema.parse(request.params)
    await this.deleteUserUseCase.execute(id)

    return noContent()
  }
}
