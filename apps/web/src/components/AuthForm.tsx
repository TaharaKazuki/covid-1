import { useId, useState, type ReactNode } from 'react'

import { cx } from '../lib/cx'
import { Button } from './ui/Button'

/**
 * Shared shell for the login / signup forms, which were otherwise
 * line-for-line copies of each other.
 *
 * No heading of its own: `AuthLayout` renders the ログイン / 新規登録 tabs above
 * it, which is what the design uses as the heading.
 */
export interface AuthFormProps {
  submitLabel: string
  pendingLabel: string
  /** Returns an error message to display, or null on success. */
  onSubmit: () => Promise<string | null>
  children: ReactNode
}

export function AuthForm({ submitLabel, pendingLabel, onSubmit, children }: AuthFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Not React.FormEvent: @types/react 19 deprecates it ("FormEvent doesn't
  // actually exist") and points at SyntheticEvent for submit handlers.
  async function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      setError(await onSubmit())
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      {children}
      {error ? (
        <p role="alert" className="text-sm text-wave-3">
          {error}
        </p>
      ) : null}
      <Button type="submit" block disabled={submitting} className="mt-2">
        {submitting ? pendingLabel : submitLabel}
      </Button>
    </form>
  )
}

export interface TextFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'email' | 'password'
  minLength?: number
  autoComplete?: string
  placeholder?: string
  /** Rendered opposite the label, as the design does for the password field. */
  action?: ReactNode
}

export function TextField({
  label,
  value,
  onChange,
  type = 'text',
  minLength,
  autoComplete,
  placeholder,
  action,
}: TextFieldProps) {
  const id = useId()

  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-[13px] font-medium text-ink-muted">
          {label}
        </label>
        {action}
      </div>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        minLength={minLength}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className={cx(
          'w-full rounded-lg border border-hairline-strong bg-surface px-4 py-3.5 text-sm',
          'text-ink outline-none placeholder:text-ink-subtle',
          'focus-visible:border-accent focus-visible:ring-1 focus-visible:ring-accent',
        )}
      />
    </div>
  )
}
