import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Deliberately not reusing vite.config.ts: the TanStack Start plugin wires up
// SSR / route generation, which component tests neither need nor tolerate.
// vanilla-extract IS needed, though — without it the *.css.ts imports in the
// components under test fail to resolve.
export default defineConfig({
  plugins: [vanillaExtractPlugin(), viteReact()],
  test: {
    environment: 'jsdom',
    globals: false,
    include: ['test/**/*.test.tsx', 'test/**/*.test.ts'],
    setupFiles: ['./test/setup.ts'],
  },
})
