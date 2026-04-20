import { usersHttpHandlerTests } from './http/users-http-handler.spec'
import { kyselyUsersRepositoryTests } from './integration/kysely-users.repository.spec'
import { runSuite } from './helpers/test-runner'
import { createUserUseCaseTests } from './unit/create-user.use-case.spec'

const mode = process.argv[2] ?? 'all'

const suites = [
  {
    key: 'unit',
    name: 'Unit Tests',
    tests: createUserUseCaseTests
  },
  {
    key: 'integration',
    name: 'Integration Tests',
    tests: kyselyUsersRepositoryTests
  },
  {
    key: 'http',
    name: 'HTTP Tests',
    tests: usersHttpHandlerTests
  }
].filter((suite) => mode === 'all' || suite.key === mode)

const main = async (): Promise<void> => {
  let total = 0
  let failures = 0

  for (const suite of suites) {
    const result = await runSuite(suite.name, suite.tests)
    total += result.total
    failures += result.failures
  }

  console.log(`\nTotal: ${total} | Failures: ${failures}`)

  if (failures > 0) {
    process.exitCode = 1
  }
}

void main()
