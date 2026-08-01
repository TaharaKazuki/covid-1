import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { AuthForm, TextField } from '../src/components/AuthForm'

function Harness({ onSubmit }: { onSubmit: () => Promise<string | null> }) {
  const [value, setValue] = useState('')

  return (
    <AuthForm submitLabel="ログイン" pendingLabel="ログイン中…" onSubmit={onSubmit}>
      <TextField label="メールアドレス" type="email" value={value} onChange={setValue} />
    </AuthForm>
  )
}

describe('AuthForm', () => {
  // The heading now lives in AuthLayout (the ログイン / 新規登録 tabs), so the
  // form itself only owns the fields and the submit button.
  it('renders the submit label', () => {
    render(<Harness onSubmit={async () => null} />)

    expect(screen.getByRole('button', { name: 'ログイン' })).toBeDefined()
  })

  it('surfaces the error message to assistive tech', async () => {
    const user = userEvent.setup()
    render(<Harness onSubmit={async () => '失敗しました'} />)

    await user.type(screen.getByLabelText('メールアドレス'), 'a@example.com')
    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    expect(await screen.findByRole('alert')).toBeDefined()
  })

  it('shows the message returned by onSubmit', async () => {
    const user = userEvent.setup()
    render(<Harness onSubmit={async () => 'メールアドレスまたはパスワードが違います'} />)

    await user.type(screen.getByLabelText('メールアドレス'), 'a@example.com')
    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    expect(await screen.findByText('メールアドレスまたはパスワードが違います')).toBeDefined()
  })

  it('shows no error when onSubmit succeeds', async () => {
    const user = userEvent.setup()
    render(<Harness onSubmit={async () => null} />)

    await user.type(screen.getByLabelText('メールアドレス'), 'a@example.com')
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

    render(<Harness onSubmit={() => pending} />)

    await user.type(screen.getByLabelText('メールアドレス'), 'a@example.com')
    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    const button = await screen.findByRole('button', { name: 'ログイン中…' })
    expect(button.hasAttribute('disabled')).toBe(true)

    release(null)
    expect(await screen.findByRole('button', { name: 'ログイン' })).toBeDefined()
  })

  it('does not submit the form natively', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn<() => Promise<string | null>>(async () => null)
    render(<Harness onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('メールアドレス'), 'a@example.com')
    await user.click(screen.getByRole('button', { name: 'ログイン' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
  })
})

describe('TextField', () => {
  it('marks the input required and wires the label', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn<(value: string) => void>()
    render(<TextField label="名前" value="" onChange={onChange} />)

    const input = screen.getByLabelText('名前') as HTMLInputElement
    expect(input.required).toBe(true)

    await user.type(input, 'あ')
    expect(onChange).toHaveBeenCalledWith('あ')
  })

  it('applies type and minLength', () => {
    render(
      <TextField label="パスワード" type="password" minLength={8} value="" onChange={() => {}} />,
    )

    const input = screen.getByLabelText('パスワード') as HTMLInputElement
    expect(input.type).toBe('password')
    expect(input.minLength).toBe(8)
  })
})
