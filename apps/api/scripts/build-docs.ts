/**
 * Renders the OpenAPI document to a static site for GitHub Pages.
 *
 * The document comes from the app itself rather than a hand-kept copy, so it
 * cannot drift: `createApp` derives it from the very schemas the routes
 * validate with. Nothing is served — the app is asked for /openapi/json
 * in-process and the response is written to disk.
 *
 * PGlite backs it only because `createAuth` needs a database handle to
 * construct; no query is issued while generating the document.
 */
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import { createPgliteDb } from '@app/db'

import { createApp } from '../src/app'
import { createAuth } from '../src/auth'

const OUT_DIR = join(import.meta.dir, '..', '..', '..', 'docs-dist')

/**
 * Scalar, matching what `/openapi` serves locally. Pinned rather than tracking
 * @latest so a CDN release cannot change the published page without a commit.
 */
const SCALAR =
  'https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.25.122/dist/browser/standalone.js'

const page = (title: string) => `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
  </head>
  <body>
    <script id="api-reference" data-url="./openapi.json"></script>
    <script src="${SCALAR}"></script>
  </body>
</html>
`

const db = await createPgliteDb()
const app = createApp({
  auth: createAuth(db, { secret: 'docs-generation-only-never-serves-traffic' }),
})

const res = await app.handle(new Request('http://localhost/openapi/json'))
if (!res.ok) throw new Error(`/openapi/json returned ${res.status}`)

const doc = (await res.json()) as { info?: { title?: string }; paths?: Record<string, unknown> }
const paths = Object.keys(doc.paths ?? {})

// A silently empty document would publish a blank page that looks like a
// working one, so fail the build instead.
if (paths.length === 0) throw new Error('the document has no paths; refusing to publish it')

await rm(OUT_DIR, { recursive: true, force: true })
await mkdir(OUT_DIR, { recursive: true })
await writeFile(join(OUT_DIR, 'openapi.json'), `${JSON.stringify(doc, null, 2)}\n`)
await writeFile(join(OUT_DIR, 'index.html'), page(doc.info?.title ?? 'API'))

console.log(`[docs] ${paths.length} paths -> docs-dist/`)
for (const p of paths) console.log(`  ${p}`)

// PGlite keeps the process alive otherwise.
process.exit(0)
