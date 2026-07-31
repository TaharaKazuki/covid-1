import { Link, useRouteContext, useRouter } from '@tanstack/react-router'
import { authClient } from '../lib/auth'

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
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.75rem 1rem',
        borderBottom: '1px solid #ddd',
      }}
    >
      <Link to="/" style={{ fontWeight: 'bold', textDecoration: 'none', color: 'inherit' }}>
        News Summary
      </Link>
      <nav style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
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
