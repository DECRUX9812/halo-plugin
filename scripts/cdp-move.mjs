/** Move the live app's mouse via CDP: node scripts/cdp-move.mjs <x> <y> [port] */

const x = Number(process.argv[2] ?? 10)
const y = Number(process.argv[3] ?? 10)
const port = process.argv[4] || '9222'
const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
const page = pages.find(item => item.type === 'page')
const socket = new WebSocket(page.webSocketDebuggerUrl)

await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve)
  socket.addEventListener('error', reject)
})

let id = 0
const send = (method, params) =>
  new Promise(resolve => {
    const callId = ++id
    const onMessage = event => {
      const message = JSON.parse(event.data)
      if (message.id === callId) {
        socket.removeEventListener('message', onMessage)
        resolve(message.result)
      }
    }
    socket.addEventListener('message', onMessage)
    socket.send(JSON.stringify({ id: callId, method, params }))
  })

await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0 })
console.log(`moved to ${x},${y}`)
socket.close()
