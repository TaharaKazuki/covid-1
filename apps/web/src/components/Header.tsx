import { Link, useRouter } from '@tanstack/react-router'
import { authClient } from '../lib/auth'

export function Header() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  async function handleSignOut() {
    await authClient.signOut()
    router.navigate({ to: '/' })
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
        {isPending ? null : session ? (
          <>
            <span>{session.user.name}</span>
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
