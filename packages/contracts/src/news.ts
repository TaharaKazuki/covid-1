import { schema } from '@app/db'
import { createSelectSchema } from 'drizzle-valibot'
import * as v from 'valibot'

/**
 * News response contracts, derived from the Drizzle schema so a column change
 * propagates to the API / Eden / OpenAPI without restating anything.
 *
 * Unlike the root entry, this module reaches drizzle-orm through `@app/db` and
 * must therefore stay SERVER-ONLY: import it as `@app/contracts/news` from the
 * API, never from browser code (the web side gets these shapes as types via
 * Eden). The root `@app/contracts` entry keeps its valibot-only guarantee.
 *
 * The pick() is deliberate: it is the allow-list of what the API exposes.
 * Internal columns (sourceId, fetchedAt) stay off the wire unless added here.
 */
const articleRow = createSelectSchema(schema.articles)

export const articleResponse = v.object({
  // drizzle-valibot omits generated identity columns from the derived schema,
  // so the primary key is the one field restated by hand.
  id: v.number(),
  ...v.pick(articleRow, ['title', 'url', 'description']).entries,
  // Timestamps cross the wire as ISO strings, not Date objects.
  publishedAt: v.nullable(v.string()),
  sourceName: v.string(),
})

export const articlesResponse = v.object({
  articles: v.array(articleResponse),
})

export type ArticleResponse = v.InferOutput<typeof articleResponse>
