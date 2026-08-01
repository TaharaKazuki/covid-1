import { createRouter } from '@tanstack/react-router'

import { NotFoundPage, RouteErrorPage } from './components/ErrorStates'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    // Router-level so every route is covered. A root-route errorComponent only
    // catches errors thrown by the root route itself.
    defaultNotFoundComponent: NotFoundPage,
    defaultErrorComponent: RouteErrorPage,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
