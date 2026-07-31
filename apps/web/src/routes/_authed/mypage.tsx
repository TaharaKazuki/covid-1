import { createFileRoute } from '@tanstack/react-router'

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
    <main style={{ maxWidth: 640, margin: '4rem auto', padding: '0 1rem' }}>
      <h1>マイページ</h1>
      <dl>
        <dt>名前</dt>
        <dd>{user?.name}</dd>
        <dt>メールアドレス</dt>
        <dd>{user?.email}</dd>
      </dl>
      <p>口調の設定はPhase 4で追加します。</p>
    </main>
  )
}
