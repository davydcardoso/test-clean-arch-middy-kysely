import { config as loadDotEnv } from 'dotenv'

loadDotEnv()

export type AppConfig = {
  nodeEnv: string
  awsRegion: string
  database: {
    host: string
    port: number
    name: string
    user: string
    password: string
    ssl: boolean
  }
}

const getEnv = (name: string, fallback?: string): string => {
  const value = process.env[name] ?? fallback

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`)
  }

  return value
}

export const loadConfig = (): AppConfig => ({
  nodeEnv: getEnv('NODE_ENV', 'development'),
  awsRegion: getEnv('AWS_REGION', 'us-east-1'),
  database: {
    host: getEnv('DB_HOST'),
    port: Number(getEnv('DB_PORT', '5432')),
    name: getEnv('DB_NAME'),
    user: getEnv('DB_USER'),
    password: getEnv('DB_PASSWORD'),
    ssl: getEnv('DB_SSL', 'false') === 'true'
  }
})
