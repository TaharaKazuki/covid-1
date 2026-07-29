import { createDb } from '@app/db'
import { createApp } from './app'
import { createAuth } from './auth'

// Without DATABASE_URL this falls back to PGlite, persisted under .pglite/
const db = await createDb({
  DATABASE_URL: process.env.DATABASE_URL,
  PGLITE_DATA_DIR: process.env.PGLITE_DATA_DIR ?? '.pglite',
})
const auth = createAuth(db)

createApp({ auth }).listen(3000)

console.log('API listening on http://localhost:3000')
