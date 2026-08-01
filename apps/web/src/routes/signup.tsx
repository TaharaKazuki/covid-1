import { PASSWORD_RULES } from '@app/contracts'
import { createFileRoute, useRouter } from '@tanstack/react-router'

import { AuthForm, TextField } from '../components/AuthForm'
import { AuthLayout } from '../components/AuthLayout'
import { authClient } from '../lib/auth'
import { signupSchema, type SignupValues } from '../lib/authSchemas'

export const Route = createFileRoute('/signup')({
  component: SignupPage,
})

function SignupPage() {
  const router = useRouter()

  async function handleSubmit(values: SignupValues) {
    const { error } = await authClient.signUp.email(values)
    if (error) return error.message ?? '登録に失敗しました'

    // Pull the new session into the root route context before navigating.
    await router.invalidate()
    await router.navigate({ to: '/' })
    return null
  }

  return (
    <AuthLayout tab="signup">
      <AuthForm
        schema={signupSchema}
        submitLabel="登録する"
        pendingLabel="登録中…"
        onSubmit={handleSubmit}
      >
        <TextField<SignupValues>
          name="name"
          label="名前"
          autoComplete="name"
          placeholder="山田 太郎"
        />
        <TextField<SignupValues>
          name="email"
          label="メールアドレス"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
        />
        <TextField<SignupValues>
          name="password"
          label={`パスワード(${PASSWORD_RULES.minLength}文字以上)`}
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
        />
      </AuthForm>
    </AuthLayout>
  )
}
