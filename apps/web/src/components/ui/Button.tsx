import type { ButtonHTMLAttributes } from 'react'

import { cx } from '../../lib/cx'

export type ButtonVariant = 'primary' | 'outline' | 'ghost'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  /** Stretches to the container, as the auth forms do. */
  block?: boolean
}

const BASE =
  'inline-flex items-center justify-center gap-2.5 rounded-pill font-body font-bold ' +
  'transition-opacity disabled:cursor-progress disabled:opacity-60'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent px-8 py-4 text-[15px] hover:opacity-90',
  outline:
    'border border-hairline-strong bg-surface px-8 py-3.5 text-sm font-medium hover:opacity-80',
  ghost: 'px-4 py-2 text-sm font-medium text-ink-muted hover:opacity-70',
}

export function Button({ variant = 'primary', block, className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={cx(BASE, VARIANTS[variant], block && 'w-full', className)}
    />
  )
}
