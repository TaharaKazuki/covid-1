/**
 * Shared page layout classes, used by the content routes and the error states.
 *
 * Plain constants rather than `@apply`: Tailwind v4 discourages `@apply`, and
 * keeping the utilities here means they still sort, autocomplete and show their
 * CSS on hover at the point of use.
 */
export const PAGE = 'mx-auto w-full max-w-page px-6 py-16 md:px-14'

export const LEAD = 'mt-4 leading-[1.9] text-ink-muted'

/** Editorial headline — the serif face carries the design's tone. */
export const HEADLINE = 'font-display text-3xl font-bold md:text-[40px] md:leading-[1.4]'

/** Small caps-ish label above a headline ("2026年7月30日(木)朝刊"). */
export const EYEBROW = 'text-[13px] font-medium tracking-[0.1em] text-ink-subtle'
