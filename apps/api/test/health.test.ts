import { describe, expect, it } from 'vitest'

import { createApp } from '../src/app'
import type { Auth } from '../src/auth'

// /health does not touch auth or the database - a stub keeps this test instant.
const stubAuth = {
  handler: () => new Response(null, { status: 404 }),
  api: { getSession: async () => null },
} as unknown as Auth

describe('GET /health', () => {
  it('returns ok', async () => {
    const app = createApp({ auth: stubAuth })
    const res = await app.handle(new Request('http://localhost/health'))

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ status: 'ok' })
  })
})
