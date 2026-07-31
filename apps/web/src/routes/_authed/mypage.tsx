import { createFileRoute } from '@tanstack/react-router'
import pageStyles from '../../styles/page.module.css'
import styles from './mypage.module.css'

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
