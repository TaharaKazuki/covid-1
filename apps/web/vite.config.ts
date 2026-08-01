import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // The monorepo keeps a single .env at the repo root; Vite would otherwise
  // only look inside apps/web and miss VITE_API_URL.
  envDir: fileURLToPath(new URL('../..', import.meta.url)),
  plugins: [tailwindcss(), tanstackStart(), viteReact()],
})
