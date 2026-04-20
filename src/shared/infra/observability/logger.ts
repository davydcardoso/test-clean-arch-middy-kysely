export interface Logger {
  info(message: string, metadata?: Record<string, unknown>): void
  error(message: string, metadata?: Record<string, unknown>): void
  child(bindings: Record<string, unknown>): Logger
}

type LogLevel = 'INFO' | 'ERROR'

export class ConsoleLogger implements Logger {
  constructor(private readonly bindings: Record<string, unknown> = {}) {}

  info(message: string, metadata?: Record<string, unknown>): void {
    this.write('INFO', message, metadata)
  }

  error(message: string, metadata?: Record<string, unknown>): void {
    this.write('ERROR', message, metadata)
  }

  child(bindings: Record<string, unknown>): Logger {
    return new ConsoleLogger({
      ...this.bindings,
      ...bindings
    })
  }

  private write(
    level: LogLevel,
    message: string,
    metadata?: Record<string, unknown>
  ): void {
    const payload = {
      level,
      message,
      timestamp: new Date().toISOString(),
      ...this.bindings,
      ...(metadata ?? {})
    }

    const line = JSON.stringify(payload)

    if (level === 'ERROR') {
      console.error(line)
      return
    }

    console.log(line)
  }
}
