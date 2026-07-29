import { app } from './app'

// Cloudflare Workers entrypoint. Elysia exposes a WinterCG-compatible fetch handler.
export default {
  fetch: (request: Request) => app.fetch(request),
}
