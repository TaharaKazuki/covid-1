/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API base URL. Read from the repo-root .env via `envDir` in vite.config.ts. */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
