import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link } from '@tanstack/react-router'

import { Equalizer } from '../../components/ui/Equalizer'
import { api } from '../../lib/api'
import { EYEBROW, HEADLINE, LEAD, PAGE } from '../../styles/page'

export const Route = createFileRoute('/_layout/')({
  component: Home,
})

function Home() {
  const { user } = Route.useRouteContext()

  const health = useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const { data, error } = await api.health.get()
      if (error) throw error
      return data
    },
    retry: false,
  })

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

        {/*
          The morning digest lands here in Phase 3 (#5). Until articles exist
          there is nothing to show, so the panel states that plainly
          rather than showing a fake feed.
        */}
        <section
          aria-labelledby="digest-heading"
          className="self-start rounded-2xl border border-hairline bg-surface-sunken p-8 md:p-10"
        >
          <p className={EYEBROW}>今朝の朝刊</p>
          <h2 id="digest-heading" className="mt-3 font-display text-2xl font-bold">
            まだ記事がありません
          </h2>
          <p className={LEAD}>
            RSSソースを登録すると、毎朝ここに要約と音声が並びます。ニュースの取得はPhase
            3で追加します。
          </p>
          <p className="mt-8 text-[13px] text-ink-subtle">
            API status:{' '}
            {health.isPending ? 'checking…' : health.isError ? 'unreachable' : health.data.status}
          </p>
        </section>
      </div>
    </main>
  )
}
