/** Static server for the preview harness (the browser cannot read file://). */

import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const port = process.argv[2] || '4177'

const server = spawn('python3', ['-m', 'http.server', port, '--bind', '127.0.0.1'], {
  cwd: dir,
  stdio: 'inherit'
})

process.on('SIGINT', () => server.kill('SIGTERM'))
process.on('SIGTERM', () => server.kill('SIGTERM'))

server.on('exit', code => process.exit(code ?? 0))
