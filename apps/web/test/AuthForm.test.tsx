import { PASSWORD_RULES } from '@app/contracts'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { AuthForm, TextField } from '../src/components/AuthForm'
import {
  loginSchema,
  signupSchema,
  type LoginValues,
  type SignupValues,
} from '../src/lib/authSchemas'

/** The login form as the route assembles it, so the real schema is under test. */
function LoginHarness({ onSubmit }: { onSubmit: (values: LoginValues) => Promise<string | null> }) {
  return (
    <AuthForm
      schema={loginSchema}
      submitLabel="ログイン"
      pendingLabel="ログイン中…"
      onSubmit={onSubmit}
    >
      <TextField<LoginValues> name="email" label="メールアドレス" type="email" />
      <TextField<LoginValues> name="password" label="パスワード" type="password" />
    </AuthForm>
  )
}

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('メールアドレス'), 'a@example.com')
  await user.type(screen.getByLabelText('パスワード'), 'password123')
}

/*
 * Signup, whose password lengths and messages both derive from PASSWORD_RULES —
 * the same export that configures Better Auth. apps/api/test/auth.test.ts
 * asserts the same boundaries against the real endpoint, so the two sides
 * cannot drift apart without one of the two suites failing.
 */
function renderSignup(onSubmit: (values: SignupValues) => Promise<string | null>) {
  render(
    <AuthForm
      schema={signupSchema}
      submitLabel="登録する"
      pendingLabel="登録中…"
      onSubmit={onSubmit}
    >
      <TextField<SignupValues> name="name" label="名前" />
      <TextField<SignupValues> name="email" label="メールアドレス" type="email" />
      <TextField<SignupValues> name="password" label="パスワード" type="password" />
    </AuthForm>,
  )
}

async function fillSignup(user: ReturnType<typeof userEvent.setup>, password: string) {
  await user.type(screen.getByLabelText('名前'), '山田 太郎')
  await user.type(screen.getByLabelText('メールアドレス'), 'a@example.com')
  await user.type(screen.getByLabelText('パスワード'), password)
  await user.click(screen.getByRole('button', { name: '登録する' }))
}

describe('AuthForm', () => {
  // The heading now lives in AuthLayout (the ログイン / 新規登録 tabs), so the
  // form itself only owns the fields and the submit button.
  it('renders the submit label', () => {
    render(<LoginHarness onSubmit={async () => null} />)

    expect(screen.getByRole('button', { name: 'ログイン' })).toBeDefined()
  })

  it('hands the typed field values to onSubmit', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(values: LoginValues) => Promise<string | null>>(async () => null)
    render(<LoginHarness onSubmit={onSubmit} />)

    await fillValid(user)
    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    expect(onSubmit).toHaveBeenCalledWith({
      email: 'a@example.com',
      password: 'password123',
    })
  })

  it('surfaces the error message to assistive tech', async () => {
    const user = userEvent.setup()
    render(<LoginHarness onSubmit={async () => '失敗しました'} />)

    await fillValid(user)
    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    expect(await screen.findByRole('alert')).toBeDefined()
  })

  it('shows the message returned by onSubmit', async () => {
    const user = userEvent.setup()
    render(<LoginHarness onSubmit={async () => 'メールアドレスまたはパスワードが違います'} />)

    await fillValid(user)
    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    expect(await screen.findByText('メールアドレスまたはパスワードが違います')).toBeDefined()
  })

  it('shows no error when onSubmit succeeds', async () => {
    const user = userEvent.setup()
    render(<LoginHarness onSubmit={async () => null} />)

    await fillValid(user)
    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    expect(screen.queryByText(/違います/)).toBeNull()
  })

  it('disables the button and swaps the label while submitting', async () => {
    const user = userEvent.setup()
    // Definite assignment rather than a throwaway initial function: the Promise
    // executor runs synchronously, so `release` is always assigned before use.
    let release!: (value: string | null) => void
    const pending = new Promise<string | null>((resolve) => {
      release = resolve
    })

    render(<LoginHarness onSubmit={() => pending} />)

    await fillValid(user)
    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    const button = await screen.findByRole('button', { name: 'ログイン中…' })
    expect(button.hasAttribute('disabled')).toBe(true)

    release(null)
    expect(await screen.findByRole('button', { name: 'ログイン' })).toBeDefined()
  })

  it('does not submit the form natively', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(values: LoginValues) => Promise<string | null>>(async () => null)
    render(<LoginHarness onSubmit={onSubmit} />)

    await fillValid(user)
    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
  })
})

describe('validation', () => {
  it('blocks submission and reports empty fields in Japanese', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(values: LoginValues) => Promise<string | null>>(async () => null)
    render(<LoginHarness onSubmit={onSubmit} />)

    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    expect(await screen.findByText('メールアドレスを入力してください')).toBeDefined()
    expect(screen.getByText('パスワードを入力してください')).toBeDefined()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('rejects a malformed email address', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(values: LoginValues) => Promise<string | null>>(async () => null)
    render(<LoginHarness onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('メールアドレス'), 'not-an-email')
    await user.type(screen.getByLabelText('パスワード'), 'password123')
    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    expect(await screen.findByText('メールアドレスの形式が正しくありません')).toBeDefined()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('rejects a password one character below the shared minimum', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(values: SignupValues) => Promise<string | null>>(async () => null)
    renderSignup(onSubmit)

    await fillSignup(user, 'a'.repeat(PASSWORD_RULES.minLength - 1))

    expect(
      await screen.findByText(`パスワードは${PASSWORD_RULES.minLength}文字以上で入力してください`),
    ).toBeDefined()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('rejects a password one character above the shared maximum', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(values: SignupValues) => Promise<string | null>>(async () => null)
    renderSignup(onSubmit)

    await fillSignup(user, 'a'.repeat(PASSWORD_RULES.maxLength + 1))

    expect(
      await screen.findByText(`パスワードは${PASSWORD_RULES.maxLength}文字以内で入力してください`),
    ).toBeDefined()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('accepts a password exactly at the shared minimum', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<(values: SignupValues) => Promise<string | null>>(async () => null)
    renderSignup(onSubmit)

    await fillSignup(user, 'a'.repeat(PASSWORD_RULES.minLength))

    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('clears the message once the field is corrected', async () => {
    const user = userEvent.setup()
    render(<LoginHarness onSubmit={async () => null} />)

    await user.click(screen.getByRole('button', { name: 'ログイン' }))
    expect(await screen.findByText('メールアドレスを入力してください')).toBeDefined()

    await user.type(screen.getByLabelText('メールアドレス'), 'a@example.com')

    expect(screen.queryByText('メールアドレスを入力してください')).toBeNull()
  })
})

describe('TextField', () => {
  it('wires the label to the input and marks it required', () => {
    render(<LoginHarness onSubmit={async () => null} />)

    const input = screen.getByLabelText('メールアドレス') as HTMLInputElement
    expect(input.required).toBe(true)
    expect(input.type).toBe('email')
    // register() supplies the name, which is what the uncontrolled read uses.
    expect(input.name).toBe('email')
  })

  it('points the input at its message when invalid', async () => {
    const user = userEvent.setup()
    render(<LoginHarness onSubmit={async () => null} />)

    const input = screen.getByLabelText('メールアドレス')
    expect(input.getAttribute('aria-invalid')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    await screen.findByText('メールアドレスを入力してください')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    const describedBy = input.getAttribute('aria-describedby')
    expect(describedBy).not.toBeNull()
    expect(document.getElementById(describedBy!)?.textContent).toBe(
      'メールアドレスを入力してください',
    )
  })
})
