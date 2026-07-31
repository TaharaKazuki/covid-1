import { Link, useRouteContext, useRouter } from '@tanstack/react-router'
import { authClient } from '../lib/auth'
import styles from './Header.module.css'

export function Header() {
  const router = useRouter()
  // Resolved during SSR by the root route's beforeLoad, so the very first HTML
  // already has the right links — no post-hydration flash.
  const { user } = useRouteContext({ from: '__root__' })

  async function handleSignOut() {
    await authClient.signOut()
    await router.invalidate()
    await router.navigate({ to: '/' })
  }

  return (
    <header className={styles.header}>
      <Link to="/" className={styles.brand}>
        News Summary
      </Link>
      <nav className={styles.nav}>
        {user ? (
          <>
            <Link to="/mypage">{user.name}</Link>
            <button type="button" onClick={handleSignOut}>
              ログアウト
            </button>
          </>
        ) : (
          <>
            <Link to="/login">ログイン</Link>
            <Link to="/signup">新規登録</Link>
          </>
        )}
      </nav>
    </header>
  )
}
