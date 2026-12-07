/**
 * Registration gate: bundle the REAL plugin against the stub SDK and run its
 * `register(ctx)` with a host-shaped context. Catches the failure class the
 * preview cannot — a pane/palette that never registers, a double toast, or a
 * show/hide that leaks the pane.
 */

import { build } from '/home/decrux/.hermes/hermes-agent/apps/desktop/node_modules/esbuild/lib/main.js'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const nm = '/home/decrux/.hermes/hermes-agent/apps/desktop/node_modules'

// Minimal DOM: register() installs one <style> and stamps the build.
class Node {
  constructor() {
    this.children = []
    this.dataset = {}
    this.id = ''
    this.textContent = ''
  }
  appendChild(child) {
    this.children.push(child)
    return child
  }
  remove() {
    this.children = []
  }
}

const head = new Node()
const rootNode = new Node()
rootNode.dataset = {}
head.appendChild = child => {
  head.children.push(child)
  return child
}
globalThis.document = {
  head,
  documentElement: rootNode,
  createElement: () => new Node(),
  getElementById: id => head.children.find(child => child.id === id) || null
}
globalThis.window = { innerWidth: 1440, innerHeight: 900, setTimeout, clearTimeout, setInterval, clearInterval }

await mkdir(path.join(root, 'tests/registration'), { recursive: true })

await build({
  entryPoints: [path.join(root, 'src/index.jsx')],
  outfile: path.join(root, 'tests/registration/bundle.mjs'),
  bundle: true,
  format: 'esm',
  platform: 'node',
  jsx: 'automatic',
  alias: {
    '@hermes/plugin-sdk': path.join(root, 'tests/stubs/sdk.jsx'),
    react: path.join(nm, 'react/index.js'),
    'react/jsx-runtime': path.join(nm, 'react/jsx-runtime.js')
  },
  logLevel: 'silent'
})

const plugin = (await import(pathToFileURL(path.join(root, 'tests/registration/bundle.mjs')).href + `?t=${Date.now()}`)).default

const contributions = []
const storage = new Map()
const disposers = []
const toasts = []
const listeners = new Map()

const onEvent = (type, fn) => {
  listeners.set(type, [...(listeners.get(type) || []), fn])

  return () => {
    listeners.set(type, (listeners.get(type) || []).filter(item => item !== fn))
  }
}

const emit = (type, payload = {}, sessionId = 'rt-auto') => {
  for (const fn of listeners.get(type) || []) {
    fn({ type, session_id: sessionId, payload })
  }
}

const ctx = {
  register: contribution => {
    contributions.push(contribution)
    let live = true
    const dispose = () => {
      if (!live) return
      live = false
      const index = contributions.indexOf(contribution)
      if (index >= 0) contributions.splice(index, 1)
    }
    disposers.push(dispose)
    return dispose
  },
  registerMany: list => list.map(item => ctx.register(item)),
  onDispose: fn => disposers.push(fn),
  onEvent,
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  storage: {
    get: (key, fallback) => (storage.has(key) ? storage.get(key) : fallback),
    set: (key, value) => storage.set(key, value),
    remove: key => storage.delete(key)
  }
}

// The stub host records notifications so the test can count them. The bundle
// runs the same stub module the alias points at, exposed as a singleton.
const host = globalThis.__stubHost
const originalNotify = host.notify
host.notify = input => {
  toasts.push(input)
  return 'toast'
}

let failed = 0
function assert(label, ok, detail) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`)
  if (!ok) failed += 1
}

assert('plugin exports an id', plugin?.id === 'halo', plugin?.id)
assert('register is callable', typeof plugin?.register === 'function')

plugin.register(ctx)

const pane = () => contributions.find(item => item.area === 'panes' && item.data?.placement === 'floating')
const palette = () => contributions.find(item => item.area === 'palette')

assert('pane registered as floating', Boolean(pane()), JSON.stringify(pane()?.data || null))
assert('pane has a stable id', pane()?.id === 'window', pane()?.id)
assert('palette row registered', Boolean(palette()) && typeof palette().data.run === 'function')
assert('one-time toast fired', toasts.length === 1, `${toasts.length}`)
assert('announcement persisted', storage.get('announced-v2') === true)
assert('style installed', head.children.some(child => child.id === 'halo-styles'))

// A second register must not re-announce (storage is scoped and persistent).
contributions.length = 0
plugin.register(ctx)
assert('second register does not re-toast', toasts.length === 1, `${toasts.length}`)

// Hide via the palette row toggles the pane off, show brings it back.
const row = contributions.find(item => item.area === 'palette')
row.data.run()
assert('toggle hides the pane', !pane())
row.data.run()
assert('toggle shows the pane', Boolean(pane()))
assert('hidden flag cleared', storage.get('hidden') === false)

// The pop-out rule lives at plugin level, so it still fires while hidden.
const hideNow = () => {
  if (pane()) {
    row.data.run()
  }
}

host.state.focusedSessionId.set('rt-auto')
hideNow()
assert('auto-pop starts from a hidden window', !pane())
emit('tool.start', { name: 'computer_use' })
assert('a screen tool auto-shows the pane', Boolean(pane()))

// A terminal (or any non-screen) tool must never take the window.
hideNow()
emit('tool.start', { name: 'terminal' })
assert('a non-screen tool does not pop the window', !pane())

// Another bot's screen tool is not this bot's work.
host.state.focusedSessionId.set('someone-else')
hideNow()
emit('tool.start', { name: 'computer_use' })
assert('another session does not pop the window', !pane())
host.state.focusedSessionId.set('rt-auto')

// The build stamp is exposed for diagnosis.
assert('window.__halo exposes the build', Boolean(globalThis.window.__halo?.build), globalThis.window.__halo?.build)

host.notify = originalNotify
console.log(failed === 0 ? '\nregistration: all checks passed' : `\nregistration: ${failed} failed`)
process.exitCode = failed === 0 ? 0 : 1
