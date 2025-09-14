export const env = process.env.NODE_ENV!
export const port = Number(process.env.PORT) || 3000
export const LOG_LEVEL = process.env.LOG_LEVEL || 'info'

export const postgresConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  port: Number(process.env.DB_PORT) || 5433,
  database: process.env.NODE_ENV === 'test' ? 'backend_test' : (process.env.DB_DATABASE || 'backend'),
}

export const redisConfig = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  db: Number(process.env.REDIS_DB) || 0,
  maxRetriesPerRequest: 3,
}

export const knexConfig = {
  client: 'pg',
  connection: { ...postgresConfig },
  pool: { min: 2, max: 10 },
  migrations: {
    directory: './src/database/migrations',
  },
  seeds: {
    directory: './src/database/seeds',
  }
}
