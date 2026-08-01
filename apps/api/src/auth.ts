import { PASSWORD_RULES } from '@app/contracts'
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
    // Passed explicitly rather than left to Better Auth's defaults (8 / 128),
    // so the server rule and the signup form read the same numbers.
    emailAndPassword: {
      enabled: true,
      minPasswordLength: PASSWORD_RULES.minLength,
      maxPasswordLength: PASSWORD_RULES.maxLength,
    },
    secret: options.secret ?? process.env.BETTER_AUTH_SECRET ?? 'dev-only-secret-change-me',
    baseURL: options.baseURL ?? process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',
    trustedOrigins: options.trustedOrigins ?? [process.env.WEB_ORIGIN ?? 'http://localhost:5173'],
  })
}

export type Auth = ReturnType<typeof createAuth>
