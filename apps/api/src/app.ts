import type { Db } from '@app/db'
import { cors } from '@elysiajs/cors'
import { openapi } from '@elysiajs/openapi'
import { toJsonSchema } from '@valibot/to-json-schema'
import { Elysia, t } from 'elysia'

import type { Auth } from './auth'
import { ErrorResponse, errors } from './errors'
import { authRoutes } from './routes/auth'
import { newsRoutes } from './routes/news'

export interface AppDeps {
  auth: Auth
  db: Db
  webOrigin?: string
}

const UserResponse = t.Object({
  id: t.String(),
  name: t.String(),
  email: t.String(),
  emailVerified: t.Boolean(),
  image: t.Union([t.String(), t.Null()]),
})

export function createApp({ auth, db, webOrigin }: AppDeps) {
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
          // Scalar is the plugin's default; `null` drops the UI and leaves only
          // /openapi/json.
          provider: 'swagger-ui',
          // Routes validated with a valibot schema are invisible here without
          // it: the plugin knows how to read TypeBox, and needs a converter for
          // anything else.
          mapJsonSchema: { valibot: toJsonSchema },
          documentation: {
            info: {
              title: 'News Summary API',
              version: '0.1.0',
              description:
                '/api/auth/* のうち、フォームから叩く新規登録とログインだけがここに現れる。残りは Better Auth へのcatch-allで、リクエストボディを記述できないため。',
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
      .use(authRoutes(auth))
      .use(newsRoutes(db))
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
