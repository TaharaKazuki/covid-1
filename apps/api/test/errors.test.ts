import { createPgliteDb } from '@app/db'
import { Elysia, t } from 'elysia'
import { beforeAll, describe, expect, it } from 'vitest'

import { createApp, type App } from '../src/app'
import { createAuth } from '../src/auth'
import { errors } from '../src/errors'

describe('unified error responses', () => {
  let app: App

  beforeAll(async () => {
    const db = await createPgliteDb()
    app = createApp({ auth: createAuth(db, { secret: 'test-secret' }), db })
  })

  it('returns the unified shape for an unknown route', async () => {
    const res = await app.handle(new Request('http://localhost/nope'))

    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ error: 'NotFound' })
  })

  it('returns the unified shape for a missing session', async () => {
    const res = await app.handle(new Request('http://localhost/me'))

    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ error: 'Unauthorized' })
  })

  // The app has no request bodies of its own yet (Better Auth owns /api/auth/*),
  // so the validation branch is exercised against a schema'd route that uses the
  // same plugin. This is what Phase 3's endpoints will inherit.
  describe('validation', () => {
    const validated = new Elysia()
      .use(errors)
      .post('/echo', ({ body }) => body, { body: t.Object({ count: t.Number() }) })

    it('rejects a body that does not match the schema', async () => {
      const res = await validated.handle(
        new Request('http://localhost/echo', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ count: 'not-a-number' }),
        }),
      )

      expect(res.status).toBe(422)
      const body = (await res.json()) as { error: string; message?: string }
      expect(body.error).toBe('ValidationError')
      expect(body.message).toBeTruthy()
    })

    it('accepts a body that matches the schema', async () => {
      const res = await validated.handle(
        new Request('http://localhost/echo', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ count: 1 }),
        }),
      )

      expect(res.status).toBe(200)
      expect(await res.json()).toEqual({ count: 1 })
    })
  })
})

describe('openapi document', () => {
  let app: App

  beforeAll(async () => {
    const db = await createPgliteDb()
    app = createApp({ auth: createAuth(db, { secret: 'test-secret' }), db })
  })

  it('serves a document describing the app routes', async () => {
    const res = await app.handle(new Request('http://localhost/openapi/json'))

    expect(res.status).toBe(200)
    const doc = (await res.json()) as {
      info: { title: string }
      paths: Record<string, unknown>
    }
    expect(doc.info.title).toBe('News Summary API')
    expect(Object.keys(doc.paths)).toContain('/health')
    expect(Object.keys(doc.paths)).toContain('/me')
  })
})
