import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Header } from '../src/components/Header'
import type { SessionUser } from '../src/lib/session'

const user: SessionUser = {
  id: 'u1',
  name: 'テスト太郎',
  email: 'taro@example.com',
  emailVerified: false,
  image: null,
}

/**
 * Header reads the signed-in user from the root route context, so it needs a
 * router to render at all. A memory-history router with a stub route tree keeps
 * the test independent of the generated one.
 */
async function renderHeader(currentUser: SessionUser | null) {
  const rootRoute = createRootRoute({
    beforeLoad: () => ({ user: currentUser }),
    component: Header,
  })

  const routeTree = rootRoute.addChildren([
    createRoute({ getParentRoute: () => rootRoute, path: '/', component: () => null }),
    createRoute({ getParentRoute: () => rootRoute, path: '/login', component: () => null }),
    createRoute({ getParentRoute: () => rootRoute, path: '/signup', component: () => null }),
    createRoute({ getParentRoute: () => rootRoute, path: '/mypage', component: () => null }),
  ])

  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })

  // Cast: the Register interface binds RouterProvider to the generated route
  // tree, and this harness deliberately uses a stub one.
  render(<RouterProvider router={router as never} />)
  await screen.findByText('News Summary')
}

describe('Header', () => {
  it('shows sign-in links when nobody is signed in', async () => {
    await renderHeader(null)

    expect(screen.getByRole('link', { name: 'ログイン' })).toBeDefined()
    expect(screen.getByRole('link', { name: '新規登録' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'ログアウト' })).toBeNull()
  })

  it('shows the user name and a sign-out button when signed in', async () => {
    await renderHeader(user)

    expect(screen.getByRole('link', { name: 'テスト太郎' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'ログアウト' })).toBeDefined()
    expect(screen.queryByRole('link', { name: 'ログイン' })).toBeNull()
    expect(screen.queryByRole('link', { name: '新規登録' })).toBeNull()
  })

  it('links the user name to the account page', async () => {
    await renderHeader(user)

    expect(screen.getByRole('link', { name: 'テスト太郎' }).getAttribute('href')).toBe('/mypage')
  })

  it('always links the brand back to the top page', async () => {
    await renderHeader(null)

    expect(screen.getByRole('link', { name: 'News Summary' }).getAttribute('href')).toBe('/')
  })
})
