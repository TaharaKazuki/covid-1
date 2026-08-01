import { expect, test } from '@playwright/test'

/**
 * Signup -> signed-in state -> protected page -> signout -> guard.
 *
 * A per-run email keeps the suite independent of whatever is already in the
 * database.
 *
 * These navigate with a plain page.goto(): the forms are uncontrolled and the
 * submit button stays disabled until hydration, so Playwright's own actionable
 * -ity wait is enough. Only theme.spec.ts still needs gotoHydrated(), because
 * clicking a React onClick genuinely requires React to be attached.
 */
const stamp = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`
const account = {
  name: 'E2Eテスト太郎',
  email: `e2e-${stamp}@example.com`,
  password: 'password123',
}

test.describe.configure({ mode: 'serial' })

test('signs up and lands signed in', async ({ page }) => {
  await page.goto('/signup')

  await page.getByLabel('名前').fill(account.name)
  await page.getByLabel('メールアドレス').fill(account.email)
  await page.getByLabel('パスワード(8文字以上)').fill(account.password)
  await page.getByRole('button', { name: '登録する' }).click()

  await expect(page).toHaveURL('/')
  await expect(page.getByRole('link', { name: account.name })).toBeVisible()
  await expect(page.getByRole('button', { name: 'ログアウト' })).toBeVisible()
})

test('reaches the protected page while signed in', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('メールアドレス').fill(account.email)
  await page.getByLabel('パスワード').fill(account.password)
  await page.getByRole('button', { name: 'ログイン' }).click()
  await expect(page).toHaveURL('/')

  await page.goto('/mypage')
  await expect(page.getByRole('heading', { name: 'マイページ' })).toBeVisible()
  await expect(page.getByText(account.email)).toBeVisible()
})

test('signs out and loses access to the protected page', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('メールアドレス').fill(account.email)
  await page.getByLabel('パスワード').fill(account.password)
  await page.getByRole('button', { name: 'ログイン' }).click()
  await expect(page.getByRole('button', { name: 'ログアウト' })).toBeVisible()

  await page.getByRole('button', { name: 'ログアウト' }).click()
  await expect(page.getByRole('link', { name: 'ログイン' })).toBeVisible()

  await page.goto('/mypage')
  await expect(page).toHaveURL(/\/login\?redirect=%2Fmypage$/)
})

test('rejects a wrong password', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('メールアドレス').fill(account.email)
  await page.getByLabel('パスワード').fill('definitely-wrong-password')
  await page.getByRole('button', { name: 'ログイン' }).click()

  await expect(page.getByText('メールアドレスまたはパスワードが違います')).toBeVisible()
  await expect(page).toHaveURL(/\/login/)
})

test('validates on the client before calling the API', async ({ page }) => {
  await page.goto('/signup')

  await page.getByLabel('名前').fill('検証太郎')
  await page.getByLabel('メールアドレス').fill('not-an-email')
  await page.getByLabel('パスワード(8文字以上)').fill('short')

  // Fails the request if the form let anything reach the API.
  let called = false
  await page.route('**/api/auth/sign-up/**', (route) => {
    called = true
    return route.continue()
  })

  await page.getByRole('button', { name: '登録する' }).click()

  await expect(page.getByText('メールアドレスの形式が正しくありません')).toBeVisible()
  await expect(page.getByText('パスワードは8文字以上で入力してください')).toBeVisible()
  await expect(page).toHaveURL('/signup')
  expect(called).toBe(false)
})

/**
 * The regression test for #23: typing before hydration used to be thrown away,
 * because the inputs were controlled and the submit button performed a native
 * form submission that reloaded the page.
 *
 * Every script is held back long enough to open that window deliberately, and
 * the test asserts the window was really open — otherwise a change that made
 * hydration instant would let this pass without testing anything.
 */
test('keeps input typed before hydration finishes', async ({ page }) => {
  const slowAccount = {
    name: 'ハイドレーション前太郎',
    email: `e2e-pre-hydration-${Date.now()}@example.com`,
    password: 'password123',
  }

  // Matched on resourceType, not a '*.js' glob: in dev Vite serves modules
  // under their source names ('/src/entry-client.tsx'), which no such glob hits.
  let scriptsDelayed = 0
  let delaying = true
  await page.route('**/*', async (route) => {
    if (delaying && route.request().resourceType() === 'script') {
      scriptsDelayed++
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
    return route.continue()
  })

  // 'commit' rather than the default 'load': waiting for load would wait out
  // the very delay this test depends on.
  await page.goto('/signup', { waitUntil: 'commit' })

  await page.getByLabel('名前').fill(slowAccount.name)
  await page.getByLabel('メールアドレス').fill(slowAccount.email)
  await page.getByLabel('パスワード(8文字以上)').fill(slowAccount.password)

  expect(scriptsDelayed, 'no script was held back; the test proves nothing').toBeGreaterThan(0)

  const hydratedWhileTyping = await page.evaluate(() => {
    const w = window as unknown as { $_TSR?: { hydrated?: boolean } }
    return w.$_TSR === undefined || w.$_TSR.hydrated === true
  })
  expect(hydratedWhileTyping, 'hydration already finished; the test proves nothing').toBe(false)

  /*
   * Enter in a text field is the other way to submit a form, and the disabled
   * default button is what stops it (HTML spec: implicit submission does
   * nothing when the default button is disabled).
   *
   * This matters more than losing input. register() gives every field a `name`,
   * so a native GET submit would put the values in the query string — the URL
   * bar, the history, the Referer header and the access log would all end up
   * holding the password in clear text.
   */
  await page.getByLabel('パスワード(8文字以上)').press('Enter')
  await expect(page).toHaveURL('/signup')

  // The window has served its purpose. Left in place, the delay also applies to
  // every chunk fetched after signup and the test runs out of time. A flag
  // rather than page.unroute(), which aborts handlers that are still sleeping
  // ("Route is already handled!").
  delaying = false

  // Disabled until hydration, so this waits rather than submitting natively.
  await page.getByRole('button', { name: '登録する' }).click()

  await expect(page).toHaveURL('/')
  await expect(page.getByRole('link', { name: slowAccount.name })).toBeVisible()
})

test('serves the custom 404 page', async ({ page }) => {
  const response = await page.goto('/no-such-page')

  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: /ページが見つかりません/ })).toBeVisible()
})
