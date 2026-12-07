/** Exercise the real gestures: drag, resize, compact/expand, focus, send. */

import { chromium, chrome } from './playwright.mjs'

const base = process.argv[2] || 'http://127.0.0.1:4177'

const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', error => errors.push(String(error)))
page.on('console', message => {
  if (message.type() === 'error' && !message.text().includes('favicon')) errors.push(message.text())
})

await page.goto(`${base}/index.html?state=idle&theme=dark&chrome=1`, { waitUntil: 'networkidle' })
await page.waitForSelector('.halo-card')
await page.waitForTimeout(350)

const rect = async () => page.evaluate(() => {
  const r = document.querySelector('.halo-card').getBoundingClientRect()
  return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
})
const assert = (label, ok, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`)
  if (!ok) process.exitCode = 1
}

const start = await rect()

// drag from the header (left of the actions)
await page.mouse.move(start.x + 120, start.y + 26)
await page.mouse.down()
await page.mouse.move(start.x + 20, start.y - 34, { steps: 8 })
await page.mouse.up()
await page.waitForTimeout(120)
const dragged = await rect()
assert('drag moves the card', dragged.x === start.x - 100 && dragged.y === start.y - 60, `${JSON.stringify(start)} -> ${JSON.stringify(dragged)}`)

// resize from the SE grip
const grip = await page.evaluate(() => {
  const el = document.querySelector('.halo-grip[data-edge="se"]')
  const r = el.getBoundingClientRect()
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
})
await page.mouse.move(grip.x, grip.y)
await page.mouse.down()
await page.mouse.move(grip.x - 60, grip.y - 50, { steps: 8 })
await page.mouse.up()
await page.waitForTimeout(120)
const resized = await rect()
assert('SE resize changes size', resized.w === dragged.w - 60 && resized.h === dragged.h - 50, `${JSON.stringify(dragged)} -> ${JSON.stringify(resized)}`)
assert('SE resize keeps the same origin', resized.x === dragged.x && resized.y === dragged.y, `${resized.x},${resized.y}`)

// collapse
await page.click('.halo-card .halo-orb[title="Collapse"]')
await page.waitForTimeout(300)
const compact = await rect()
assert('collapse becomes the mini computer', compact.w === 196 && compact.h === 168, `${compact.w}x${compact.h}`)
assert('body hidden while compact', await page.evaluate(() => getComputedStyle(document.querySelector('.halo-body')).display === 'none'))

// dragging the pill moves it without expanding
await page.mouse.move(compact.x + 120, compact.y + 40)
await page.mouse.down()
await page.mouse.move(compact.x + 70, compact.y + 10, { steps: 6 })
await page.mouse.up()
await page.waitForTimeout(160)
const compactDragged = await rect()
assert('compact drag moves the pill', compactDragged.x === compact.x - 50 && compactDragged.y === compact.y - 30, `${JSON.stringify(compact)} -> ${JSON.stringify(compactDragged)}`)
assert('compact drag does not expand', compactDragged.w === 196 && compactDragged.h === 168, `${compactDragged.w}x${compactDragged.h}`)

// expand by clicking the card
await page.click('.halo-monitor-screen')
await page.waitForTimeout(300)
const expanded = await rect()
assert('expand restores the size', expanded.h === resized.h, `h=${expanded.h} vs ${resized.h}`)

// focus
await page.click('.halo-card .halo-act[title="Focus size"]')
await page.waitForTimeout(300)
const focused = await rect()
assert('focus grows beyond normal', focused.w > expanded.w && focused.h > expanded.h, `${JSON.stringify(expanded)} -> ${JSON.stringify(focused)}`)
await page.click('.halo-card .halo-act[title="Exit focus size"]')
await page.waitForTimeout(300)
const beforeDock = await rect()

// dock to the side rail and pop back out
await page.click('.halo-act[title="More"]')
await page.waitForTimeout(160)
await page.click('.halo-menu-item:has-text("Dock to side rail")')
await page.waitForTimeout(350)
const rail = await rect()
assert('dock becomes the 64 x 148 side rail', rail.w === 64 && rail.h === 148 && rail.x + rail.w === 1440, JSON.stringify(rail))
await page.click('.halo-rail')
await page.waitForTimeout(350)
const popped = await rect()
assert('rail pops back to the previous size', popped.w === beforeDock.w && popped.h === beforeDock.h, `${popped.w}x${popped.h} vs ${beforeDock.w}x${beforeDock.h}`)

// send
await page.fill('.halo-input', 'Is this thing on?')
await page.click('.halo-send')
await page.waitForTimeout(1300)
const text = await page.evaluate(() => document.querySelector('.halo-scroll').innerText)
assert('send appends the user message', text.includes('Is this thing on?'))
assert('fake reply arrives', text.includes('Preview only'))

// compact wheel + stop exists while busy
console.log(`errors: ${errors.length ? errors.join(' | ') : 'none'}`)
await page.screenshot({ path: 'tests/harness/shots/interaction.png' })
await browser.close()
