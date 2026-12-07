/**
 * Build the Halo desktop plugin.
 *
 * The host evaluates `desktop-plugins/<id>/plugin.js` as plain ESM and resolves
 * `@hermes/plugin-sdk` + `react` itself, so those stay external. Everything
 * else (our sources) bundles into one file. That keeps the deployed artefact a
 * single importable module with no second-stage fetches.
 */

import { build } from '/home/decrux/.hermes/hermes-agent/apps/desktop/node_modules/esbuild/lib/main.js'
import { copyFile, mkdir } from 'node:fs/promises'

const outdir = 'dist'

await mkdir(outdir, { recursive: true })

await build({
  entryPoints: ['src/index.jsx'],
  outfile: `${outdir}/plugin.js`,
  bundle: true,
  format: 'esm',
  target: ['chrome110'],
  jsx: 'automatic',
  minify: false,
  // The plugin host supplies these three at import time.
  external: ['@hermes/plugin-sdk', 'react', 'react/*', 'react-dom', 'react-dom/*', 'nanostores', '@nanostores/react'],
  legalComments: 'none',
  logLevel: 'info'
})

await copyFile(`${outdir}/plugin.js`, `desktop/plugin.js`).catch(async () => {
  await mkdir('desktop', { recursive: true })
  await copyFile(`${outdir}/plugin.js`, `desktop/plugin.js`)
})

console.log('halo: built dist/plugin.js')
