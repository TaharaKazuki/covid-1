import { schema, type Db } from '@app/db'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'

export interface AuthOptions {
  secret?: string
  baseURL?: string
  trustedOrigins?: string[]
}

export function createAuth(db: Db, options: AuthOptions = {}) {
  return betterAuth({
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    // Left at Better Auth's own 8 / 128. `signUpBody` in @app/contracts states
    // the same limits and runs first, so this is only the backstop for any
    // endpoint reached through the catch-all rather than a declared route.
    emailAndPassword: {
      enabled: true,
    },
    secret: options.secret ?? process.env.BETTER_AUTH_SECRET ?? 'dev-only-secret-change-me',
    baseURL: options.baseURL ?? process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',
    trustedOrigins: options.trustedOrigins ?? [process.env.WEB_ORIGIN ?? 'http://localhost:5173'],
  })
}

export type Auth = ReturnType<typeof createAuth>
