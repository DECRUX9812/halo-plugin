/**
 * Playwright/chromium resolver shared by the harness gates.
 *
 * Prefer an installed `playwright-core`; fall back to the copy in the local
 * rf-studio checkout (where these tests were written). `PLAYWRIGHT_CORE` and
 * `CHROME_PATH` override either. No username is baked in.
 */

import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const require = createRequire(import.meta.url)
const localCopy = path.join(os.homedir(), 'Code/rf-studio/node_modules/playwright-core')
const candidates = [process.env.PLAYWRIGHT_CORE, 'playwright-core', localCopy].filter(Boolean)

let core = null

for (const candidate of candidates) {
  try {
    core = require(candidate)
    break
  } catch {
    // not a CJS package path; try its ESM entry below
  }

  try {
    core = await import(pathToFileURL(path.join(candidate, 'index.mjs')).href)
    break
  } catch {
    // try the next source
  }
}

if (!core) {
  throw new Error('playwright-core not found — run `npm install`, or set PLAYWRIGHT_CORE')
}

export const chromium = core.chromium

const cacheFallback = path.join(
  os.homedir(),
  '.cache/ms-playwright/chromium-1243/chrome-linux64/chrome'
)
const chromeCandidates = [
  process.env.CHROME_PATH,
  chromium.executablePath?.(),
  cacheFallback
].filter(Boolean)

export const chrome = chromeCandidates.find(candidate => existsSync(candidate)) || cacheFallback
