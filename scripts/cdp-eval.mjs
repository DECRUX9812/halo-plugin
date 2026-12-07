/** Tiny CDP evaluator: node scripts/cdp-eval.mjs 'expression' [port] */

const port = process.argv[3] || '9222'
const expression = process.argv[2]

if (!expression) {
  console.error('usage: node scripts/cdp-eval.mjs <expression> [port]')
  process.exit(2)
}

const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
const page = pages.find(item => item.type === 'page')

if (!page) {
  console.error('no page target')
  process.exit(2)
}

const socket = new WebSocket(page.webSocketDebuggerUrl)
const id = 1

const response = await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('CDP timeout')), 20000)

  socket.onopen = () => {
    socket.send(
      JSON.stringify({
        id,
        method: 'Runtime.evaluate',
        params: { expression, returnByValue: true, awaitPromise: true }
      })
    )
  }

  socket.onmessage = event => {
    const message = JSON.parse(event.data)

    if (message.id === id) {
      clearTimeout(timer)
      resolve(message)
    }
  }

  socket.onerror = error => {
    clearTimeout(timer)
    reject(error)
  }
})

socket.close()
const value = response.result?.result?.value
console.log(JSON.stringify(value === undefined ? response.result : value, null, 2))
