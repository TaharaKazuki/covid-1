import { neon } from '@neondatabase/serverless'
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http'

import * as schema from './schema'

export function createNeonDb(databaseUrl: string) {
  return drizzleNeon(neon(databaseUrl), { schema })
}

/**
 * PGlite (WASM Postgres) fallback for local dev / tests / CI without a real database.
 * Migrations under ./migrations are applied automatically.
 * Dynamic imports keep PGlite out of the Cloudflare Workers bundle.
 */
export async function createPgliteDb(dataDir?: string) {
  const { PGlite } = await import('@electric-sql/pglite')
  const { drizzle: drizzlePglite } = await import('drizzle-orm/pglite')
  const { migrate } = await import('drizzle-orm/pglite/migrator')

  const client = new PGlite(dataDir)
  const db = drizzlePglite(client, { schema })
  const migrationsFolder = new URL('../migrations', import.meta.url).pathname
  await migrate(db, { migrationsFolder })
  return db
}

/**
 * DATABASE_URL set -> Neon. Otherwise -> PGlite (in-memory, or PGLITE_DATA_DIR for persistence).
 */
export async function createDb(env: { DATABASE_URL?: string; PGLITE_DATA_DIR?: string }) {
  if (env.DATABASE_URL) return createNeonDb(env.DATABASE_URL)
  // Empty string (a blank key in .env) means "unset", not "in-memory".
  return createPgliteDb(env.PGLITE_DATA_DIR || undefined)
}

export type Db = Awaited<ReturnType<typeof createDb>>
export * as schema from './schema'
