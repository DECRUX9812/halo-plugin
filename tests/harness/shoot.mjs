/** Render the real component in Chromium at each state and measure the layout. */

import { chromium, chrome } from './playwright.mjs'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const shots = path.join(dir, 'shots')
const base = process.argv[2] || 'http://127.0.0.1:4177'

const matrix = [
  { name: 'working-dark', state: 'working', theme: 'dark', w: 1440, h: 900 },
  { name: 'idle-dark', state: 'idle', theme: 'dark', w: 1440, h: 900 },
  { name: 'empty-dark', state: 'empty', theme: 'dark', w: 1440, h: 900 },
  { name: 'long-dark', state: 'long', theme: 'dark', w: 1440, h: 900 },
  { name: 'working-light', state: 'working', theme: 'light', w: 1440, h: 900 },
  { name: 'idle-light', state: 'idle', theme: 'light', w: 1440, h: 900 },
  { name: 'working-narrow', state: 'working', theme: 'dark', w: 1024, h: 768 },
  { name: 'empty-narrow', state: 'empty', theme: 'dark', w: 900, h: 700 },
  { name: 'screen-dark', state: 'working', tab: 'screen', theme: 'dark', w: 1440, h: 900 },
  { name: 'screen-light', state: 'working', tab: 'screen', theme: 'light', w: 1440, h: 900 },
  { name: 'screen-narrow', state: 'working', tab: 'screen', theme: 'dark', w: 1024, h: 768 },
  { name: 'console-dark', state: 'working', tab: 'console', theme: 'dark', w: 1440, h: 900 },
  { name: 'preview-dark', state: 'working', tab: 'preview', preview: '/launch-note.html', theme: 'dark', w: 1440, h: 900 }
]

await mkdir(shots, { recursive: true })

const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] })
const report = []

for (const item of matrix) {
  const page = await browser.newPage({ viewport: { width: item.w, height: item.h }, deviceScaleFactor: 1 })
  const errors = []
  page.on('pageerror', error => errors.push(String(error)))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })

  const query = new URLSearchParams({ state: item.state, theme: item.theme, chrome: '0' })

  if (item.tab) query.set('tab', item.tab)
  if (item.preview) query.set('preview', item.preview)

  await page.goto(`${base}/index.html?${query.toString()}`, { waitUntil: 'networkidle' })
  await page.waitForSelector('.halo-card', { timeout: 8000 }).catch(() => {})
  await page.waitForTimeout(item.tab ? 950 : 360)

  const metrics = await page.evaluate(() => {
    const card = document.querySelector('.halo-card')
    const scroll = document.querySelector('.halo-scroll')
    const stage = document.querySelector('.halo-screen-stage')
    const head = document.querySelector('.halo-head')
    const send = document.querySelector('.halo-send')
    const rect = card?.getBoundingClientRect()

    return {
      card: rect ? { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height) } : null,
      viewport: { w: window.innerWidth, h: window.innerHeight },
      scroll: scroll ? { client: scroll.clientHeight, total: scroll.scrollHeight } : null,
      stage: stage ? { w: Math.round(stage.getBoundingClientRect().width), h: Math.round(stage.getBoundingClientRect().height) } : null,
      visibleTab: document.querySelector('.halo-tab[data-on="true"]')?.innerText || null,
      head: head ? Math.round(head.getBoundingClientRect().height) : null,
      send: send ? Math.round(send.getBoundingClientRect().width) : null,
      bodyOverflowX: document.body.scrollWidth > window.innerWidth + 1,
      text: (document.querySelector('.halo-card')?.innerText || '').slice(0, 120).replace(/\n/g, ' / ')
    }
  })

  const file = path.join(shots, `${item.name}.png`)
  await page.screenshot({ path: file })
  report.push({ ...item, file, errors, metrics })
  await page.close()
}

// Compact + focus states reuse the real component's own controls.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  await page.goto(`${base}/index.html?state=working&theme=dark&chrome=0`, { waitUntil: 'networkidle' })
  await page.waitForSelector('.halo-card')
  await page.waitForTimeout(350)
  await page.click('.halo-orb[title="Collapse"]')
  await page.waitForTimeout(320)
  await page.screenshot({ path: path.join(shots, 'compact-dark.png') })

  await page.click('.halo-monitor-screen')
  await page.waitForTimeout(320)
  await page.click('.halo-act[title="Focus size"]')
  await page.waitForTimeout(360)
  await page.screenshot({ path: path.join(shots, 'focus-dark.png') })
  await page.close()
}
// Screen tab: the landscape focus size, and the working pill.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  await page.goto(`${base}/index.html?state=working&tab=screen&theme=dark&chrome=0`, { waitUntil: 'networkidle' })
  await page.waitForSelector('.halo-screen-img')
  await page.waitForTimeout(600)
  await page.click('.halo-act[title="Focus size"]')
  await page.waitForTimeout(600)
  const focus = await page.evaluate(() => {
    const r = document.querySelector('.halo-card')?.getBoundingClientRect()
    const s = document.querySelector('.halo-screen-stage')?.getBoundingClientRect()
    return { card: r ? { w: Math.round(r.width), h: Math.round(r.height) } : null, stage: s ? { w: Math.round(s.width), h: Math.round(s.height) } : null }
  })
  await page.screenshot({ path: path.join(shots, 'screen-focus-dark.png') })
  console.log('\nscreen-focus-dark', focus)
  await page.close()

  const pill = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  await pill.goto(`${base}/index.html?state=working&tab=screen&theme=dark&chrome=0`, { waitUntil: 'networkidle' })
  await pill.waitForSelector('.halo-screen-img')
  await pill.waitForTimeout(500)
  await pill.click('.halo-orb[title="Collapse"]')
  await pill.waitForTimeout(500)
  const compact = await pill.evaluate(() => {
    const r = document.querySelector('.halo-card')?.getBoundingClientRect()
    return { card: r ? { w: Math.round(r.width), h: Math.round(r.height) } : null, text: document.querySelector('.halo-card')?.innerText }
  })
  await pill.screenshot({ path: path.join(shots, 'screen-compact-dark.png') })
  console.log('screen-compact-dark', compact)
  await pill.close()
}

// Menu, side rail, and local docs in light mode.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  await page.goto(`${base}/index.html?state=working&theme=light&chrome=0`, { waitUntil: 'networkidle' })
  await page.waitForSelector('.halo-card')
  await page.waitForTimeout(500)
  await page.screenshot({ path: path.join(shots, 'v21-expanded-light.png') })
  await page.click('.halo-orb[title="Collapse"]')
  await page.waitForTimeout(420)
  await page.screenshot({ path: path.join(shots, 'v21-monitor-light.png') })
  await page.click('.halo-monitor-screen')
  await page.waitForTimeout(360)
  await page.click('.halo-act[title="More"]')
  await page.waitForTimeout(220)
  await page.screenshot({ path: path.join(shots, 'v21-menu-light.png') })
  await page.click('.halo-menu-item:has-text("Dock to side rail")')
  await page.waitForTimeout(360)
  await page.screenshot({ path: path.join(shots, 'v21-rail-light.png') })
  await page.click('.halo-rail')
  await page.waitForTimeout(360)
  await page.click('.halo-tab:has-text("Docs")')
  await page.waitForTimeout(320)
  await page.setInputFiles('.halo-docs input[type=file]', 'tests/harness/sample.md')
  await page.waitForTimeout(480)
  await page.screenshot({ path: path.join(shots, 'v21-docs-light.png') })
  const docs = await page.evaluate(() => {
    const card = document.querySelector('.halo-card')?.getBoundingClientRect()
    const scroll = document.querySelector('.halo-docs-scroll')
    return {
      card: card && { w: Math.round(card.width), h: Math.round(card.height) },
      table: Boolean(document.querySelector('.halo-doc-table')),
      tableRows: document.querySelectorAll('.halo-doc-table tbody tr').length,
      scroll: scroll && { top: scroll.scrollTop, height: scroll.scrollHeight, client: scroll.clientHeight },
      more: document.querySelector('.halo-docs-more')?.innerText || null
    }
  })
  console.log('v21-docs-light', docs)
  await page.close()
}

console.log('compact + focus shots done')

await browser.close()

for (const row of report) {
  console.log(`\n${row.name}  ${row.metrics.card ? `${row.metrics.card.w}×${row.metrics.card.h} @ ${row.metrics.card.x},${row.metrics.card.y}` : 'NO CARD'}`)
  console.log(`  tab=${row.metrics.visibleTab || '—'} scroll=${row.metrics.scroll ? `${row.metrics.scroll.client}/${row.metrics.scroll.total}` : '—'} stage=${row.metrics.stage ? `${row.metrics.stage.w}×${row.metrics.stage.h}` : '—'} head=${row.metrics.head} send=${row.metrics.send}`)
  console.log(`  overflowX=${row.metrics.bodyOverflowX} text="${row.metrics.text}"`)
  if (row.errors.length) console.log(`  ERRORS: ${row.errors.join(' | ').slice(0, 400)}`)
}

console.log('\nshots:', shots)
