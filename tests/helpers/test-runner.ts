export type TestCase = {
  name: string
  run: () => Promise<void>
}

export const runSuite = async (
  suiteName: string,
  tests: TestCase[]
): Promise<{ total: number; failures: number }> => {
  console.log(`\n[${suiteName}]`)

  let failures = 0

  for (const test of tests) {
    try {
      await test.run()
      console.log(`  PASS ${test.name}`)
    } catch (error) {
      failures += 1
      console.error(`  FAIL ${test.name}`)
      console.error(error)
    }
  }

  return {
    total: tests.length,
    failures
  }
}
