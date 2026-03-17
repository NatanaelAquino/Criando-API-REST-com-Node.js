import knex, { Knex } from 'knex'
import { env } from './env/index.js'

export const config: Knex.Config = {
  client: 'sqlite',
  connection: {
    filename: env.DATABASE_URL,
  },
  migrations: { directory: './db/migrations' },
  useNullAsDefault: true
}

export const database = knex(config)