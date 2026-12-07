/** Live-mode gate: the real hook + event stream against a fake gateway. */

import { chromium } from '/home/decrux/Code/rf-studio/node_modules/playwright-core/index.mjs'

const chrome = '/home/decrux/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome'
const base = process.argv[2] || 'http://127.0.0.1:4177'

const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', error => errors.push(String(error)))
page.on('console', message => {
  if (message.type() === 'error' && !message.text().includes('favicon') && !message.text().includes('404')) errors.push(message.text())
})

await page.goto(`${base}/index.html?live=1&theme=dark&chrome=0`, { waitUntil: 'networkidle' })
await page.waitForFunction(() => Boolean(window.__liveDone), { timeout: 8000 }).catch(() => {})

const result = await page.evaluate(() => window.__liveDone || { text: '', calls: [], card: false })

const has = text => result.text.includes(text)
const call = (method, predicate = () => true) => result.calls.find(item => item.method === method && predicate(item.params))

let failed = 0
const assert = (label, ok, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`)
  if (!ok) failed += 1
}

assert('card mounted in live mode', result.card)
assert('seeded history rendered', has('Ship the floating bot window'))
assert('seeded assistant text rendered', has('Wiring the floating pane first'))
assert('seeded tool row rendered', has('pane-shell/tree/renderer/floating-panes.tsx'))
assert('streamed deltas rendered', has('floating above the workspace'))
assert('interim segment rendered', has('All gates passed.'))
assert('tool completion summary rendered', has('12 passed'))
assert('plan strip rendered while working', result.plan.includes('1/2') && result.plan.includes('Run the gates'), result.plan)
assert('history RPC used the runtime id', Boolean(call('session.history', p => p.session_id === 'rt-live')))
assert('composer was offered the send first', Boolean(call('composer.submit', p => p.text === 'Run the final gate')))
assert('prompt.submit fallback carried the session', Boolean(call('prompt.submit', p => p.session_id === 'rt-live' && p.text === 'Run the final gate' && p.surface === 'hud')))
assert('optimistic user message rendered', has('Run the final gate'))
assert('no page errors', errors.length === 0, errors.slice(0, 2).join(' | '))

await page.screenshot({ path: 'tests/harness/shots/live-mode.png' })
await browser.close()

console.log(failed === 0 ? '\nlive mode: all checks passed' : `\nlive mode: ${failed} failed`)
process.exitCode = failed === 0 ? 0 : 1
