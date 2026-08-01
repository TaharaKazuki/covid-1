export interface AvatarProps {
  name: string
}

/** Initial-in-a-circle, as in the header of every signed-in screen. */
export function Avatar({ name }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-[30px] items-center justify-center rounded-full bg-surface-sunken text-xs font-bold text-accent"
    >
      {[...name][0] ?? '?'}
    </span>
  )
}
