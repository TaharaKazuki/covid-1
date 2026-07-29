import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/schema.ts',
  out: './migrations',
  dialect: 'postgresql',
  dbCredentials: {
    // Set DATABASE_URL before running db:generate / db:migrate (Neon provisioning is pending).
    url: process.env.DATABASE_URL ?? '',
  },
})
