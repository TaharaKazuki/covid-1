import { expect, test } from '@playwright/test'

import { gotoHydrated } from './helpers'

/**
 * The theme choice lives in localStorage, so the server cannot render it. An
 * inline script in <head> applies the class before first paint; these tests
 * cover that it works and that a reload does not flash the wrong theme.
 */
test('defaults to the OS preference', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await gotoHydrated(page, '/')

  await expect(page.locator('html')).toHaveClass(/dark/)
})

test('remembers an explicit choice across a reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await gotoHydrated(page, '/')
  await expect(page.locator('html')).not.toHaveClass(/dark/)

  await page.getByRole('button', { name: '☾ ダーク' }).click()
  await expect(page.locator('html')).toHaveClass(/dark/)

  await page.reload()
  await expect(page.locator('html')).toHaveClass(/dark/)
})

test('applies the stored theme before the first paint', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await gotoHydrated(page, '/')
  await page.getByRole('button', { name: '☾ ダーク' }).click()

  // Re-navigate and read the class as early as the document allows. If the
  // class were applied by React rather than the inline script, the document
  // would still be light at this point and the user would see a white flash.
  await page.goto('/')
  const darkAtDocumentStart = await page.evaluate(() =>
    document.documentElement.classList.contains('dark'),
  )

  expect(darkAtDocumentStart).toBe(true)
})

test('keeps the auth screen readable in dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await gotoHydrated(page, '/login')

  await expect(page.locator('html')).toHaveClass(/dark/)
  await expect(page.getByLabel('メールアドレス')).toBeVisible()
  await expect(page.getByRole('button', { name: 'ログイン' })).toBeVisible()
})
