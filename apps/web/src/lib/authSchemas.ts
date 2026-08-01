import { EMAIL_PATTERN, PASSWORD_RULES } from '@app/contracts'
import * as v from 'valibot'

/**
 * Client-side validation for the auth forms.
 *
 * The rules themselves come from `@app/contracts`, which also configures Better
 * Auth — so the length the form enforces is by construction the length the
 * server enforces. Only the wording lives here; there is nowhere to put a
 * Japanese message in the shared rules, and no reason to.
 *
 * Not generated from the API. Better Auth's OpenAPI document does describe
 * /api/auth/*, but its request bodies carry no constraints at all — no
 * `format`, no `minLength` — so a generated schema would be three bare strings.
 * See #23.
 *
 * The API stays the authority: it re-validates and the form surfaces whatever
 * it returns. These rules only spare the user a round trip.
 */

const email = v.pipe(
  v.string(),
  v.nonEmpty('メールアドレスを入力してください'),
  v.regex(new RegExp(EMAIL_PATTERN), 'メールアドレスの形式が正しくありません'),
)

export const loginSchema = v.object({
  email,
  password: v.pipe(v.string(), v.nonEmpty('パスワードを入力してください')),
})

export const signupSchema = v.object({
  name: v.pipe(v.string(), v.nonEmpty('名前を入力してください')),
  email,
  password: v.pipe(
    v.string(),
    v.nonEmpty('パスワードを入力してください'),
    v.minLength(
      PASSWORD_RULES.minLength,
      `パスワードは${PASSWORD_RULES.minLength}文字以上で入力してください`,
    ),
    v.maxLength(
      PASSWORD_RULES.maxLength,
      `パスワードは${PASSWORD_RULES.maxLength}文字以内で入力してください`,
    ),
  ),
})

export type LoginValues = v.InferOutput<typeof loginSchema>
export type SignupValues = v.InferOutput<typeof signupSchema>
