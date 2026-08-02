import { useEffect, useState } from 'react'

import { applyTheme, readStoredTheme, type ThemeChoice } from '../lib/theme'

/**
 * The current ライト / ダーク / 自動 choice, and a setter that applies it.
 *
 * Must be rendered inside `<ClientOnly>`: the initial state reads localStorage
 * during render, which is only safe because ClientOnly does not mount its
 * children until after hydration. That is what lets this hook skip the usual
 * "null until an effect fills it in" dance.
 */
export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>(readStoredTheme)

  // While on 自動 the OS is the source of truth, so follow it as it changes.
  useEffect(() => {
    if (choice !== 'system') return

    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const sync = () => applyTheme('system')
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [choice])

  function select(value: ThemeChoice) {
    setChoice(value)
    applyTheme(value)
  }

  return { choice, select }
}
