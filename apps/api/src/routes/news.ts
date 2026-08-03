import { articleResponse, articlesResponse } from '@app/contracts/news'
import { schema, type Db } from '@app/db'
import { desc, eq } from 'drizzle-orm'
import { Elysia, t } from 'elysia'
import * as v from 'valibot'

const LIST_LIMIT = 50

// errors.ts の ErrorResponse(TypeBox)と同形。このルートは200側がvalibotなので、
// per-statusのresponseはバリデータを揃えないとElysiaの型推論が破綻する。
const notFoundResponse = v.object({ error: v.literal('NotFound') })

/** DB行(Date)を契約の形(ISO文字列)に写す。契約が許すものしか外に出ない。 */
function toArticleResponse(row: {
  id: number
  title: string
  url: string
  description: string | null
  publishedAt: Date | null
  sourceName: string
}) {
  return { ...row, publishedAt: row.publishedAt?.toISOString() ?? null }
}

const articleColumns = {
  id: schema.articles.id,
  title: schema.articles.title,
  url: schema.articles.url,
  description: schema.articles.description,
  publishedAt: schema.articles.publishedAt,
  sourceName: schema.sources.name,
}

export function newsRoutes(db: Db) {
  return new Elysia({ name: 'news-routes' })
    .get(
      '/articles',
      async () => {
        const rows = await db
          .select(articleColumns)
          .from(schema.articles)
          .innerJoin(schema.sources, eq(schema.articles.sourceId, schema.sources.id))
          .orderBy(desc(schema.articles.publishedAt), desc(schema.articles.id))
          .limit(LIST_LIMIT)

        return { articles: rows.map(toArticleResponse) }
      },
      {
        response: { 200: articlesResponse },
        detail: { summary: 'ニュース一覧(新着順)' },
      },
    )
    .get(
      '/articles/:id',
      async ({ params, status }) => {
        const rows = await db
          .select(articleColumns)
          .from(schema.articles)
          .innerJoin(schema.sources, eq(schema.articles.sourceId, schema.sources.id))
          .where(eq(schema.articles.id, params.id))
          .limit(1)

        const row = rows[0]
        if (!row) return status(404, { error: 'NotFound' as const })

        return { article: toArticleResponse(row) }
      },
      {
        params: t.Object({ id: t.Numeric() }),
        response: {
          200: v.object({ article: articleResponse }),
          404: notFoundResponse,
        },
        detail: { summary: '記事詳細' },
      },
    )
}
