import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import { useState } from 'react'

import { fetchSession, type SessionUser } from '../lib/session'
import { THEME_INIT_SCRIPT } from '../lib/theme'

// `?url` so the stylesheet is emitted as a <link> in the SSR head rather than
// injected after hydration — otherwise the first paint is unstyled.
import globalCss from '../styles/global.css?url'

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
    links: [
      { rel: 'stylesheet', href: globalCss },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@600;700&family=Noto+Sans+JP:wght@400;500;700&display=swap',
      },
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
        {/*
          Applies the stored theme before first paint. The server cannot know
          the choice (it is in localStorage), so without this a dark-mode
          visitor gets a white flash on every navigation-less load.
        */}
        <script
          // oxlint-disable-next-line no-danger
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
      </head>
      <body>
        <QueryClientProvider client={queryClient}>
          <Outlet />
        </QueryClientProvider>
        <Scripts />
      </body>
    </html>
  )
}
