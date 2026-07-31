import { createPgliteDb, schema, type Db } from '@app/db'
import { eq } from 'drizzle-orm'
import { beforeAll, describe, expect, it } from 'vitest'

/**
 * summaries.user_id and user_preferences.user_id reference user.id with
 * ON DELETE CASCADE. Lives here rather than in packages/db because this is
 * where the vitest setup is.
 */
describe('user cascade delete', () => {
  let db: Db
  const userId = 'cascade-test-user'

  beforeAll(async () => {
    db = await createPgliteDb()

    await db.insert(schema.user).values({
      id: userId,
      name: 'Cascade Test',
      email: 'cascade@example.com',
    })

    const [source] = await db
      .insert(schema.sources)
      .values({ name: 'Test Feed', feedUrl: 'https://example.com/feed.xml' })
      .returning()

    const [article] = await db
      .insert(schema.articles)
      .values({
        sourceId: source!.id,
        title: 'Test Article',
        url: 'https://example.com/article-1',
      })
      .returning()

    await db.insert(schema.summaries).values({
      articleId: article!.id,
      userId,
      style: 'concise',
      content: 'ダミー要約',
    })

    await db.insert(schema.userPreferences).values({ userId, style: 'casual' })
  })

  it('starts with the dependent rows present', async () => {
    const summaries = await db
      .select()
      .from(schema.summaries)
      .where(eq(schema.summaries.userId, userId))
    const prefs = await db
      .select()
      .from(schema.userPreferences)
      .where(eq(schema.userPreferences.userId, userId))

    expect(summaries).toHaveLength(1)
    expect(prefs).toHaveLength(1)
  })

  it('removes summaries and preferences when the user is deleted', async () => {
    await db.delete(schema.user).where(eq(schema.user.id, userId))

    const summaries = await db
      .select()
      .from(schema.summaries)
      .where(eq(schema.summaries.userId, userId))
    const prefs = await db
      .select()
      .from(schema.userPreferences)
      .where(eq(schema.userPreferences.userId, userId))

    expect(summaries).toHaveLength(0)
    expect(prefs).toHaveLength(0)
  })

  it('rejects a summary for a user that does not exist', async () => {
    const [article] = await db.select().from(schema.articles).limit(1)

    const error = await db
      .insert(schema.summaries)
      .values({
        articleId: article!.id,
        userId: 'no-such-user',
        style: 'concise',
        content: 'ダミー要約',
      })
      .then(() => null)
      .catch((e: Error & { cause?: Error }) => e)

    // Drizzle wraps the driver error as "Failed query: ..."; the constraint name
    // only appears on the cause. Asserting on it proves the foreign key fired,
    // rather than just "something went wrong".
    expect(error?.cause?.message).toMatch(
      /violates foreign key constraint "summaries_user_id_user_id_fk"/,
    )
  })
})
