import { style } from '@vanilla-extract/css'
import { vars } from '../styles/theme.css'

export const header = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: `${vars.space[3]} ${vars.space[4]}`,
  borderBottom: `1px solid ${vars.color.border}`,
})

export const brand = style({
  fontWeight: 'bold',
  textDecoration: 'none',
  color: 'inherit',
})

export const nav = style({
  display: 'flex',
  gap: vars.space[3],
  alignItems: 'center',
})
