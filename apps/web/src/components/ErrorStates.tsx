import { Link, type ErrorComponentProps } from '@tanstack/react-router'
import pageStyles from '../styles/page.module.css'
import styles from './ErrorStates.module.css'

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
    <main className={pageStyles.page}>
      <h1>404 — ページが見つかりません</h1>
      <p className={pageStyles.lead}>URLが変わったか、削除された可能性があります。</p>
      <p>
        <Link to="/">トップへ戻る</Link>
      </p>
    </main>
  )
}

export function RouteErrorPage({ error }: ErrorComponentProps) {
  return (
    <main className={pageStyles.page}>
      <h1>エラーが発生しました</h1>
      <p className={pageStyles.lead}>時間をおいて再度お試しください。</p>
      {import.meta.env.DEV ? <pre className={styles.detail}>{error.message}</pre> : null}
      <p>
        <Link to="/">トップへ戻る</Link>
      </p>
    </main>
  )
}
