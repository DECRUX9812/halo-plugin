/** Bundle the real Halo component + a stub SDK into one browser-loadable ESM. */

import { build } from '/home/decrux/.hermes/hermes-agent/apps/desktop/node_modules/esbuild/lib/main.js'
import { cp, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const nm = '/home/decrux/.hermes/hermes-agent/apps/desktop/node_modules'
const assets = path.join(root, 'tests/harness/assets')

await mkdir(assets, { recursive: true })

await build({
  entryPoints: [path.join(root, 'tests/harness/entry.jsx')],
  outfile: path.join(root, 'tests/harness/bundle.js'),
  bundle: true,
  format: 'esm',
  target: ['chrome110'],
  jsx: 'automatic',
  sourcemap: false,
  alias: {
    '@hermes/plugin-sdk': path.join(root, 'tests/stubs/sdk.jsx'),
    react: path.join(nm, 'react/index.js'),
    'react/jsx-runtime': path.join(nm, 'react/jsx-runtime.js'),
    'react-dom/client': path.join(nm, 'react-dom/client.js')
  },
  logLevel: 'info'
})

const fonts = [
  'OpenMono-Regular.woff2',
  'OpenMono-Medium.woff2',
  'OpenMono-SemiBold.woff2',
  'OpenMono-Bold.woff2'
]
const fontDir = '/home/decrux/.hermes-webapp/installs/3a4a46d11a2463dd/environments/9c587f781fff476cb55cf1b8e0928641/workspace/hermes_cli/web_dist/fonts'

for (const font of fonts) {
  await cp(path.join(fontDir, font), path.join(assets, font)).catch(() => {})
}

await cp(
  '/home/decrux/.hermes/hermes-agent/apps/desktop/src/assets/agent-avatars-sheet.avif',
  path.join(assets, 'agent-avatars-sheet.avif')
).catch(() => {})

console.log('halo harness: bundle + assets ready')
