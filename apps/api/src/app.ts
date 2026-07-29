import { cors } from '@elysiajs/cors'
import { Elysia } from 'elysia'
import type { Auth } from './auth'

export interface AppDeps {
  auth: Auth
  webOrigin?: string
}

export function createApp({ auth, webOrigin }: AppDeps) {
  return (
    new Elysia()
      .use(
        cors({
          origin: webOrigin ?? process.env.WEB_ORIGIN ?? 'http://localhost:5173',
          credentials: true,
        }),
      )
      .get('/health', () => ({ status: 'ok' as const }))
      // Better Auth handles everything under its basePath (/api/auth) itself,
      // so forward the original Request without stripping the prefix.
      .all('/api/auth/*', ({ request }) => auth.handler(request))
      .get('/me', async ({ request, set }) => {
        const session = await auth.api.getSession({ headers: request.headers })
        if (!session) {
          set.status = 401
          return { error: 'Unauthorized' as const }
        }
        return { user: session.user }
      })
  )
}

// Eden Treaty consumes this type on the web side for end-to-end type safety.
export type App = ReturnType<typeof createApp>
