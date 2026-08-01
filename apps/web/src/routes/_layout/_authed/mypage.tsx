import { createFileRoute } from '@tanstack/react-router'

import { EYEBROW, HEADLINE, LEAD, PAGE } from '../../../styles/page'

/**
 * Login-required. The guard lives in the parent `_authed` layout route, so
 * nothing here needs to know about it.
 */
export const Route = createFileRoute('/_layout/_authed/mypage')({
  component: MyPage,
})

function MyPage() {
  const { user } = Route.useRouteContext()

  return (
    <main className={PAGE}>
      <p className={EYEBROW}>アカウント</p>
      <h1 className={`${HEADLINE} mt-3`}>マイページ</h1>

      <dl className="mt-10 grid max-w-xl grid-cols-[auto_1fr] gap-x-8 gap-y-4 border-t border-hairline pt-8 text-sm">
        <dt className="text-ink-subtle">名前</dt>
        <dd>{user?.name}</dd>
        <dt className="text-ink-subtle">メールアドレス</dt>
        <dd>{user?.email}</dd>
      </dl>

      <p className={LEAD}>口調・音声・配信の設定はPhase 4で追加します。</p>
    </main>
  )
}
