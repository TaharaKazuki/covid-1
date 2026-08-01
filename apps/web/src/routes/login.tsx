import { signInBody, type SignInBody } from '@app/contracts'
import { createFileRoute, useRouter } from '@tanstack/react-router'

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

  async function handleSubmit(values: SignInBody) {
    const { error } = await authClient.signIn.email(values)
    if (error) return 'メールアドレスまたはパスワードが違います'

    // Pull the new session into the root route context before navigating.
    await router.invalidate()
    await router.navigate({ to: redirect ?? '/' })
    return null
  }

  return (
    <AuthLayout tab="login">
      <AuthForm
        schema={signInBody}
        submitLabel="ログイン"
        pendingLabel="ログイン中…"
        onSubmit={handleSubmit}
      >
        <TextField<SignInBody>
          name="email"
          label="メールアドレス"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
        />
        <TextField<SignInBody>
          name="password"
          label="パスワード"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
        />
      </AuthForm>
    </AuthLayout>
  )
}
