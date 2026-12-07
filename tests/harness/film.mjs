/**
 * The screen-pop film: chat → a bot touches its desktop → the station grows
 * into the live screen → zoom, console, preview → back to chat → pill → focus.
 * Runs the real component against the fake gateway; the screen frames are real
 * captures of this machine's bot desktop.
 */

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
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: out, size: { width: 1440, height: 900 } }
})
const page = await context.newPage()
const errors = []
page.on('pageerror', error => errors.push(String(error)))
page.on('console', message => {
  if (message.type() === 'error' && !message.text().includes('favicon') && !message.text().includes('404')) {
    errors.push(message.text())
  }
})

await page.goto(`${base}/index.html?live=1&demo=1&preview=/launch-note.html&chrome=0&cursor=1`, {
  waitUntil: 'networkidle'
})
await page.waitForSelector('.halo-card', { timeout: 8000 })
await page.waitForSelector('.halo-thread', { timeout: 8000 })
await page.waitForTimeout(1500)

const moveTo = async selector => {
  const box = await page.locator(selector).first().boundingBox()

  if (!box) {
    return
  }

  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 10 })
  await page.waitForTimeout(260)
}

const clickOn = async selector => {
  await moveTo(selector)
  await page.click(selector)
}

// 1 · the chat, as it always was
await page.waitForTimeout(900)

// 2 · the bot touches its desktop; the station finds it on its own
await page.evaluate(() => window.__demo.screen())
await page.waitForSelector('.halo-screen-img', { timeout: 8000 })
await page.waitForTimeout(2100)

// 3 · 100% for detail, pan to the terminal, then back to fit
await clickOn('.halo-zoomset button:nth-child(2)')
await page.waitForTimeout(600)
await page.evaluate(() => {
  const stage = document.querySelector('.halo-screen-stage')

  if (stage) {
    stage.scrollLeft = stage.scrollWidth - stage.clientWidth
    stage.scrollTop = 40
  }
})
await page.waitForTimeout(1500)
await clickOn('.halo-zoomset button:nth-child(1)')
await page.waitForTimeout(700)

// 4 · terminal output arrives while the screen is up; the Console tab gets a dot
await page.evaluate(() => window.__demo.console())
await page.waitForTimeout(1300)
await clickOn('.halo-tab:nth-child(3)')
await page.waitForTimeout(1900)

// 5 · any web surface, in the same card
await clickOn('.halo-tab:nth-child(4)')
await page.waitForTimeout(2100)

// 6 · back to the screen; the work is still live
await clickOn('.halo-tab:nth-child(2)')
await page.waitForTimeout(1900)

// 7 · collapse to the working pill, then bring it back
await clickOn('.halo-act[title="Collapse"]')
await page.waitForTimeout(1800)
await clickOn('.halo-id')
await page.waitForTimeout(1200)

// 8 · focus size, the "watch it properly" size, and hold on the live screen
await clickOn('.halo-act[title="Focus size"]')
await page.waitForTimeout(2400)

const video = page.video()
await context.close()
await browser.close()

const file = await video.path()
const target = path.join(out, 'halo-screen-demo.webm')
await rename(file, target)
console.log(target)
if (errors.length) console.log('errors:', errors.slice(0, 4))
