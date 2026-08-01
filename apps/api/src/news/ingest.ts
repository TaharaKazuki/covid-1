import { schema, type Db } from '@app/db'
import { eq } from 'drizzle-orm'
import { XMLParser } from 'fast-xml-parser'

/**
 * 一般ニュースの初期ソース。追加は sources テーブルに行を足すだけでよい。
 * スクレイピングではなくRSSに限定する(安定・構造化済み・規約的に安全)。
 */
export const DEFAULT_SOURCES = [
  { name: 'NHKニュース 主要', feedUrl: 'https://www.nhk.or.jp/rss/news/cat0.xml' },
] as const

export interface FeedItem {
  title: string
  url: string
  description: string | null
  publishedAt: Date | null
}

/**
 * RSS 2.0 のフィードを items に落とす。単一 item のフィードでは
 * fast-xml-parser が配列でなくオブジェクトを返すので正規化する。
 */
export function parseFeed(xml: string): FeedItem[] {
  const parser = new XMLParser({ ignoreAttributes: true })
  const parsed = parser.parse(xml) as {
    rss?: { channel?: { item?: unknown } }
  }

  const rawItems = parsed.rss?.channel?.item
  if (!rawItems) return []
  const items = Array.isArray(rawItems) ? rawItems : [rawItems]

  const feedItems: FeedItem[] = []
  for (const item of items as Record<string, unknown>[]) {
    const title = typeof item.title === 'string' ? item.title.trim() : ''
    const url = typeof item.link === 'string' ? item.link.trim() : ''
    if (!title || !url) continue

    const description = typeof item.description === 'string' ? item.description.trim() : null
    const pubDate = typeof item.pubDate === 'string' ? new Date(item.pubDate) : null

    feedItems.push({
      title,
      url,
      description,
      publishedAt: pubDate && !Number.isNaN(pubDate.getTime()) ? pubDate : null,
    })
  }
  return feedItems
}

export interface IngestResult {
  sources: number
  fetched: number
  inserted: number
}

/**
 * 有効な全ソースからフィードを取得して articles に保存する。
 * URLのunique indexに対する onConflictDoNothing で重複を排除するので、
 * 何度実行しても同じ記事は1行のままになる(Cronの再実行・重複配信に安全)。
 */
export async function ingestNews(
  db: Db,
  options: { fetchFn?: typeof fetch } = {},
): Promise<IngestResult> {
  const fetchFn = options.fetchFn ?? fetch

  await db
    .insert(schema.sources)
    .values([...DEFAULT_SOURCES])
    .onConflictDoNothing()

  const sources = await db.select().from(schema.sources).where(eq(schema.sources.enabled, true))

  let fetched = 0
  let inserted = 0
  for (const source of sources) {
    const res = await fetchFn(source.feedUrl)
    if (!res.ok) continue

    const items = parseFeed(await res.text())
    fetched += items.length
    if (items.length === 0) continue

    // 引数付きの .returning(fields) はDb(Neon | PGlite)のユニオン型で解決できない
    const rows = await db
      .insert(schema.articles)
      .values(items.map((item) => ({ ...item, sourceId: source.id })))
      .onConflictDoNothing()
      .returning()
    inserted += rows.length
  }

  return { sources: sources.length, fetched, inserted }
}
