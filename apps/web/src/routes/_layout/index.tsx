import { createFileRoute, Link } from '@tanstack/react-router'

import { Equalizer } from '../../components/ui/Equalizer'
import { api } from '../../lib/api'
import { formatJst } from '../../lib/date'
import { EYEBROW, HEADLINE, LEAD, PAGE } from '../../styles/page'

export const Route = createFileRoute('/_layout/')({
  // SSR-fetched so the first HTML already carries the digest. The home page
  // must survive the API being down, hence the fallback to an empty list.
  loader: async () => {
    try {
      const { data, error } = await api.articles.get()
      if (error || !data) return { articles: [] }
      return data
    } catch {
      return { articles: [] }
    }
  },
  component: Home,
})

function Home() {
  const { user } = Route.useRouteContext()
  const { articles } = Route.useLoaderData()

  return (
    <main className={PAGE}>
      <div className="grid gap-14 lg:grid-cols-[minmax(0,460px)_1fr] lg:gap-20">
        <div>
          <h1 className={HEADLINE}>
            毎朝のニュースを、
            <br />
            あなたの口調で、
            <br />
            耳から。
          </h1>
          <p className={LEAD}>
            RSSを登録するだけで、AIが記事を要約し音声にします。通勤の10分で、今日の全体像を。
          </p>

          {user ? null : (
            <Link
              to="/signup"
              className="mt-8 inline-flex rounded-pill bg-accent px-8 py-4 font-bold text-on-accent hover:opacity-90"
            >
              はじめる
            </Link>
          )}

          <Equalizer variant="inline" className="mt-12 h-15 opacity-55" />
        </div>

        <section
          aria-labelledby="digest-heading"
          className="self-start rounded-2xl border border-hairline bg-surface-sunken p-8 md:p-10"
        >
          <p className={EYEBROW}>今朝の朝刊</p>

          {articles.length === 0 ? (
            <>
              <h2 id="digest-heading" className="mt-3 font-display text-2xl font-bold">
                まだ記事がありません
              </h2>
              <p className={LEAD}>
                ニュースの取得が動き出すと、毎朝ここに最新の記事が並びます(bun run ingest
                で手動取得もできます)。
              </p>
            </>
          ) : (
            <>
              <h2 id="digest-heading" className="mt-3 font-display text-2xl font-bold">
                最新のニュース
              </h2>
              <ul className="mt-6 divide-y divide-hairline">
                {articles.map((article) => (
                  <li key={article.id}>
                    <Link
                      to="/news/$articleId"
                      params={{ articleId: String(article.id) }}
                      className="block py-4 hover:opacity-70"
                    >
                      <p className="text-[12px] text-ink-subtle">
                        {article.sourceName}
                        {article.publishedAt ? ` ・ ${formatJst(article.publishedAt)}` : null}
                      </p>
                      <p className="mt-1 leading-relaxed font-medium">{article.title}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </main>
  )
}
