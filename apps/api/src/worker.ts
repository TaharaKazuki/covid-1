import { createNeonDb } from '@app/db'
import { createApp, type App } from './app'
import { createAuth } from './auth'

interface WorkerEnv {
  DATABASE_URL: string
  BETTER_AUTH_SECRET: string
  BETTER_AUTH_URL: string
  WEB_ORIGIN: string
}

let app: App | undefined

// Cloudflare Workers entrypoint. Elysia exposes a WinterCG-compatible fetch handler.
export default {
  fetch(request: Request, env: WorkerEnv) {
    if (!app) {
      const db = createNeonDb(env.DATABASE_URL)
      const auth = createAuth(db, {
        secret: env.BETTER_AUTH_SECRET,
        baseURL: env.BETTER_AUTH_URL,
        trustedOrigins: [env.WEB_ORIGIN],
      })
      app = createApp({ auth, webOrigin: env.WEB_ORIGIN })
    }
    return app.fetch(request)
  },
}
