import { createFileRoute, Link, notFound } from '@tanstack/react-router'

import { api } from '../../../lib/api'
import { formatJst } from '../../../lib/date'
import { EYEBROW, HEADLINE, LEAD, PAGE } from '../../../styles/page'

export const Route = createFileRoute('/_layout/news/$articleId')({
  loader: async ({ params }) => {
    const id = Number(params.articleId)
    if (!Number.isInteger(id) || id <= 0) throw notFound()

    const { data, error } = await api.articles({ id }).get()
    if (error || !data) throw notFound()
    return data.article
  },
  // SSRのheadに出るメタタグ。SEO/OGP対応の本体はここ。
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const description = loaderData.description ?? `${loaderData.sourceName}のニュース記事`
    return {
      meta: [
        { title: `${loaderData.title} | News Summary` },
        { name: 'description', content: description },
        { property: 'og:type', content: 'article' },
        { property: 'og:title', content: loaderData.title },
        { property: 'og:description', content: description },
      ],
    }
  },
  component: ArticlePage,
})

function ArticlePage() {
  const article = Route.useLoaderData()

  return (
    <main className={PAGE}>
      <article className="mx-auto max-w-form md:max-w-2xl">
        <p className={EYEBROW}>
          {article.sourceName}
          {article.publishedAt ? ` ・ ${formatJst(article.publishedAt)}` : null}
        </p>
        <h1 className={`${HEADLINE} mt-3`}>{article.title}</h1>
        {article.description ? <p className={LEAD}>{article.description}</p> : null}

        <div className="mt-10 flex flex-wrap items-center gap-6 text-[13px] font-medium">
          <a
            href={article.url}
            target="_blank"
            rel="noreferrer noopener"
            className="rounded-pill bg-accent px-6 py-3 font-bold text-on-accent hover:opacity-90"
          >
            元記事を読む
          </a>
          <Link to="/" className="text-ink-muted hover:opacity-70">
            ← 一覧に戻る
          </Link>
        </div>
      </article>
    </main>
  )
}
