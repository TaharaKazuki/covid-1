import { Link, useRouteContext, useRouter } from '@tanstack/react-router'

import { authClient } from '../lib/auth'
import { ThemeToggle } from './ThemeToggle'
import { Avatar } from './ui/Avatar'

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
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline px-6 py-5 md:px-14">
      <Link to="/" className="font-display text-xl font-bold tracking-[0.14em] md:text-[22px]">
        NEWS SUMMARY
      </Link>

      <nav className="flex items-center gap-4 text-[13px] font-medium md:gap-5">
        <ThemeToggle />
        {user ? (
          <>
            <Link to="/mypage" className="flex items-center gap-2 hover:opacity-70">
              <Avatar name={user.name} />
              <span className="hidden sm:inline">{user.name}</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="text-ink-muted hover:opacity-70"
            >
              ログアウト
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:opacity-70">
              ログイン
            </Link>
            <Link
              to="/signup"
              className="rounded-pill bg-accent px-4 py-2 font-bold text-on-accent hover:opacity-90"
            >
              新規登録
            </Link>
          </>
        )}
      </nav>
    </header>
  )
}
