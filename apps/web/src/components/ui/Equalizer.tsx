import { cx } from '../../lib/cx'

/**
 * The bar graphic that stands in for audio, which is what the product is
 * really about. Decorative only.
 *
 * `panel` fills its container with the four accent hues — the artwork behind
 * the auth panel. `inline` is the monochrome accent version the home hero uses,
 * with fixed-width bars rather than stretched ones.
 */
const HEIGHTS = [
  'h-[30%]',
  'h-[55%]',
  'h-[85%]',
  'h-full',
  'h-[70%]',
  'h-[90%]',
  'h-[45%]',
  'h-[65%]',
  'h-[35%]',
  'h-[50%]',
]

const WAVES = ['bg-wave-1', 'bg-wave-2', 'bg-wave-3', 'bg-wave-4']

export interface EqualizerProps {
  variant?: 'panel' | 'inline'
  className?: string
}

export function Equalizer({ variant = 'panel', className }: EqualizerProps) {
  const panel = variant === 'panel'

  return (
    <div
      aria-hidden="true"
      className={cx('flex items-end', panel ? 'gap-2.5' : 'gap-1', className)}
    >
      {HEIGHTS.map((height, i) => (
        <span
          key={i}
          className={cx(height, panel ? `flex-1 ${WAVES[i % WAVES.length]}` : 'w-1.5 bg-accent')}
        />
      ))}
    </div>
  )
}
