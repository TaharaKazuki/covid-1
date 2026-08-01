import { cors } from '@elysiajs/cors'
import { openapi } from '@elysiajs/openapi'
import { Elysia, t } from 'elysia'

import type { Auth } from './auth'
import { ErrorResponse, errors } from './errors'

export interface AppDeps {
  auth: Auth
  webOrigin?: string
}

const UserResponse = t.Object({
  id: t.String(),
  name: t.String(),
  email: t.String(),
  emailVerified: t.Boolean(),
  image: t.Union([t.String(), t.Null()]),
})

export function createApp({ auth, webOrigin }: AppDeps) {
  return (
    new Elysia()
      .use(
        cors({
          origin: webOrigin ?? process.env.WEB_ORIGIN ?? 'http://localhost:5173',
          credentials: true,
        }),
      )
      .use(
        openapi({
          path: '/openapi',
          documentation: {
            info: {
              title: 'News Summary API',
              version: '0.1.0',
              description:
                '認証は Better Auth が /api/auth/* を自前で処理するため、この文書には現れない。',
            },
          },
        }),
      )
      .use(errors)
      // Reusable session guard. `{ requireSession: true }` on a route resolves
      // `user` / `session` into the handler context, or short-circuits with 401.
      .macro({
        requireSession: (enabled: boolean) => ({
          resolve: async ({ request, status }) => {
            if (!enabled) return {}

            const result = await auth.api.getSession({ headers: request.headers })
            if (!result) return status(401, { error: 'Unauthorized' as const })

            return { user: result.user, session: result.session }
          },
        }),
      })
      .get('/health', () => ({ status: 'ok' as const }), {
        response: t.Object({ status: t.Literal('ok') }),
        detail: { summary: 'ヘルスチェック' },
      })
      // Better Auth handles everything under its basePath (/api/auth) itself,
      // so forward the original Request without stripping the prefix.
      .all('/api/auth/*', ({ request }) => auth.handler(request))
      .get('/me', ({ user }) => ({ user }), {
        requireSession: true,
        response: {
          200: t.Object({ user: UserResponse }),
          401: ErrorResponse,
        },
        detail: { summary: 'ログイン中のユーザー' },
      })
  )
}

// Eden Treaty consumes this type on the web side for end-to-end type safety.
export type App = ReturnType<typeof createApp>
