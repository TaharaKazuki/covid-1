/**
 * Points git at the tracked .githooks directory.
 *
 * Using core.hooksPath keeps the hooks in version control with no extra
 * dependency (husky / lefthook). Runs on postinstall; safe to re-run.
 */
const HOOKS_PATH = '.githooks'

const root = new URL('..', import.meta.url)

// Not a git checkout (e.g. a tarball or a Docker build context) — nothing to do.
const isRepo =
  (await Bun.file(new URL('.git', root)).exists()) ||
  (await Bun.$`git rev-parse --git-dir`.cwd(root.pathname).quiet().nothrow()).exitCode === 0

if (!isRepo) {
  console.log('[setup-hooks] not a git repository — skipping')
  process.exit(0)
}

const current = (
  await Bun.$`git config --get core.hooksPath`.cwd(root.pathname).quiet().nothrow()
).stdout
  .toString()
  .trim()

if (current === HOOKS_PATH) {
  console.log(`[setup-hooks] core.hooksPath already set to ${HOOKS_PATH}`)
  process.exit(0)
}

await Bun.$`git config core.hooksPath ${HOOKS_PATH}`.cwd(root.pathname).quiet()
console.log(`[setup-hooks] core.hooksPath set to ${HOOKS_PATH}`)
