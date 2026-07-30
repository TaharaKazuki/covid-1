import { useState } from 'react'
import styles from './AuthForm.module.css'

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
    <main className={styles.main}>
      <h1>{title}</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        {children}
        {error ? <p className={styles.error}>{error}</p> : null}
        <button type="submit" className={styles.submit} disabled={submitting}>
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
    <label className={styles.field}>
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        minLength={minLength}
        autoComplete={autoComplete}
        className={styles.input}
      />
    </label>
  )
}
