import { createPgliteDb } from '@app/db'
import { beforeAll, describe, expect, it } from 'vitest'

import { createApp, type App } from '../src/app'
import { createAuth } from '../src/auth'

const email = 'test@example.com'
const password = 'password1234'

function jsonRequest(url: string, body: unknown) {
  return new Request(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
}

function sessionCookie(res: Response) {
  const setCookie = res.headers.get('set-cookie') ?? ''
  const match = setCookie.match(/better-auth\.session_token=[^;]+/)
  return match?.[0] ?? ''
}

describe('auth flow', () => {
  let app: App

  beforeAll(async () => {
    // In-memory PGlite with migrations applied - no external database needed.
    const db = await createPgliteDb()
    app = createApp({ auth: createAuth(db, { secret: 'test-secret' }), db })
  })

  it('signs up and returns a session cookie', async () => {
    const res = await app.handle(
      jsonRequest('http://localhost/api/auth/sign-up/email', { name: 'Test', email, password }),
    )
    expect(res.status).toBe(200)
    expect(sessionCookie(res)).not.toBe('')
  })

  it('rejects /me without a session', async () => {
    const res = await app.handle(new Request('http://localhost/me'))
    expect(res.status).toBe(401)
  })

  it('signs in and can fetch /me with the session cookie', async () => {
    const signIn = await app.handle(
      jsonRequest('http://localhost/api/auth/sign-in/email', { email, password }),
    )
    expect(signIn.status).toBe(200)
    const cookie = sessionCookie(signIn)
    expect(cookie).not.toBe('')

    const me = await app.handle(new Request('http://localhost/me', { headers: { cookie } }))
    expect(me.status).toBe(200)
    const body = (await me.json()) as { user: { email: string } }
    expect(body.user.email).toBe(email)
  })

  it('signs out and the session stops working', async () => {
    const signIn = await app.handle(
      jsonRequest('http://localhost/api/auth/sign-in/email', { email, password }),
    )
    const cookie = sessionCookie(signIn)

    const signOut = await app.handle(
      new Request('http://localhost/api/auth/sign-out', {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: '{}',
      }),
    )
    expect(signOut.status).toBe(200)

    const me = await app.handle(new Request('http://localhost/me', { headers: { cookie } }))
    expect(me.status).toBe(401)
  })
})

/*
 * The API and the signup form validate with the *same* `signUpBody` object, so
 * these assertions describe the form's behaviour too. apps/web/test asserts the
 * same two numbers from the other side; between them, a change to the schema
 * that only one side expected cannot pass.
 */
const PASSWORD_MIN = 8
const PASSWORD_MAX = 128

describe('signUpBody is enforced by the API', () => {
  let app: App

  beforeAll(async () => {
    const db = await createPgliteDb()
    app = createApp({ auth: createAuth(db, { secret: 'test-secret' }), db })
  })

  const signUp = (candidate: string, at: string) =>
    app.handle(
      jsonRequest('http://localhost/api/auth/sign-up/email', {
        name: 'Boundary',
        email: `boundary-${at}@example.com`,
        password: candidate,
      }),
    )

  it('rejects a password one character below the minimum', async () => {
    const res = await signUp('a'.repeat(PASSWORD_MIN - 1), 'min-1')
    expect(res.status).toBe(422)
  })

  it('accepts a password exactly at the minimum', async () => {
    const res = await signUp('a'.repeat(PASSWORD_MIN), 'min')
    expect(res.status).toBe(200)
  })

  it('accepts a password exactly at the maximum', async () => {
    const res = await signUp('a'.repeat(PASSWORD_MAX), 'max')
    expect(res.status).toBe(200)
  })

  it('rejects a password one character above the maximum', async () => {
    const res = await signUp('a'.repeat(PASSWORD_MAX + 1), 'max+1')
    expect(res.status).toBe(422)
  })

  it('rejects a malformed email with the schema’s own Japanese message', async () => {
    const res = await signUp('a'.repeat(PASSWORD_MIN), 'ok')
    expect(res.status).toBe(200)

    const bad = await app.handle(
      jsonRequest('http://localhost/api/auth/sign-up/email', {
        name: 'Boundary',
        email: 'not-an-email',
        password: 'password123',
      }),
    )
    expect(bad.status).toBe(422)
    expect(await bad.text()).toContain('メールアドレスの形式が正しくありません')
  })
})
