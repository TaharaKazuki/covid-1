import { createFileRoute, redirect } from '@tanstack/react-router'
import pageStyles from '../styles/page.module.css'
import styles from './mypage.module.css'

/**
 * The first login-required route, and the reference for how to guard one:
 * check context.user (resolved by the root route during SSR) in beforeLoad and
 * throw a redirect. Runs on the server too, so an unauthenticated visitor never
 * receives the protected HTML at all.
 */
export const Route = createFileRoute('/mypage')({
  beforeLoad: ({ context, location }) => {
    if (!context.user) {
      throw redirect({ to: '/login', search: { redirect: location.href } })
    }
  },
  component: MyPage,
})

function MyPage() {
  const { user } = Route.useRouteContext()

  return (
    <main className={pageStyles.page}>
      <h1>マイページ</h1>
      <dl className={styles.details}>
        <dt>名前</dt>
        <dd>{user?.name}</dd>
        <dt>メールアドレス</dt>
        <dd>{user?.email}</dd>
      </dl>
      <p className={pageStyles.lead}>口調の設定はPhase 4で追加します。</p>
    </main>
  )
}
