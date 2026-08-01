import { signInBody, signUpBody } from '@app/contracts'
import { Elysia } from 'elysia'

import type { Auth } from '../auth'

/**
 * Elysia has already consumed the request stream to parse and validate the
 * body, so it cannot be replayed — Better Auth gets a fresh Request carrying
 * the parsed value.
 *
 * content-length describes the original bytes and would be wrong after
 * re-serialising, so it is dropped and left to be recomputed.
 */
function forward(auth: Auth, request: Request, body: unknown) {
  const headers = new Headers(request.headers)
  headers.delete('content-length')

  return auth.handler(
    new Request(request.url, { method: request.method, headers, body: JSON.stringify(body) }),
  )
}

/**
 * Everything Better Auth serves, under its own basePath.
 *
 * The two endpoints the forms post to are declared explicitly so the *same*
 * schema the form validates with also guards the API — see `@app/contracts`.
 * That is also what puts them in the OpenAPI document; the catch-all below
 * cannot describe a body, which is why the rest of Better Auth's ~30 endpoints
 * do not appear there.
 *
 * The catch-all covers the endpoints we do not call from a form of our own
 * (sign-out, session refresh, verification, the OAuth callbacks). They are
 * forwarded untouched, prefix included: Better Auth routes on the full path
 * and 404s if /api/auth is stripped.
 */
export function authRoutes(auth: Auth) {
  return new Elysia({ name: 'auth-routes' })
    .post('/api/auth/sign-up/email', ({ request, body }) => forward(auth, request, body), {
      body: signUpBody,
      detail: { summary: '新規登録' },
    })
    .post('/api/auth/sign-in/email', ({ request, body }) => forward(auth, request, body), {
      body: signInBody,
      detail: { summary: 'ログイン' },
    })
    .all('/api/auth/*', ({ request }) => auth.handler(request))
}
