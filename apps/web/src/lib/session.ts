import { createServerFn } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'

import { api } from './api'

export interface SessionUser {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image: string | null
}

/**
 * Resolves the current user on the server so the first SSR pass already knows
 * whether someone is signed in. `authClient.useSession()` is client-only, which
 * left the header rendering nothing until hydration finished.
 *
 * The browser's cookie is forwarded to the API by hand: the SSR request and the
 * API call are two different fetches, so nothing is attached automatically.
 */
export const fetchSession = createServerFn({ method: 'GET' }).handler(
  async (): Promise<SessionUser | null> => {
    const cookie = getRequestHeader('cookie')
    if (!cookie) return null

    const { data, error } = await api.me.get({ headers: { cookie } })
    // 401 is the normal "not signed in" answer, not a failure worth throwing on.
    if (error || !data) return null

    return data.user as SessionUser
  },
)
