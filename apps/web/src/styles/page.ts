/**
 * Shared page layout classes, used by the content routes and the error states.
 *
 * Plain constants rather than `@apply`: Tailwind v4 discourages `@apply`, and
 * keeping the utilities here means they still sort, autocomplete and show their
 * CSS on hover at the point of use.
 */
export const PAGE = 'mx-auto my-16 max-w-page px-4'

export const LEAD = 'mt-2 text-ink-muted'
