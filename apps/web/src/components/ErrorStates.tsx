import { Link, type ErrorComponentProps } from '@tanstack/react-router'

import { EYEBROW, HEADLINE, LEAD, PAGE } from '../styles/page'

/**
 * Registered as the router-level defaults in router.tsx rather than on the root
 * route: a root `errorComponent` only catches errors thrown by the root route
 * itself, so child-route errors fell through to TanStack's built-in
 * "Something went wrong!" box.
 *
 * These render in the Outlet position inside RootComponent, so they must not
 * repeat the <html>/<body> shell.
 */
export function NotFoundPage() {
  return (
    <main className={PAGE}>
      <p className={EYEBROW}>404</p>
      <h1 className={`${HEADLINE} mt-3`}>ページが見つかりません</h1>
      <p className={LEAD}>URLが変わったか、削除された可能性があります。</p>
      <BackHome />
    </main>
  )
}

export function RouteErrorPage({ error }: ErrorComponentProps) {
  return (
    <main className={PAGE}>
      <p className={EYEBROW}>エラー</p>
      <h1 className={`${HEADLINE} mt-3`}>問題が発生しました</h1>
      <p className={LEAD}>時間をおいて再度お試しください。</p>
      {import.meta.env.DEV ? (
        <pre className="mt-6 overflow-x-auto rounded-lg border border-hairline bg-surface-sunken p-4 text-[13px] whitespace-pre-wrap text-wave-3">
          {error.message}
        </pre>
      ) : null}
      <BackHome />
    </main>
  )
}

function BackHome() {
  return (
    <p className="mt-8">
      <Link
        to="/"
        className="inline-flex rounded-pill border border-hairline-strong px-6 py-3 text-sm font-medium hover:opacity-70"
      >
        ← トップへ戻る
      </Link>
    </p>
  )
}
