import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'

import { cx } from '../lib/cx'
import { Equalizer } from './ui/Equalizer'

/**
 * Screen 4c / 6a: a dark editorial panel beside the form.
 *
 * The panel keeps its dark palette in both themes (it is artwork, not chrome),
 * so it uses the fixed `panel-*` tokens rather than the semantic ones. On
 * mobile the design drops the panel to a compact banner above the form.
 */
export function AuthLayout({ tab, children }: { tab: 'login' | 'signup'; children: ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1fr_560px]">
      <section className="relative flex flex-col justify-between overflow-hidden bg-panel px-8 py-12 text-panel-ink lg:px-20 lg:py-18">
        <Equalizer className="pointer-events-none absolute inset-x-0 -bottom-10 h-40 px-10 opacity-14 lg:h-85" />

        <p className="font-display text-2xl font-bold tracking-[0.14em]">NEWS SUMMARY</p>

        <div className="relative my-10 lg:my-0">
          <h1 className="font-display text-3xl leading-[1.6] font-bold lg:text-[44px]">
            毎朝のニュースを、
            <br />
            あなたの口調で、
            <br />
            耳から。
          </h1>
          <p className="mt-5 max-w-[440px] text-[15px] leading-[2] text-panel-ink-muted">
            RSSを登録するだけで、AIが記事を要約し音声にします。通勤の10分で、今日の全体像を。
          </p>
        </div>

        <p className="relative text-xs text-panel-ink-subtle">© 2026 News Summary</p>
      </section>

      <section className="flex flex-col justify-center border-hairline px-6 py-12 md:px-18 lg:border-l">
        <div className="mx-auto w-full max-w-form">
          <div className="mb-9 flex border-b border-hairline text-[15px]">
            <AuthTab to="/login" current={tab === 'login'}>
              ログイン
            </AuthTab>
            <AuthTab to="/signup" current={tab === 'signup'}>
              新規登録
            </AuthTab>
          </div>
          {children}
        </div>
      </section>
    </main>
  )
}

function AuthTab({
  to,
  current,
  children,
}: {
  to: '/login' | '/signup'
  current: boolean
  children: ReactNode
}) {
  return (
    <Link
      to={to}
      aria-current={current ? 'page' : undefined}
      className={cx(
        '-mb-px border-b-2 px-6 py-3',
        current
          ? 'border-accent font-bold text-accent'
          : 'border-transparent font-medium text-ink-subtle hover:opacity-70',
      )}
    >
      {children}
    </Link>
  )
}
