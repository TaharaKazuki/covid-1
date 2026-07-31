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
    <main style={{ maxWidth: 360, margin: '3rem auto', padding: '0 1rem' }}>
      <h1>{title}</h1>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.75rem' }}>
        {children}
        {error ? <p style={{ color: 'crimson' }}>{error}</p> : null}
        <button type="submit" disabled={submitting}>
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
    <label>
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        minLength={minLength}
        autoComplete={autoComplete}
        style={{ width: '100%' }}
      />
    </label>
  )
}
