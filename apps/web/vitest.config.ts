import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Deliberately not reusing vite.config.ts: the TanStack Start plugin wires up
// SSR / route generation, which component tests neither need nor tolerate.
export default defineConfig({
  plugins: [viteReact()],
  test: {
    environment: 'jsdom',
    globals: false,
    include: ['test/**/*.test.tsx', 'test/**/*.test.ts'],
    setupFiles: ['./test/setup.ts'],
  },
})
