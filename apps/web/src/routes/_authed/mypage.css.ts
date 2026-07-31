import { globalStyle, style } from '@vanilla-extract/css'
import { vars } from '../../styles/theme.css'

export const details = style({
  display: 'grid',
  gridTemplateColumns: 'auto 1fr',
  gap: `${vars.space[2]} ${vars.space[4]}`,
  margin: `${vars.space[6]} 0`,
})

// Targets the <dt> children rather than adding a class to each one.
globalStyle(`${details} dt`, {
  color: vars.color.textMuted,
})
