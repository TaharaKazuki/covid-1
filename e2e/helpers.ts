import type { Page } from '@playwright/test'

/**
 * Navigates and waits for TanStack Start to finish hydrating.
 *
 * Without this the suite is faster than hydration, and two things go wrong:
 * typing lands in the DOM but never reaches React state (controlled inputs
 * submit empty values), and clicking submit performs a native form submission
 * that reloads the page.
 *
 * `$_TSR` is the hydration barrier that Start inlines into the SSR payload; it
 * deletes itself once hydration completes and the stream ends. page.goto()
 * resolves after `load`, so the inline script has already run by the time this
 * check starts — meaning "absent" reliably means "already hydrated" rather than
 * "not yet defined".
 */
export async function gotoHydrated(page: Page, path: string) {
  await page.goto(path)
  await page.waitForFunction(() => {
    const w = window as unknown as { $_TSR?: { hydrated?: boolean } }
    return w.$_TSR === undefined || w.$_TSR.hydrated === true
  })
}
