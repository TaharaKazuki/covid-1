import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'

import { AuthForm, TextField } from '../components/AuthForm'
import { AuthLayout } from '../components/AuthLayout'
import { authClient } from '../lib/auth'

export const Route = createFileRoute('/signup')({
  component: SignupPage,
})

function SignupPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  async function handleSubmit() {
    const { error } = await authClient.signUp.email({ name, email, password })
    if (error) return error.message ?? '登録に失敗しました'

    // Pull the new session into the root route context before navigating.
    await router.invalidate()
    await router.navigate({ to: '/' })
    return null
  }

  return (
    <AuthLayout tab="signup">
      <AuthForm submitLabel="登録する" pendingLabel="登録中…" onSubmit={handleSubmit}>
        <TextField
          label="名前"
          value={name}
          onChange={setName}
          autoComplete="name"
          placeholder="山田 太郎"
        />
        <TextField
          label="メールアドレス"
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
          placeholder="you@example.com"
        />
        <TextField
          label="パスワード(8文字以上)"
          type="password"
          value={password}
          onChange={setPassword}
          minLength={8}
          autoComplete="new-password"
          placeholder="••••••••"
        />
      </AuthForm>
    </AuthLayout>
  )
}
