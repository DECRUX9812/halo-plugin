/**
 * Surface gate: the real UI against the fake gateway.
 *
 * chat → a screen tool auto-pops the Screen tab → zoom → console unread →
 * preview → focus → working pill. This is the behaviour the demo film shows,
 * asserted numerically so a visual regression cannot pass silently.
 */

import { chromium, chrome } from './playwright.mjs'

const base = process.argv[2] || 'http://127.0.0.1:4177'

const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
page.on('pageerror', error => errors.push(String(error)))
page.on('console', message => {
  if (message.type() === 'error' && !message.text().includes('favicon') && !message.text().includes('404')) {
    errors.push(message.text())
  }
})

let failed = 0
const assert = (label, ok, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ` — ${detail}` : ''}`)
  if (!ok) failed += 1
}

const box = () =>
  page.evaluate(() => {
    const card = document.querySelector('.halo-card')
    const stage = document.querySelector('.halo-screen-stage')
    const frame = document.querySelector('.halo-screen-img')
    const rect = card?.getBoundingClientRect()
    const s = stage?.getBoundingClientRect()
    return {
      card: rect ? { w: Math.round(rect.width), h: Math.round(rect.height) } : null,
      stage: s ? { w: Math.round(s.width), h: Math.round(s.height), sw: stage.scrollWidth } : null,
      frame: frame ? { w: Math.round(frame.getBoundingClientRect().width), src: frame.getAttribute('src') } : null,
      tab: document.querySelector('.halo-tab[data-on="true"]')?.innerText || null,
      live: document.querySelector('.halo-live')?.innerText || null,
      status: document.querySelector('.halo-status-text')?.innerText || null,
      text: card?.innerText || ''
    }
  })

await page.goto(`${base}/index.html?live=1&demo=1&preview=/launch-note.html&chrome=0`, { waitUntil: 'networkidle' })
await page.waitForSelector('.halo-card', { timeout: 8000 })
await page.waitForSelector('.halo-thread', { timeout: 8000 })
await page.waitForTimeout(600)

const before = await box()
assert('starts in Chat at 448 × 600', before.tab === 'Chat' && before.card?.w === 448 && before.card?.h === 600, JSON.stringify(before.card))

await page.evaluate(() => window.__demo.screen())
await page.waitForSelector('.halo-screen-img', { timeout: 8000 })
await page.waitForTimeout(900)

const popped = await box()
assert('a screen tool switches to Screen', popped.tab === 'Screen', popped.tab)
assert('the card grows to the landscape screen size', popped.card?.w === 820 && popped.card?.h === 650, JSON.stringify(popped.card))
assert('the screen is live', popped.live === 'LIVE', popped.live)
assert('a real frame is mounted', Boolean(popped.frame?.src), popped.frame?.src?.slice(0, 28))
assert('the plugin-level show ran', (await page.evaluate(() => window.__demoShown)) >= 1, String(await page.evaluate(() => window.__demoShown)))

await page.click('.halo-zoomset button:nth-child(2)')
await page.waitForTimeout(450)
const zoomed = await box()
assert('100% shows the frame at native 960 px width', zoomed.stage?.sw === 960 && zoomed.frame?.w === 960, `${zoomed.frame?.w} / ${zoomed.stage?.sw}`)
await page.click('.halo-zoomset button:nth-child(1)')
await page.waitForTimeout(350)

await page.evaluate(() => window.__demo.console())
await page.waitForTimeout(1200)
const unread = await page.evaluate(() => Boolean(document.querySelector('.halo-tab-dot[data-tone="unread"]')))
assert('console output raises an unread dot while on Screen', unread)

await page.click('.halo-tab:nth-child(3)')
await page.waitForTimeout(450)
const consoleView = await page.evaluate(() => ({
  tab: document.querySelector('.halo-tab[data-on="true"]')?.innerText,
  lines: document.querySelectorAll('.halo-console-line').length,
  proc: document.querySelectorAll('.halo-console-proc').length
}))
assert('Console tab shows streamed terminal lines', consoleView.lines >= 8 && consoleView.proc >= 2, JSON.stringify(consoleView))

await page.click('.halo-tab:nth-child(5)')
await page.waitForTimeout(900)
const preview = await page.evaluate(() => ({
  tab: document.querySelector('.halo-tab[data-on="true"]')?.innerText,
  frame: Boolean(document.querySelector('.halo-preview-frame')),
  target: document.querySelector('.halo-preview-input')?.value
}))
assert('Preview mounts an embedded surface', preview.frame && preview.target === '/launch-note.html', JSON.stringify(preview))

await page.click('.halo-tab:nth-child(2)')
await page.waitForTimeout(700)
await page.click('.halo-act[title="Focus size"]')
await page.waitForTimeout(650)
const focused = await box()
assert('focus makes the screen landscape and large', focused.card?.w === 1120 && focused.card?.h === 828 && focused.stage?.w > 1000, JSON.stringify(focused.card))

await page.click('.halo-orb[title="Collapse"]')
await page.waitForTimeout(600)
const mini = await box()
assert('collapse is the 196 × 168 mini computer', mini.card?.w === 196 && mini.card?.h === 168, JSON.stringify(mini.card))
assert('the mini computer keeps the bot status', mini.text.includes('Screen') || mini.text.includes('Working'), mini.text.replace(/\n/g, ' / ').slice(0, 80))

assert('no page errors', errors.length === 0, errors.slice(0, 2).join(' | '))

await page.screenshot({ path: 'tests/harness/shots/surfaces-final.png' })
await browser.close()

console.log(failed === 0 ? '\nsurfaces: all checks passed' : `\nsurfaces: ${failed} failed`)
process.exitCode = failed === 0 ? 0 : 1
