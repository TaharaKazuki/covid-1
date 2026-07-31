import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin'
import viteReact from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  // The monorepo keeps a single .env at the repo root; Vite would otherwise
  // only look inside apps/web and miss VITE_API_URL.
  envDir: fileURLToPath(new URL('../..', import.meta.url)),
  // vanilla-extract first: it has to compile *.css.ts into real CSS before the
  // other plugins process the module graph.
  plugins: [vanillaExtractPlugin(), tanstackStart(), viteReact()],
})
