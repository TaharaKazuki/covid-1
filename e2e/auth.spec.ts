import { expect, test } from '@playwright/test'

import { gotoHydrated } from './helpers'

/**
 * Signup -> signed-in state -> protected page -> signout -> guard.
 *
 * A per-run email keeps the suite independent of whatever is already in the
 * database.
 */
const stamp = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`
const account = {
  name: 'E2Eテスト太郎',
  email: `e2e-${stamp}@example.com`,
  password: 'password123',
}

test.describe.configure({ mode: 'serial' })

test('signs up and lands signed in', async ({ page }) => {
  await gotoHydrated(page, '/signup')

  await page.getByLabel('名前').fill(account.name)
  await page.getByLabel('メールアドレス').fill(account.email)
  await page.getByLabel('パスワード(8文字以上)').fill(account.password)
  await page.getByRole('button', { name: '登録する' }).click()

  await expect(page).toHaveURL('/')
  await expect(page.getByRole('link', { name: account.name })).toBeVisible()
  await expect(page.getByRole('button', { name: 'ログアウト' })).toBeVisible()
})

test('reaches the protected page while signed in', async ({ page }) => {
  await gotoHydrated(page, '/login')
  await page.getByLabel('メールアドレス').fill(account.email)
  await page.getByLabel('パスワード').fill(account.password)
  await page.getByRole('button', { name: 'ログイン' }).click()
  await expect(page).toHaveURL('/')

  await gotoHydrated(page, '/mypage')
  await expect(page.getByRole('heading', { name: 'マイページ' })).toBeVisible()
  await expect(page.getByText(account.email)).toBeVisible()
})

test('signs out and loses access to the protected page', async ({ page }) => {
  await gotoHydrated(page, '/login')
  await page.getByLabel('メールアドレス').fill(account.email)
  await page.getByLabel('パスワード').fill(account.password)
  await page.getByRole('button', { name: 'ログイン' }).click()
  await expect(page.getByRole('button', { name: 'ログアウト' })).toBeVisible()

  await page.getByRole('button', { name: 'ログアウト' }).click()
  await expect(page.getByRole('link', { name: 'ログイン' })).toBeVisible()

  await gotoHydrated(page, '/mypage')
  await expect(page).toHaveURL(/\/login\?redirect=%2Fmypage$/)
})

test('rejects a wrong password', async ({ page }) => {
  await gotoHydrated(page, '/login')
  await page.getByLabel('メールアドレス').fill(account.email)
  await page.getByLabel('パスワード').fill('definitely-wrong-password')
  await page.getByRole('button', { name: 'ログイン' }).click()

  await expect(page.getByText('メールアドレスまたはパスワードが違います')).toBeVisible()
  await expect(page).toHaveURL(/\/login/)
})

test('serves the custom 404 page', async ({ page }) => {
  const response = await page.goto('/no-such-page')

  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: /ページが見つかりません/ })).toBeVisible()
})
