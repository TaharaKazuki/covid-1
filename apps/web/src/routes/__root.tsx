import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import { useState } from 'react'
import { Header } from '../components/Header'
import { fetchSession, type SessionUser } from '../lib/session'
// Side-effect import: vanilla-extract turns this into a real .css asset at
// build time, and the Vite plugin registers it so SSR emits a <link> for it.
// No `?url` + head.links needed the way plain global.css required.
import '../styles/global.css'

export interface RouterContext {
  user: SessionUser | null
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'News Summary' },
      { name: 'description', content: '自分好みの口調で毎朝ニュースを読んで・聴けるサイト' },
    ],
  }),
  // Runs during SSR and on every navigation, so child routes can guard on
  // context.user in their own beforeLoad. router.invalidate() after
  // sign-in / sign-out refreshes it.
  beforeLoad: async (): Promise<RouterContext> => ({ user: await fetchSession() }),
  component: RootComponent,
})

function RootComponent() {
  const [queryClient] = useState(() => new QueryClient())

  return (
    <html lang="ja">
      <head>
        <HeadContent />
      </head>
      <body>
        <QueryClientProvider client={queryClient}>
          <Header />
          <Outlet />
        </QueryClientProvider>
        <Scripts />
      </body>
    </html>
  )
}
