import { boolean, integer, pgTable, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core'

export const sources = pgTable('sources', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  name: text('name').notNull(),
  feedUrl: text('feed_url').notNull().unique(),
  enabled: boolean('enabled').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const articles = pgTable(
  'articles',
  {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    sourceId: integer('source_id')
      .notNull()
      .references(() => sources.id),
    title: text('title').notNull(),
    url: text('url').notNull(),
    description: text('description'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    fetchedAt: timestamp('fetched_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('articles_url_idx').on(table.url)],
)

export const summaries = pgTable('summaries', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  articleId: integer('article_id')
    .notNull()
    .references(() => articles.id),
  // Better Auth manages its own user tables (added in Phase 2); keep a plain text reference until then.
  userId: text('user_id').notNull(),
  style: text('style').notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const userPreferences = pgTable('user_preferences', {
  userId: text('user_id').primaryKey(),
  style: text('style').notNull().default('concise'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
