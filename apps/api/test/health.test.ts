import type { Db } from '@app/db'
import { describe, expect, it } from 'vitest'

import { createApp } from '../src/app'
import type { Auth } from '../src/auth'

// /health does not touch auth or the database - stubs keep this test instant.
const stubAuth = {
  handler: () => new Response(null, { status: 404 }),
  api: { getSession: async () => null },
} as unknown as Auth
const stubDb = {} as Db

describe('GET /health', () => {
  it('returns ok', async () => {
    const app = createApp({ auth: stubAuth, db: stubDb })
    const res = await app.handle(new Request('http://localhost/health'))

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok' })
  })
})
