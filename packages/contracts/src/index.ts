import * as v from 'valibot'

/**
 * Request schemas shared by the API and the forms — the same objects, not two
 * descriptions of the same rules.
 *
 * Elysia accepts any Standard Schema for `body`, so these validate the request
 * server-side; React Hook Form takes them through its valibot resolver, so the
 * form rejects exactly what the API would. The messages below are what both
 * sides show — Elysia returns them verbatim in its 422.
 *
 * OpenAPI is generated *from* these (via `@valibot/to-json-schema` in
 * `app.ts`), which is why nothing is generated *into* them: deriving the form's
 * schema from the document would only rebuild the object it started as.
 *
 * Only valibot may be imported here. This package is part of the browser
 * bundle, and anything reachable from it ships with the app.
 */

const email = v.pipe(
  v.string(),
  v.nonEmpty('メールアドレスを入力してください'),
  v.email('メールアドレスの形式が正しくありません'),
)

export const signUpBody = v.object({
  name: v.pipe(v.string(), v.nonEmpty('名前を入力してください')),
  email,
  // Better Auth applies its own 8 / 128 behind this. Restating them here is
  // what gets the request rejected before it arrives, with a Japanese message.
  password: v.pipe(
    v.string(),
    v.nonEmpty('パスワードを入力してください'),
    v.minLength(8, 'パスワードは8文字以上で入力してください'),
    v.maxLength(128, 'パスワードは128文字以内で入力してください'),
  ),
})

/**
 * Sign-in deliberately checks only that a password is present. Applying the
 * signup rules here would lock out any account created before those rules
 * changed, and would tell an attacker what the policy is.
 */
export const signInBody = v.object({
  email,
  password: v.pipe(v.string(), v.nonEmpty('パスワードを入力してください')),
})

export type SignUpBody = v.InferOutput<typeof signUpBody>
export type SignInBody = v.InferOutput<typeof signInBody>
