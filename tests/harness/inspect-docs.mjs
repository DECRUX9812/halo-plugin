import { chromium, chrome } from './playwright.mjs'

const base = process.argv[2] || 'http://127.0.0.1:4177'
const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto(`${base}/index.html?state=working&theme=light&chrome=0`, { waitUntil: 'networkidle' })
await page.waitForSelector('.halo-card')
await page.click('.halo-tab:has-text("Docs")')
await page.setInputFiles('.halo-docs input[type=file]', 'tests/harness/sample.md')
await page.waitForTimeout(500)
const info = await page.evaluate(() => {
  const body = document.querySelector('.halo-docs-body')
  const scroll = document.querySelector('.halo-docs-scroll')
  return {
    text: body?.innerText,
    html: body?.innerHTML.slice(0, 5000),
    scroll: scroll && { top: scroll.scrollTop, height: scroll.scrollHeight, client: scroll.clientHeight },
    more: document.querySelector('.halo-docs-more')?.innerText || null
  }
})
console.log('TEXT\n', info.text)
console.log('\nSCROLL', info.scroll, 'MORE', info.more)
console.log('\nHTML\n', info.html)
await browser.close()
