import { style } from '@vanilla-extract/css'
import { vars } from '../styles/theme.css'

export const main = style({
  maxWidth: vars.width.form,
  margin: `${vars.space[12]} auto`,
  padding: `0 ${vars.space[4]}`,
})

export const form = style({
  display: 'grid',
  gap: vars.space[3],
  marginTop: vars.space[4],
})

export const error = style({
  color: vars.color.danger,
})

export const field = style({
  display: 'grid',
  gap: vars.space[1],
})

export const input = style({
  width: '100%',
  padding: vars.space[2],
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius,
})

export const submit = style({
  padding: `${vars.space[2]} ${vars.space[4]}`,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius,
  cursor: 'pointer',

  ':disabled': {
    cursor: 'progress',
    opacity: 0.6,
  },
})
