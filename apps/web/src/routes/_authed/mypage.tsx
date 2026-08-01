import { createFileRoute } from '@tanstack/react-router'

import { LEAD, PAGE } from '../../styles/page'

/**
 * Login-required. The guard lives in the parent `_authed` layout route, so
 * nothing here needs to know about it.
 */
export const Route = createFileRoute('/_authed/mypage')({
  component: MyPage,
})

function MyPage() {
  const { user } = Route.useRouteContext()

  return (
    <main className={PAGE}>
      <h1>マイページ</h1>
      <dl className="my-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt className="text-ink-muted">名前</dt>
        <dd>{user?.name}</dd>
        <dt className="text-ink-muted">メールアドレス</dt>
        <dd>{user?.email}</dd>
      </dl>
      <p className={LEAD}>口調の設定はPhase 4で追加します。</p>
    </main>
  )
}
