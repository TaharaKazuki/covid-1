import { valibotResolver } from '@hookform/resolvers/valibot'
import { useHydrated } from '@tanstack/react-router'
import { useId, useState, type ReactNode } from 'react'
import { FormProvider, useFormContext, useForm, type FieldValues, type Path } from 'react-hook-form'
import type { GenericSchema } from 'valibot'

import { cx } from '../lib/cx'
import { Button } from './ui/Button'

/**
 * Shared shell for the login / signup forms, which were otherwise
 * line-for-line copies of each other.
 *
 * No heading of its own: `AuthLayout` renders the ログイン / 新規登録 tabs above
 * it, which is what the design uses as the heading.
 *
 * Fields are uncontrolled (React Hook Form's `register`), which is what makes
 * the form survive being used before hydration finishes — see the note on
 * `defaultValues` below and #23.
 */
export interface AuthFormProps<TValues extends FieldValues> {
  schema: GenericSchema<TValues, TValues>
  submitLabel: string
  pendingLabel: string
  /** Returns an error message to display, or null on success. */
  onSubmit: (values: TValues) => Promise<string | null>
  children: ReactNode
}

export function AuthForm<TValues extends FieldValues>({
  schema,
  submitLabel,
  pendingLabel,
  onSubmit,
  children,
}: AuthFormProps<TValues>) {
  const [error, setError] = useState<string | null>(null)
  const hydrated = useHydrated()

  /*
   * Deliberately no `defaultValues`. React Hook Form's mount path
   * (`updateValidAndValue`) writes any default it finds straight onto the DOM
   * node, so `{ email: '' }` would erase whatever the user typed before
   * hydration — the exact bug this form is meant to fix. With no default it
   * takes the other branch and *reads* the node instead.
   */
  const form = useForm<TValues>({
    resolver: valibotResolver(schema),
    // Wait for a first blur before nagging, then correct as the user types.
    mode: 'onTouched',
  })

  const submit = form.handleSubmit(async (values) => {
    setError(null)
    setError(await onSubmit(values))
  })

  const { isSubmitting } = form.formState

  return (
    <FormProvider {...form}>
      {/* noValidate: valibot owns validation, so the browser's own bubbles
          (untranslated, differently worded) would only compete with it. */}
      <form onSubmit={submit} noValidate className="grid gap-5">
        {children}
        {error ? (
          <p role="alert" className="text-sm text-wave-3">
            {error}
          </p>
        ) : null}
        {/* Disabled until hydrated: a click on a form React has not wired up
            yet performs a *native* submit, which reloads the page and throws
            the input away. Playwright and real users both simply wait. */}
        <Button type="submit" block disabled={!hydrated || isSubmitting} className="mt-2">
          {isSubmitting ? pendingLabel : submitLabel}
        </Button>
      </form>
    </FormProvider>
  )
}

export interface TextFieldProps<TValues extends FieldValues> {
  name: Path<TValues>
  label: string
  type?: 'text' | 'email' | 'password'
  autoComplete?: string
  placeholder?: string
  /** Rendered opposite the label, as the design does for the password field. */
  action?: ReactNode
}

/**
 * Registers itself with the enclosing `AuthForm`, so the call site passes a
 * field name instead of wiring up value/onChange.
 *
 * The type argument is explicit at the call site (`<TextField<SignInBody>`)
 * because there is no prop TypeScript could infer it from; the payoff is that
 * a mistyped `name` fails to compile.
 */
export function TextField<TValues extends FieldValues>({
  name,
  label,
  type = 'text',
  autoComplete,
  placeholder,
  action,
}: TextFieldProps<TValues>) {
  const id = useId()
  const errorId = `${id}-error`
  const { register, formState } = useFormContext<TValues>()

  const message = formState.errors[name]?.message
  const error = typeof message === 'string' ? message : undefined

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
        // `required` is for assistive tech only (noValidate switches off the
        // browser's enforcement); valibot is what actually rejects empties.
        required
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...register(name)}
        className={cx(
          'w-full rounded-lg border bg-surface px-4 py-3.5 text-sm',
          'text-ink outline-none placeholder:text-ink-subtle',
          'focus-visible:border-accent focus-visible:ring-1 focus-visible:ring-accent',
          error ? 'border-wave-3' : 'border-hairline-strong',
        )}
      />
      {error ? (
        <p id={errorId} className="text-[13px] text-wave-3">
          {error}
        </p>
      ) : null}
    </div>
  )
}
