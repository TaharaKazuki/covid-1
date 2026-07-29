import { cors } from '@elysiajs/cors'
import { Elysia } from 'elysia'

export function createApp() {
  return new Elysia().use(cors()).get('/health', () => ({ status: 'ok' as const }))
}

export const app = createApp()

// Eden Treaty consumes this type on the web side for end-to-end type safety.
export type App = ReturnType<typeof createApp>
