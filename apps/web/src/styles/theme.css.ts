import { createGlobalTheme } from '@vanilla-extract/css'

/**
 * Design tokens. `createGlobalTheme` emits the same CSS custom properties the
 * hand-written global.css used to declare, but the object it returns is typed —
 * referencing a token that does not exist is a compile error, and the editor
 * completes and jumps to the definition.
 */
export const vars = createGlobalTheme(':root', {
  color: {
    text: '#1a1a1a',
    textMuted: '#5c5c5c',
    bg: '#ffffff',
    border: '#dddddd',
    link: '#1d4ed8',
    danger: '#c62828',
  },
  space: {
    1: '0.25rem',
    2: '0.5rem',
    3: '0.75rem',
    4: '1rem',
    6: '1.5rem',
    12: '3rem',
    16: '4rem',
  },
  width: {
    page: '40rem',
    form: '22.5rem',
  },
  radius: '0.25rem',
  font: {
    body: "system-ui, -apple-system, 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', sans-serif",
  },
})
