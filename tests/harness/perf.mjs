/**
 * Performance gate: prove the screen feed repaints only its own subtree.
 *
 * Before v2.1 the frame feed lived in HaloView, so every 900 ms screen grab
 * re-rendered the entire card (header + tabs + transcript). The feed now lives
 * in ScreenPanel and publishes to a cache atom for the collapsed monitor.
 */

import { chromium, chrome } from './playwright.mjs'

const base = process.argv[2] || 'http://127.0.0.1:4177'
const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', error => errors.push(String(error)))

await page.goto(`${base}/index.html?state=working&tab=screen&theme=dark&chrome=0`, {
  waitUntil: 'networkidle'
})
await page.waitForSelector('.halo-screen-img')
await page.waitForTimeout(1400)

const counts = () => page.evaluate(() => ({ ...(window.__HALO_COUNTS__ || {}) }))
const before = await counts()
await page.waitForTimeout(3000)
const after = await counts()

const delta = key => (after[key] || 0) - (before[key] || 0)
const cardDelta = delta('card')
const screenDelta = delta('screen')

console.log('render counts', JSON.stringify({ before, after, cardDelta, screenDelta }))

const tabSwitch = await page.evaluate(async () => {
  const button = [...document.querySelectorAll('.halo-tab')].find(el => el.innerText.trim() === 'Chat')
  const start = performance.now()
  button?.click()
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  return Math.round((performance.now() - start) * 10) / 10
})

console.log('tab switch to active paint:', `${tabSwitch} ms`)

let failed = false
const assert = (label, ok, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`)
  if (!ok) {
    failed = true
    process.exitCode = 1
  }
}

assert('screen frames repaint the screen panel', screenDelta >= 3, `${screenDelta} screen renders / 3 s`)
assert('screen frames do not re-render the card', cardDelta <= 1, `${cardDelta} card renders / 3 s`)
assert('tab switch paints within one frame budget', tabSwitch < 120, `${tabSwitch} ms`)
assert('no page errors', errors.length === 0, errors.join(' | '))

await browser.close()
if (failed) process.exitCode = 1
