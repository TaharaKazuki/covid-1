import type { Page } from '@playwright/test'

/**
 * Navigates and waits for TanStack Start to finish hydrating.
 *
 * Needed for interactions that have no pre-hydration equivalent — a React
 * onClick such as the theme toggle does nothing until React is attached, and
 * there is no attribute for Playwright to wait on.
 *
 * The auth forms no longer need this (#23): their inputs are uncontrolled, so
 * early typing is read back from the DOM, and their submit button is disabled
 * until hydration, which Playwright waits out on its own.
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
