import * as v from 'valibot'

/**
 * Client-side validation for the auth forms.
 *
 * Hand-written rather than generated from the API. Better Auth's OpenAPI
 * document does describe /api/auth/*, but its request bodies carry no
 * constraints at all — no `format`, no `minLength` — so a generated schema
 * would be three bare strings and would validate nothing. See #23.
 *
 * The API stays the authority: it re-validates and the form surfaces whatever
 * it returns. These rules only spare the user a round trip.
 */

const email = v.pipe(
  v.string(),
  v.nonEmpty('メールアドレスを入力してください'),
  v.email('メールアドレスの形式が正しくありません'),
)

export const loginSchema = v.object({
  email,
  password: v.pipe(v.string(), v.nonEmpty('パスワードを入力してください')),
})

export const signupSchema = v.object({
  name: v.pipe(v.string(), v.nonEmpty('名前を入力してください')),
  email,
  // Better Auth's own minimum is 8; keep them in step or the API rejects
  // input the form accepted.
  password: v.pipe(
    v.string(),
    v.nonEmpty('パスワードを入力してください'),
    v.minLength(8, 'パスワードは8文字以上で入力してください'),
  ),
})

export type LoginValues = v.InferOutput<typeof loginSchema>
export type SignupValues = v.InferOutput<typeof signupSchema>
