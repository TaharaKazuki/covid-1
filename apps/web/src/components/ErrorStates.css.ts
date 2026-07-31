import { style } from '@vanilla-extract/css'
import { vars } from '../styles/theme.css'

/** Dev-only error detail. */
export const detail = style({
  whiteSpace: 'pre-wrap',
  color: vars.color.danger,
  margin: `${vars.space[4]} 0`,
  fontSize: '0.85rem',
})
