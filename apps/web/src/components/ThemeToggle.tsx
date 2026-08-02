import { ClientOnly } from '@tanstack/react-router'

import { useTheme } from '../hooks/useTheme'
import { cx } from '../lib/cx'
import { THEME_CHOICES, type ThemeChoice } from '../lib/theme'

const LABELS: Record<ThemeChoice, string> = {
  light: '☀ ライト',
  dark: '☾ ダーク',
  system: '自動',
}

/**
 * The ライト / ダーク / 自動 switch from the settings screen.
 *
 * ClientOnly because the stored choice lives in localStorage: the server cannot
 * know which segment is selected, and rendering a guess would make React's
 * hydration disagree with the DOM. The fallback holds the row's height so the
 * header does not shift when the real control appears.
 */
export function ThemeToggle() {
  return (
    <ClientOnly fallback={<div className="h-7.5" aria-hidden="true" />}>
      <ThemeSwitch />
    </ClientOnly>
  )
}

function ThemeSwitch() {
  const { choice, select } = useTheme()

  return (
    // fieldset rather than a div with role="group": same semantics, and it is
    // the tag jsx-a11y/prefer-tag-over-role asks for.
    <fieldset className="flex overflow-hidden rounded-pill border border-hairline-strong text-xs">
      <legend className="sr-only">テーマ</legend>
      {THEME_CHOICES.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={choice === value}
          onClick={() => select(value)}
          className={cx(
            'px-3 py-1.5 font-medium',
            choice === value ? 'bg-accent text-on-accent' : 'text-ink-muted hover:opacity-70',
          )}
        >
          {LABELS[value]}
        </button>
      ))}
    </fieldset>
  )
}
