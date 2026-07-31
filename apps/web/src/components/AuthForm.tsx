import { useState } from 'react'

/**
 * Shared shell for the login / signup forms, which were otherwise
 * line-for-line copies of each other.
 *
 * Only the submit lifecycle (pending flag + error message) is shared; each page
 * still owns its own fields and its own submit call.
 */
export interface AuthFormProps {
  title: string
  submitLabel: string
  pendingLabel: string
  /** Returns an error message to display, or null on success. */
  onSubmit: () => Promise<string | null>
  children: React.ReactNode
}

export function AuthForm({ title, submitLabel, pendingLabel, onSubmit, children }: AuthFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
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
    <main className="mx-auto my-12 max-w-form px-4">
      <h1>{title}</h1>
      <form onSubmit={handleSubmit} className="mt-4 grid gap-3">
        {children}
        {error ? <p className="text-danger">{error}</p> : null}
        <button
          type="submit"
          className="cursor-pointer rounded-sm border border-hairline px-4 py-2 disabled:cursor-progress disabled:opacity-60"
          disabled={submitting}
        >
          {submitting ? pendingLabel : submitLabel}
        </button>
      </form>
    </main>
  )
}

export interface TextFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'email' | 'password'
  minLength?: number
  autoComplete?: string
}

export function TextField({
  label,
  value,
  onChange,
  type = 'text',
  minLength,
  autoComplete,
}: TextFieldProps) {
  return (
    <label className="grid gap-1">
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        minLength={minLength}
        autoComplete={autoComplete}
        className="w-full rounded-sm border border-hairline p-2"
      />
    </label>
  )
}
