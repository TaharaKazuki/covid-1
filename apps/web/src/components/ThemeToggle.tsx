import { useEffect, useState } from 'react'

import { cx } from '../lib/cx'
import { applyTheme, readStoredTheme, THEME_CHOICES, type ThemeChoice } from '../lib/theme'

const LABELS: Record<ThemeChoice, string> = {
  light: '☀ ライト',
  dark: '☾ ダーク',
  system: '自動',
}

/**
 * The ライト / ダーク / 自動 switch from the settings screen.
 *
 * Renders nothing until mounted: the stored choice lives in localStorage, so
 * the server has no way to know which segment is selected, and rendering a
 * guess would make React's hydration disagree with the DOM.
 */
export function ThemeToggle() {
  const [choice, setChoice] = useState<ThemeChoice | null>(null)

  useEffect(() => {
    setChoice(readStoredTheme())
  }, [])

  // Follow the OS while on "自動".
  useEffect(() => {
    if (choice !== 'system') return

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const sync = () => applyTheme('system')
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [choice])

  if (choice === null) {
    return <div className="h-[30px]" aria-hidden="true" />
  }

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
          onClick={() => {
            setChoice(value)
            applyTheme(value)
          }}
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
