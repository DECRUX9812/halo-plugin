/** Bundle the real Halo component + a stub SDK into one browser-loadable ESM. */

import { build } from '../../scripts/esbuild.mjs'
import { cp, mkdir, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const nm = process.env.HERMES_DESKTOP_NODE_MODULES || path.join(os.homedir(), '.hermes/hermes-agent/apps/desktop/node_modules')
const reactRoot = existsSync(path.join(nm, 'react')) ? nm : path.join(root, 'node_modules')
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
    react: path.join(reactRoot, 'react/index.js'),
    'react/jsx-runtime': path.join(reactRoot, 'react/jsx-runtime.js'),
    'react-dom/client': path.join(reactRoot, 'react-dom/client.js')
  },
  logLevel: 'info'
})

const fonts = [
  'OpenMono-Regular.woff2',
  'OpenMono-Medium.woff2',
  'OpenMono-SemiBold.woff2',
  'OpenMono-Bold.woff2'
]
const desktopRoot = path.join(os.homedir(), '.hermes/hermes-agent/apps/desktop')
const fontDirs = [process.env.HERMES_FONTS_DIR, path.join(desktopRoot, 'public/fonts')].filter(Boolean)
const installsRoot = path.join(os.homedir(), '.hermes-webapp/installs')

try {
  for (const id of await readdir(installsRoot)) {
    let environments = []

    try {
      environments = await readdir(path.join(installsRoot, id, 'environments'))
    } catch {
      continue
    }

    for (const environment of environments) {
      fontDirs.push(path.join(installsRoot, id, 'environments', environment, 'workspace/hermes_cli/web_dist/fonts'))
    }
  }
} catch {
  // a fresh checkout without a Hermes install simply renders with system fonts
}

const fontDir = fontDirs.find(dir => existsSync(path.join(dir, 'OpenMono-Regular.woff2')))

if (fontDir) {
  for (const font of fonts) {
    await cp(path.join(fontDir, font), path.join(assets, font)).catch(() => {})
  }
} else {
  console.log('halo harness: OpenMono not found — system fonts')
}

const avatarCandidates = [
  process.env.HERMES_AVATARS_SHEET,
  path.join(desktopRoot, 'src/assets/agent-avatars-sheet.avif')
].filter(Boolean)
const avatarSheet = avatarCandidates.find(candidate => existsSync(candidate))

if (avatarSheet) {
  await cp(avatarSheet, path.join(assets, 'agent-avatars-sheet.avif')).catch(() => {})
} else {
  console.log('halo harness: avatar sheet not found — tinted orb fallback')
}

console.log('halo harness: bundle + assets ready')
