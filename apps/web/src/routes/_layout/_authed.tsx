import { createFileRoute, redirect } from '@tanstack/react-router'

/**
 * Pathless layout route: the leading underscore means it guards its children
 * without adding a URL segment (`_authed/mypage.tsx` still serves `/mypage`).
 *
 * Every login-required page goes under `src/routes/_layout/_authed/` and
 * inherits this check, so a new protected page cannot accidentally ship
 * without a guard.
 *
 * `context.user` is resolved by the root route during SSR, so this runs on the
 * server too — an unauthenticated visitor never receives the protected HTML.
 *
 * beforeLoad runs parent-to-child, so a page underneath can still add its own
 * stricter check on top of this one.
 */
export const Route = createFileRoute('/_layout/_authed')({
  beforeLoad: ({ context, location }) => {
    if (!context.user) {
      throw redirect({ to: '/login', search: { redirect: location.href } })
    }
  },
})
