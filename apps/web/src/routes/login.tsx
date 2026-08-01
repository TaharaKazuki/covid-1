import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState } from 'react'

import { AuthForm, TextField } from '../components/AuthForm'
import { AuthLayout } from '../components/AuthLayout'
import { authClient } from '../lib/auth'

export const Route = createFileRoute('/login')({
  // Optional key (not `string | undefined`), so plain <Link to="/login"> stays
  // valid without passing a search object.
  validateSearch: (search: Record<string, unknown>): { redirect?: string } =>
    typeof search.redirect === 'string' ? { redirect: search.redirect } : {},
  component: LoginPage,
})

function LoginPage() {
  const router = useRouter()
  const { redirect } = Route.useSearch()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  async function handleSubmit() {
    const { error } = await authClient.signIn.email({ email, password })
    if (error) return 'メールアドレスまたはパスワードが違います'

    // Pull the new session into the root route context before navigating.
    await router.invalidate()
    await router.navigate({ to: redirect ?? '/' })
    return null
  }

  return (
    <AuthLayout tab="login">
      <AuthForm submitLabel="ログイン" pendingLabel="ログイン中…" onSubmit={handleSubmit}>
        <TextField
          label="メールアドレス"
          type="email"
          value={email}
          onChange={setEmail}
          autoComplete="email"
          placeholder="you@example.com"
        />
        <TextField
          label="パスワード"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          placeholder="••••••••"
        />
      </AuthForm>
    </AuthLayout>
  )
}
