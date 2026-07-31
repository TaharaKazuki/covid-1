/**
 * Creates the root .env from .env.example on first install.
 *
 * BETTER_AUTH_SECRET is filled with a freshly generated value so Better Auth
 * does not fall back to its low-entropy dev default (which logs two warnings
 * on every API start). Everything else is left as-is: Neon / Cloudflare /
 * Gemini credentials stay empty, and the app runs on PGlite + the fake LLM
 * provider without them.
 *
 * Idempotent — if .env already exists, it is never touched.
 */
const root = new URL('..', import.meta.url)
const envPath = new URL('.env', root)
const examplePath = new URL('.env.example', root)

const envFile = Bun.file(envPath)

if (await envFile.exists()) {
  console.log('[setup-env] .env already exists — leaving it untouched')
  process.exit(0)
}

const example = Bun.file(examplePath)
if (!(await example.exists())) {
  console.error('[setup-env] .env.example not found — skipping')
  process.exit(0)
}

// 32 random bytes -> 44-char base64. Better Auth wants >= 32 characters.
const secret = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64')

const contents = (await example.text()).replace(
  /^BETTER_AUTH_SECRET=.*$/m,
  `BETTER_AUTH_SECRET=${secret}`,
)

await Bun.write(envPath, contents)
console.log('[setup-env] created .env from .env.example with a generated BETTER_AUTH_SECRET')
