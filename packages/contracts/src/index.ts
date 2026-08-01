/**
 * Validation rules shared between the API and the forms.
 *
 * Deliberately plain values, not a schema object: the API describes them with
 * TypeBox (`t.String(PASSWORD_RULES)`) and the web app with valibot, and both
 * read the same numbers. A shared *schema* would work too but would put
 * TypeBox's validator in the client bundle — gzip 18.4 KB against valibot's
 * 1.9 KB, for two forms.
 *
 * This package has no dependencies on purpose. It is imported by the browser
 * bundle, and anything reachable from here would be shipped with it.
 */

/**
 * Better Auth's own limits, which it applies server-side. Passing them in
 * explicitly rather than relying on its defaults (8 / 128) is what makes this
 * file the single source: change a number here and both the server rule and
 * the form move together.
 */
export const PASSWORD_RULES = {
  minLength: 8,
  maxLength: 128,
} as const

/**
 * A client-side pre-check only.
 *
 * Better Auth validates the address with a hard-coded `z.email()` that it does
 * not expose for configuration, so unlike the password rules this one cannot be
 * fed into the server. Keep it *looser* than the server's: rejecting here what
 * the API would have accepted is a bug the user cannot work around, whereas
 * letting something through only costs a round trip and a server message.
 */
export const EMAIL_PATTERN = '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$'
