/** Visual proof for drag-to-edge, the dock hint, and the peek handle. */

import { chromium, chrome } from './playwright.mjs'

const base = process.argv[2] || 'http://127.0.0.1:4177'
const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto(`${base}/index.html?state=working&theme=light&chrome=0`, { waitUntil: 'networkidle' })
await page.waitForSelector('.halo-card')
await page.waitForTimeout(400)

let card = await page.evaluate(() => {
  const r = document.querySelector('.halo-card').getBoundingClientRect()
  return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
})

await page.mouse.move(card.x + 120, card.y + 26)
await page.mouse.down()
await page.mouse.move(1430, card.y + 26, { steps: 12 })
await page.waitForTimeout(120)
const hintInfo = await page.evaluate(() => {
  const h = document.querySelector('.halo-dock-hint')
  const r = h?.getBoundingClientRect()
  const at = document.elementFromPoint(1435, 450)
  return {
    exists: Boolean(h),
    rect: r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null,
    z: h ? getComputedStyle(h).zIndex : null,
    opacity: h ? getComputedStyle(h).opacity : null,
    at: at?.className || at?.tagName
  }
})
console.log('HINT', JSON.stringify(hintInfo))
const hit = await page.evaluate(() => {
  const h = document.querySelector('.halo-dock-hint')
  const stack = document.elementsFromPoint(1435, 450).slice(0, 6).map(el => el.className || el.tagName)
  return { stack, style: h ? { bg: getComputedStyle(h).backgroundImage, border: getComputedStyle(h).borderTopWidth, after: getComputedStyle(h, '::after').content } : null }
})
console.log('HIT', JSON.stringify(hit))
await page.screenshot({ path: 'tests/harness/shots/v22-dock-hint.png' })
await page.mouse.up()
await page.waitForTimeout(420)
await page.screenshot({ path: 'tests/harness/shots/v22-peek-right-rest.png' })

const rest = await page.evaluate(() => {
  const card = document.querySelector('.halo-card')
  const r = card.getBoundingClientRect()
  return {
    style: card.dataset.compactStyle,
    side: card.dataset.dockSide,
    x: Math.round(r.x),
    y: Math.round(r.y),
    w: Math.round(r.width),
    transform: getComputedStyle(card).transform
  }
})

await page.mouse.move(1430, rest.y + 40)
await page.waitForTimeout(320)
await page.screenshot({ path: 'tests/harness/shots/v22-peek-right-hover.png' })

const hovered = await page.evaluate(() => {
  const r = document.querySelector('.halo-card').getBoundingClientRect()
  return { x: Math.round(r.x), w: Math.round(r.width) }
})

console.log(JSON.stringify({ rest, hovered }, null, 2))
await browser.close()
