import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // PGlite's first WASM init can take tens of seconds on slow CI runners.
    hookTimeout: 120_000,
    testTimeout: 120_000,
  },
})
