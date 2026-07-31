import { globalStyle } from '@vanilla-extract/css'
import { vars } from './theme.css'

/** Element defaults and reset. Tokens live in theme.css.ts. */

globalStyle('*, *::before, *::after', {
  boxSizing: 'border-box',
})

globalStyle('body, h1, h2, h3, p, dl, dd, figure', {
  margin: 0,
})

globalStyle('body', {
  fontFamily: vars.font.body,
  color: vars.color.text,
  backgroundColor: vars.color.bg,
  lineHeight: 1.6,
  WebkitFontSmoothing: 'antialiased',
})

globalStyle('h1, h2, h3', {
  lineHeight: 1.25,
})

globalStyle('h1', {
  fontSize: '1.5rem',
})

globalStyle('a', {
  color: vars.color.link,
})

globalStyle('button, input', {
  font: 'inherit',
})
