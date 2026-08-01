import { useSyncExternalStore } from 'react'

/** Never fires: the value flips once, when React swaps to the client snapshot. */
const subscribe = () => () => {}

/**
 * False during SSR and the hydration render, true from the first commit after.
 *
 * useSyncExternalStore rather than useEffect + useState because it is the
 * hydration-safe way to render something different on the client: React knows
 * to use the server snapshot for the hydration pass, so the markup still
 * matches and no mismatch warning is logged.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
}
