/**
 * One esbuild resolver for both bundles.
 *
 * A checkout can install esbuild itself (`npm install`), point at it with
 * `ESBUILD_PATH`, or reuse the copy that ships with a local Hermes Desktop
 * install. No username or machine-specific path is committed.
 */

import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const desktopCopy = path.join(
  os.homedir(),
  '.hermes/hermes-agent/apps/desktop/node_modules/esbuild/lib/main.js'
)

const candidates = [process.env.ESBUILD_PATH, 'esbuild', desktopCopy].filter(Boolean)

let found = null

for (const candidate of candidates) {
  try {
    const specifier = path.isAbsolute(candidate) ? pathToFileURL(candidate).href : candidate
    const module = await import(specifier)
    const build = module.build || module.default?.build

    if (typeof build === 'function') {
      found = build
      break
    }
  } catch {
    // try the next source
  }
}

if (!found) {
  throw new Error('esbuild not found — run `npm install`, or set ESBUILD_PATH to esbuild/lib/main.js')
}

export const build = found
