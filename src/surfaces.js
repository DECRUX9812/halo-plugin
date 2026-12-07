/**
 * The live surfaces Halo can show besides the conversation:
 *
 *  · the bot's own desktop — `display.status` / `display.start`, then one
 *    `display.thumbnail` grab at a time (read-only, never takes the lease);
 *  · the agent's terminal output — the same `agent.terminal.output` stream the
 *    core terminal consumes, rendered read-only;
 *
 * Both are gateway API only. Nothing here reaches into another plugin's pane,
 * which is why they keep working in a floating window the app never expected.
 */

import { useEffect, useRef, useState } from 'react'

import { getPluginContext, makeRpc } from './session.js'

const FRAME_MS = 900
const SCREEN_TOOL = /^(computer_use|screen|desktop|display)([._]|$)/i
const ANSI = /\u001b(?:\[[0-?]*[ -/]*[@-~]|\][^\u0007]*(?:\u0007|\u001b\\)|[@-_])/g

export const isScreenTool = name => SCREEN_TOOL.test(String(name || ''))

export function stripAnsi(text) {
  return String(text || '')
    .replace(ANSI, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
}

function shortError(error) {
  const raw = error && typeof error === 'object' && 'message' in error ? error.message : String(error || '')

  return raw.replace(/^Error:\s*/, '').slice(0, 180)
}

function parseGeometry(geometry) {
  const match = /^(\d+)\s*[x×]\s*(\d+)$/.exec(String(geometry || '').trim())

  return match ? { w: Number(match[1]), h: Number(match[2]) } : null
}

/* ── the bot's desktop ────────────────────────────────────────────────────── */

function useRealScreen({ profile, connectionId, active, retryKey }) {
  const [feed, setFeed] = useState({ phase: 'idle', frame: null, at: 0, size: null, error: '', since: null })

  useEffect(() => {
    if (!active || !profile) {
      return undefined
    }

    const rpc = makeRpc(profile, connectionId)
    let dead = false
    let timer = null

    const schedule = ms => {
      if (!dead) {
        timer = window.setTimeout(poll, ms)
      }
    }

    const preload = url =>
      new Promise(resolve => {
        const image = new Image()
        image.onload = () => resolve({ w: image.naturalWidth, h: image.naturalHeight })
        image.onerror = () => resolve(null)
        image.src = url
      })

    async function poll() {
      if (dead) {
        return
      }

      try {
        const status = await rpc('display.status', { profile })

        if (dead) {
          return
        }

        if (status && status.supported === false) {
          setFeed(current => ({ ...current, phase: 'unavailable', error: 'This host does not support a bot desktop.' }))
          schedule(12_000)
          return
        }

        if (status && status.installed === false) {
          setFeed(current => ({
            ...current,
            phase: 'unavailable',
            error: 'The desktop package is not installed for this profile.'
          }))
          schedule(12_000)
          return
        }

        const geometry = parseGeometry(status?.geometry)

        if (status && status.lease?.holder === 'human') {
          setFeed(current => ({
            ...current,
            phase: 'paused',
            size: geometry || current.size,
            error: status.lease.reason || 'You have control of this desktop.'
          }))
          schedule(1400)
          return
        }

        if (status && status.running === false) {
          if (status.blocker) {
            setFeed(current => ({
              ...current,
              phase: current.frame ? 'paused' : 'waking',
              size: geometry || current.size,
              error: status.blocker
            }))
            schedule(3000)
            return
          }

          setFeed(current => ({ ...current, phase: current.frame ? 'paused' : 'waking', size: geometry || current.size, error: '' }))

          try {
            await rpc('display.start', { profile })
          } catch (error) {
            if (!dead) {
              setFeed(current => ({ ...current, phase: 'unavailable', error: shortError(error) }))
              schedule(6000)
            }

            return
          }

          schedule(500)
          return
        }

        const thumb = await rpc('display.thumbnail', { profile })

        if (dead) {
          return
        }

        if (!thumb || thumb.suppressed) {
          setFeed(current => ({ ...current, phase: 'paused', error: thumb?.suppressed === 'human_has_control' ? 'You have control of this desktop.' : '' }))
          schedule(1500)
          return
        }

        const url = thumb.data_url || thumb.dataUrl || thumb.url

        if (!url) {
          setFeed(current => ({ ...current, phase: current.frame ? 'paused' : 'waking', size: geometry || current.size }))
          schedule(1000)
          return
        }

        const size = (await preload(url)) || geometry

        if (dead) {
          return
        }

        setFeed(current => ({ phase: 'live', frame: url, at: Date.now(), size, error: '', since: current.since || Date.now() }))
        schedule(FRAME_MS)
      } catch (error) {
        if (dead) {
          return
        }

        const message = shortError(error)

        if (/not running|not started|no display|screen is stopped/i.test(message)) {
          setFeed(current => ({ ...current, phase: current.frame ? 'paused' : 'waking', error: '' }))
          schedule(700)
          return
        }

        const missing = /unknown method|not found|unsupported|not available|not installed/i.test(message)

        setFeed(current => ({ ...current, phase: missing ? 'unavailable' : 'error', error: message }))
        schedule(missing ? 12_000 : 2200)
      }
    }

    poll()

    return () => {
      dead = true
      window.clearTimeout(timer)
    }
  }, [active, profile, connectionId, retryKey])

  return feed
}

/** Fixtures drive the same panel in the offline harness. */
function useFixtureScreen(fixture, active) {
  const frames = Array.isArray(fixture.frames) ? fixture.frames : []
  const [index, setIndex] = useState(0)
  const [at, setAt] = useState(() => Date.now())

  useEffect(() => {
    if (!active || frames.length < 2) {
      return undefined
    }

    const timer = window.setInterval(() => {
      setIndex(current => (current + 1) % frames.length)
      setAt(Date.now())
    }, FRAME_MS)

    return () => window.clearInterval(timer)
  }, [active, frames.length])

  const frame = frames.length ? frames[index % frames.length] : fixture.frame || null

  return {
    phase: fixture.phase || (frame ? 'live' : 'waking'),
    frame,
    at,
    size: fixture.size || { w: 1440, h: 900 },
    error: fixture.error || '',
    since: fixture.since || null
  }
}

const NO_FIXTURE = { phase: 'idle', frame: null, size: null, error: '' }

export function useScreenFeed({ profile, connectionId, active, fixture, retryKey = 0 }) {
  const real = useRealScreen({ profile, connectionId, active: active && !fixture, retryKey })
  const demo = useFixtureScreen(fixture || NO_FIXTURE, active && Boolean(fixture))

  return fixture ? demo : real
}

/* ── the agent's terminal output ──────────────────────────────────────────── */

export function useConsoleFeed({ runtimeId, active, fixture }) {
  const [lines, setLines] = useState([])
  const [unread, setUnread] = useState(0)

  useEffect(() => {
    if (active) {
      setUnread(0)
    }
  }, [active])

  useEffect(() => {
    const ctx = getPluginContext()

    if (!ctx?.onEvent || !runtimeId) {
      return undefined
    }

    return ctx.onEvent('agent.terminal.output', event => {
      if (event?.session_id !== runtimeId) {
        return
      }

      const chunk = String(event.payload?.chunk || '')

      if (!chunk) {
        return
      }

      const proc = String(event.payload?.process_id || 'shell')

      setLines(current => {
        const last = current[current.length - 1]

        if (last && last.proc === proc) {
          const text = (last.text + chunk).slice(-60_000)

          return [...current.slice(0, -1), { ...last, text, at: Date.now() }]
        }

        return [...current, { key: `${proc}:${Date.now()}`, proc, text: chunk.slice(-60_000), at: Date.now() }].slice(-60)
      })

      if (!active) {
        setUnread(count => count + 1)
      }
    })
  }, [runtimeId, active])

  if (fixture) {
    return { lines: fixture.lines || [], unread: 0, clear: () => {} }
  }

  return {
    lines,
    unread,
    clear: () => {
      setLines([])
      setUnread(0)
    }
  }
}
