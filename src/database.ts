import knex, { Knex } from 'knex'
import { env } from './env/index.js'

export const config: Knex.Config = {
  client: env.DATABASE_CLIENTE,
  connection:
    env.DATABASE_CLIENTE === 'sqlite' ? {
      filename: env.DATABASE_URL,
    } : env.DATABASE_URL,
  migrations: {
    directory: './db/migrations',
    extension: 'ts'
  },
  useNullAsDefault: true
}

export const database = knex(config)