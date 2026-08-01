import { Link, type ErrorComponentProps } from '@tanstack/react-router'

import { LEAD, PAGE } from '../styles/page'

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
      <h1>404 — ページが見つかりません</h1>
      <p className={LEAD}>URLが変わったか、削除された可能性があります。</p>
      <p>
        <Link to="/">トップへ戻る</Link>
      </p>
    </main>
  )
}

export function RouteErrorPage({ error }: ErrorComponentProps) {
  return (
    <main className={PAGE}>
      <h1>エラーが発生しました</h1>
      <p className={LEAD}>時間をおいて再度お試しください。</p>
      {import.meta.env.DEV ? (
        <pre className="my-4 text-[0.85rem] whitespace-pre-wrap text-danger">{error.message}</pre>
      ) : null}
      <p>
        <Link to="/">トップへ戻る</Link>
      </p>
    </main>
  )
}
