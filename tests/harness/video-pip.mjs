/** Inline video + picture-in-picture affordance in the Preview surface. */

import { chromium, chrome } from './playwright.mjs'
import path from 'node:path'

const base = process.argv[2] || 'http://127.0.0.1:4177'
const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', error => errors.push(String(error)))

await page.goto(`${base}/index.html?state=working&theme=light&chrome=0`, { waitUntil: 'networkidle' })
await page.waitForSelector('.halo-card')
await page.click('.halo-tab:has-text("Preview")')
await page.fill('.halo-preview-input', '/video/halo-screen-demo.mp4')
await page.click('.halo-preview-open')
await page.waitForSelector('.halo-video')
await page.waitForTimeout(700)

const info = await page.evaluate(() => {
  const video = document.querySelector('.halo-video')
  return {
    video: Boolean(video),
    badge: document.querySelector('.halo-video-badge')?.innerText || null,
    pipButton: Boolean(document.querySelector('.halo-preview-btn[title*="picture" i]')),
    pipSupported: Boolean(document.pictureInPictureEnabled),
    readyState: video?.readyState,
    videoWidth: video?.videoWidth,
    foot: document.querySelector('.halo-preview-foot')?.innerText || ''
  }
})

console.log('video', JSON.stringify(info))
let failed = false
const assert = (label, ok, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`)
  if (!ok) { failed = true; process.exitCode = 1 }
}
assert('mp4 URL mounts a real <video>', info.video && info.readyState >= 1, `readyState=${info.readyState}`)
assert('video decodes with a width', info.videoWidth > 0, `${info.videoWidth}px`)
assert('inline video badge is present', /inline video/i.test(info.badge || ''), info.badge || 'missing')
assert('PiP control is present', info.pipButton, info.pipSupported ? 'supported' : 'disabled by host')
assert('no page errors', errors.length === 0, errors.join(' | '))

await page.screenshot({ path: path.join('tests/harness/shots', 'v21-video-light.png') })
await browser.close()
if (failed) process.exitCode = 1
