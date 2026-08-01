import { createDb } from '@app/db'

import { createApp } from './app'
import { createAuth } from './auth'

// Without DATABASE_URL this falls back to PGlite, persisted under .pglite/
// `||` rather than `??`: .env ships these keys with empty values, and an empty
// string must mean "unset" (an empty PGLITE_DATA_DIR makes PGlite in-memory).
const db = await createDb({
  DATABASE_URL: process.env.DATABASE_URL,
  PGLITE_DATA_DIR: process.env.PGLITE_DATA_DIR || '.pglite',
})
const auth = createAuth(db)

createApp({ auth, db }).listen(3000)

console.log('API listening on http://localhost:3000')
