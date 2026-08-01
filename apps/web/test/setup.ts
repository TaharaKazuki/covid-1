import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

/**
 * jsdom does not implement matchMedia, and the theme switcher reads it to
 * follow the OS setting. Without this stub any component rendering ThemeToggle
 * throws during its effect.
 *
 * Plain no-ops rather than vi.fn(): nothing asserts on these calls, so there is
 * no reason to make them spies. Reports "light" so tests see the default theme.
 */
if (!window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList
}

afterEach(() => {
  cleanup()
})
