/** Quick visual pass for the v2.1 compact / dock / docs states. */

import { chromium, chrome } from './playwright.mjs'
import path from 'node:path'

const base = process.argv[2] || 'http://127.0.0.1:4177'
const shots = 'tests/harness/shots'
const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', error => console.log('PAGEERROR', String(error)))
page.on('console', message => {
  if (message.type() === 'error' && !message.text().includes('favicon')) console.log('CONSOLE', message.text())
})

await page.goto(`${base}/index.html?state=working&theme=light&chrome=0`, { waitUntil: 'networkidle' })
await page.waitForSelector('.halo-card')
await page.waitForTimeout(500)
await page.screenshot({ path: path.join(shots, 'v21-expanded-light.png') })

await page.click('.halo-orb')
await page.waitForTimeout(500)
await page.screenshot({ path: path.join(shots, 'v21-monitor-light.png') })

await page.click('.halo-monitor-screen')
await page.waitForTimeout(450)
await page.click('.halo-act[title="More"]')
await page.waitForTimeout(250)
await page.screenshot({ path: path.join(shots, 'v21-menu-light.png') })

await page.click('.halo-menu-item:has-text("Dock to side rail")')
await page.waitForTimeout(400)
await page.screenshot({ path: path.join(shots, 'v21-rail-light.png') })

await page.click('.halo-rail')
await page.waitForTimeout(400)
await page.click('.halo-tab:has-text("Docs")')
await page.waitForTimeout(350)
await page.setInputFiles('.halo-docs input[type=file]', 'tests/harness/sample.md')
await page.waitForTimeout(500)
await page.screenshot({ path: path.join(shots, 'v21-docs-light.png') })

const metrics = await page.evaluate(() => {
  const card = document.querySelector('.halo-card')?.getBoundingClientRect()
  const body = document.querySelector('.halo-body')?.getBoundingClientRect()
  const docs = document.querySelector('.halo-docs')?.getBoundingClientRect()
  return {
    card: card && { x: Math.round(card.x), y: Math.round(card.y), w: Math.round(card.width), h: Math.round(card.height) },
    body: body && { w: Math.round(body.width), h: Math.round(body.height) },
    docs: docs && { w: Math.round(docs.width), h: Math.round(docs.height) },
    bodyOverflowX: document.body.scrollWidth > window.innerWidth + 1,
    tabs: [...document.querySelectorAll('.halo-tab')].map(el => ({ label: el.innerText, w: Math.round(el.getBoundingClientRect().width) })),
    text: document.querySelector('.halo-card')?.innerText.slice(0, 220)
  }
})
console.log(JSON.stringify(metrics, null, 2))
await browser.close()
