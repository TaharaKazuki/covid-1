import { createPgliteDb, type Db } from '@app/db'
import { beforeAll, describe, expect, it } from 'vitest'

import { createApp, type App } from '../src/app'
import type { Auth } from '../src/auth'
import { ingestNews, parseFeed } from '../src/news/ingest'

const stubAuth = {
  handler: () => new Response(null, { status: 404 }),
  api: { getSession: async () => null },
} as unknown as Auth

const FEED_XML = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>テストニュース</title>
    <item>
      <title>記事その1</title>
      <link>https://news.example.com/articles/1</link>
      <description>1本目の概要</description>
      <pubDate>Wed, 30 Jul 2026 21:00:00 +0900</pubDate>
    </item>
    <item>
      <title>記事その2</title>
      <link>https://news.example.com/articles/2</link>
      <description>2本目の概要</description>
      <pubDate>Thu, 31 Jul 2026 07:30:00 +0900</pubDate>
    </item>
  </channel>
</rss>`

const fakeFetch = (async () => new Response(FEED_XML, { status: 200 })) as unknown as typeof fetch

describe('parseFeed', () => {
  it('extracts items from RSS 2.0', () => {
    const items = parseFeed(FEED_XML)
    expect(items).toHaveLength(2)
    expect(items[0]).toMatchObject({
      title: '記事その1',
      url: 'https://news.example.com/articles/1',
      description: '1本目の概要',
    })
    expect(items[0]?.publishedAt).toBeInstanceOf(Date)
  })

  it('returns an empty list for a feed without items', () => {
    expect(parseFeed('<rss version="2.0"><channel></channel></rss>')).toEqual([])
  })
})

describe('news ingestion and endpoints', () => {
  let db: Db
  let app: App

  beforeAll(async () => {
    db = await createPgliteDb()
    app = createApp({ auth: stubAuth, db })
  })

  it('ingests articles and deduplicates on re-run', async () => {
    const first = await ingestNews(db, { fetchFn: fakeFetch })
    expect(first.inserted).toBe(2)

    // Cronの再実行や同じ記事の再配信で行が増えてはいけない
    const second = await ingestNews(db, { fetchFn: fakeFetch })
    expect(second.inserted).toBe(0)
  })

  it('lists articles newest first', async () => {
    const res = await app.handle(new Request('http://localhost/articles'))
    expect(res.status).toBe(200)

    const body = (await res.json()) as {
      articles: { title: string; publishedAt: string | null; sourceName: string }[]
    }
    expect(body.articles).toHaveLength(2)
    expect(body.articles[0]?.title).toBe('記事その2')
    expect(body.articles[0]?.sourceName).toBe('NHKニュース 主要')
    expect(body.articles[0]?.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })

  it('returns a single article', async () => {
    const list = await app.handle(new Request('http://localhost/articles'))
    const { articles } = (await list.json()) as { articles: { id: number }[] }
    const id = articles[0]?.id

    const res = await app.handle(new Request(`http://localhost/articles/${id}`))
    expect(res.status).toBe(200)
    const body = (await res.json()) as { article: { id: number; title: string } }
    expect(body.article.id).toBe(id)
  })

  it('404s for a missing article', async () => {
    const res = await app.handle(new Request('http://localhost/articles/99999'))
    expect(res.status).toBe(404)
    expect(await res.json()).toEqual({ error: 'NotFound' })
  })
})
