import { Link, type ErrorComponentProps } from '@tanstack/react-router'

/**
 * Registered as the router-level defaults in router.tsx rather than on the root
 * route: a root `errorComponent` only catches errors thrown by the root route
 * itself, so child-route errors fell through to TanStack's built-in
 * "Something went wrong!" box.
 *
 * These render in the Outlet position inside RootComponent, so they must not
 * repeat the <html>/<body> shell.
 */
const pageStyle = { maxWidth: 640, margin: '4rem auto', padding: '0 1rem' }

export function NotFoundPage() {
  return (
    <main style={pageStyle}>
      <h1>404 — ページが見つかりません</h1>
      <p>URLが変わったか、削除された可能性があります。</p>
      <Link to="/">トップへ戻る</Link>
    </main>
  )
}

export function RouteErrorPage({ error }: ErrorComponentProps) {
  return (
    <main style={pageStyle}>
      <h1>エラーが発生しました</h1>
      <p>時間をおいて再度お試しください。</p>
      {import.meta.env.DEV ? (
        <pre style={{ whiteSpace: 'pre-wrap', color: 'crimson' }}>{error.message}</pre>
      ) : null}
      <Link to="/">トップへ戻る</Link>
    </main>
  )
}
