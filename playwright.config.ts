import { defineConfig, devices } from '@playwright/test'

const WEB_PORT = 5173
const API_PORT = 3000
const WEB_URL = `http://localhost:${WEB_PORT}`

/**
 * Runs against the dev servers with no external credentials: the API falls back
 * to PGlite and the fake LLM provider, so CI needs no secrets.
 *
 * The database lives in its own directory so a run never touches a developer's
 * .pglite, and the wipe is part of the server command rather than globalSetup —
 * Playwright starts webServers *before* globalSetup, so deleting the directory
 * there pulled the data files out from under the running Postgres
 * ("could not open file base/5/...").
 *
 * Accounts also use a per-run email, so a surviving database cannot break a run.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: WEB_URL,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'rm -rf apps/api/.pglite-e2e && bun run --cwd apps/api dev',
      url: `http://localhost:${API_PORT}/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
      // Surfaces API stack traces in the CI log when a spec fails.
      stderr: 'pipe',
      env: {
        PGLITE_DATA_DIR: '.pglite-e2e',
        BETTER_AUTH_SECRET: 'e2e-only-secret-with-enough-entropy-000000',
      },
    },
    {
      command: 'bun run --cwd apps/web dev',
      url: WEB_URL,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
})
