import { createNeonDb } from '@app/db'

import { createApp, type App } from './app'
import { createAuth } from './auth'
import { ingestNews } from './news/ingest'

interface WorkerEnv {
  DATABASE_URL: string
  BETTER_AUTH_SECRET: string
  BETTER_AUTH_URL: string
  WEB_ORIGIN: string
}

/**
 * The app is cached across requests within an isolate, but keyed on the env it
 * was built from: a plain `let app` would keep serving an app wired to stale
 * secrets / origins after a `wrangler secret put`.
 */
let cached: { env: WorkerEnv; app: App } | undefined

function sameEnv(a: WorkerEnv, b: WorkerEnv) {
  return (
    a.DATABASE_URL === b.DATABASE_URL &&
    a.BETTER_AUTH_SECRET === b.BETTER_AUTH_SECRET &&
    a.BETTER_AUTH_URL === b.BETTER_AUTH_URL &&
    a.WEB_ORIGIN === b.WEB_ORIGIN
  )
}

function getApp(env: WorkerEnv): App {
  if (cached && sameEnv(cached.env, env)) return cached.app

  const db = createNeonDb(env.DATABASE_URL)
  const auth = createAuth(db, {
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    trustedOrigins: [env.WEB_ORIGIN],
  })
  const app = createApp({ auth, db, webOrigin: env.WEB_ORIGIN })

  cached = { env, app }
  return app
}

// Cloudflare Workers entrypoint. Elysia exposes a WinterCG-compatible fetch handler.
export default {
  fetch(request: Request, env: WorkerEnv) {
    return getApp(env).fetch(request)
  },

  // Cron trigger (wrangler.jsonc の triggers.crons)。毎朝のニュース取得。
  async scheduled(_event: unknown, env: WorkerEnv) {
    const result = await ingestNews(createNeonDb(env.DATABASE_URL))
    console.log(
      `news ingest: ${result.inserted} inserted / ${result.fetched} fetched from ${result.sources} sources`,
    )
  },
}
