import { style } from '@vanilla-extract/css'
import { vars } from './theme.css'

/** Shared page container, used by the content routes and the error states. */
export const page = style({
  maxWidth: vars.width.page,
  margin: `${vars.space[16]} auto`,
  padding: `0 ${vars.space[4]}`,
})

export const lead = style({
  color: vars.color.textMuted,
  marginTop: vars.space[2],
})
