/** Record a short interaction film of the real component (harness data). */

import { chromium } from '/home/decrux/Code/rf-studio/node_modules/playwright-core/index.mjs'
import { mkdir, rename } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const out = path.join(dir, 'video')
await mkdir(out, { recursive: true })

const chrome = '/home/decrux/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome'
const base = process.argv[2] || 'http://127.0.0.1:4177'

const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] })
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: out, size: { width: 1280, height: 800 } }
})
const page = await context.newPage()

await page.goto(`${base}/index.html?state=working&theme=dark&chrome=0`, { waitUntil: 'networkidle' })
await page.waitForSelector('.halo-card')
await page.waitForTimeout(900)

const box = async () => page.evaluate(() => {
  const r = document.querySelector('.halo-card').getBoundingClientRect()
  return { x: r.x, y: r.y, w: r.width, h: r.height }
})

const start = await box()

// drag to the middle-left, slowly enough to read
await page.mouse.move(start.x + 140, start.y + 26)
await page.mouse.down()
await page.mouse.move(start.x - 150, start.y + 10, { steps: 30 })
await page.mouse.up()
await page.waitForTimeout(700)

// resize outward from the SE corner
const afterDrag = await box()
const grip = { x: afterDrag.x + afterDrag.w - 8, y: afterDrag.y + afterDrag.h - 8 }
await page.mouse.move(grip.x, grip.y)
await page.mouse.down()
await page.mouse.move(grip.x + 120, grip.y + 80, { steps: 24 })
await page.mouse.up()
await page.waitForTimeout(700)

// collapse to the pill, then back
await page.click('.halo-act[title="Collapse"]')
await page.waitForTimeout(1100)
await page.click('.halo-id')
await page.waitForTimeout(900)

// focus mode
await page.click('.halo-act[title="Focus size"]')
await page.waitForTimeout(1200)
await page.click('.halo-act[title="Exit focus size"]')
await page.waitForTimeout(700)

// send a message and watch the reply stream in
await page.fill('.halo-input', 'Make the window feel even lighter.')
await page.waitForTimeout(400)
await page.click('.halo-send')
await page.waitForTimeout(1700)

// small scroll to show the transcript
await page.mouse.move(400, 400)
await page.mouse.wheel(0, -220)
await page.waitForTimeout(900)

const video = page.video()
await context.close()
await browser.close()

const file = await video.path()
const target = path.join(out, 'halo-demo.webm')
await rename(file, target)
console.log(target)
