/**
 * Starts the api and web dev servers together.
 *
 * `bun run --filter '*' dev` cannot be used here: --filter honours the
 * workspace dependency graph, and apps/web depends on apps/api, so web's dev
 * script would wait forever for api's (never-exiting) watch process.
 *
 * Each child runs its own package's `dev` script, so the commands stay defined
 * in one place (apps/*\/package.json). Output is line-prefixed, and the first
 * child to exit takes the whole group down.
 */
import { spawn, type ChildProcess } from 'node:child_process'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'

const RESET = '\x1b[0m'

const targets = [
  { name: 'api', color: '\x1b[36m', dir: 'apps/api' },
  { name: 'web', color: '\x1b[35m', dir: 'apps/web' },
]

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const children: ChildProcess[] = []
let shuttingDown = false

function shutdown(code: number) {
  if (shuttingDown) return
  shuttingDown = true
  for (const child of children) {
    // Negative pid signals the whole process group, so grandchildren (vite)
    // go down with the `bun run` wrapper instead of being orphaned.
    if (child.pid !== undefined) {
      try {
        process.kill(-child.pid, 'SIGTERM')
      } catch {
        child.kill('SIGTERM')
      }
    }
  }
  setTimeout(() => process.exit(code), 300)
}

for (const { name, color, dir } of targets) {
  const label = `${color}[${name}]${RESET}`
  const child = spawn('bun', ['run', 'dev'], {
    cwd: new URL(`${dir}/`, new URL('..', import.meta.url)),
    stdio: ['ignore', 'pipe', 'pipe'],
    // Own process group, so shutdown() can signal the whole tree.
    detached: true,
  })
  children.push(child)

  for (const stream of [child.stdout, child.stderr]) {
    if (!stream) continue
    createInterface({ input: stream }).on('line', (line) => console.log(`${label} ${line}`))
  }

  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.log(`${label} exited with code ${code ?? 0} — stopping the others`)
      shutdown(code ?? 1)
    }
  })
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => shutdown(0))
}

console.log(`starting ${targets.map((t) => t.name).join(' + ')} from ${rootDir}`)
