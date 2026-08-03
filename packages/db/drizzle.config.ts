import { defineConfig } from 'drizzle-kit'

/**
 * DATABASE_URL があればNeon、無ければローカルのPGliteを見る(接続ファクトリと同じ判断)。
 * `.env` の空値は「未設定」として扱うので `??` ではなく `||`。
 *
 * PGliteは単一プロセスなので、`db:studio` を開く前に `bun run dev` を止めること。
 * データディレクトリは apps/api を cwd として作られるため、このパスになる。
 */
const databaseUrl = process.env.DATABASE_URL || ''

export default defineConfig({
  schema: './src/schema.ts',
  out: './migrations',
  dialect: 'postgresql',
  ...(databaseUrl
    ? { dbCredentials: { url: databaseUrl } }
    : { driver: 'pglite', dbCredentials: { url: '../../apps/api/.pglite' } }),
})
