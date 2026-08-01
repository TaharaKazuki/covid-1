/**
 * Joins class names, dropping falsy entries.
 *
 * Deliberately not `clsx`/`tailwind-merge`: the components here pick one
 * variant string per prop rather than layering conflicting utilities, so there
 * is nothing to de-duplicate.
 */
export function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}
