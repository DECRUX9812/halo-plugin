/** Capture the live app via CDP: node scripts/cdp-shot.mjs <out.png> [port] */

import fs from 'node:fs/promises'

const out = process.argv[2] || 'tests/harness/shots/live-app.png'
const port = process.argv[3] || '9222'
const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
const page = pages.find(item => item.type === 'page')

if (!page) {
  console.error('no page target')
  process.exit(2)
}

const socket = new WebSocket(page.webSocketDebuggerUrl)
let id = 0

const cdp = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const callId = ++id
    const timer = setTimeout(() => reject(new Error(`CDP timeout: ${method}`)), 20000)

    const onMessage = event => {
      const message = JSON.parse(event.data)

      if (message.id === callId) {
        clearTimeout(timer)
        socket.removeEventListener('message', onMessage)
        resolve(message.result)
      }
    }

    socket.addEventListener('message', onMessage)
    socket.send(JSON.stringify({ id: callId, method, params }))
  })

await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve)
  socket.addEventListener('error', reject)
})

await cdp('Page.enable')
const shot = await cdp('Page.captureScreenshot', { format: 'png', fromSurface: true })
await fs.writeFile(out, Buffer.from(shot.data, 'base64'))
console.log(out)
socket.close()
