import { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'

import * as SDK from '@hermes/plugin-sdk'

import HaloWindow from '../../src/HaloWindow.jsx'
import { bindAutoScreen } from '../../src/auto.js'
import { setPluginContext } from '../../src/session.js'
import { installStyles } from '../../src/styles.js'
import { makeFixture } from './fixtures.js'

installStyles()

const params = new URLSearchParams(window.location.search)
const initial = params.get('state') || 'working'
const initialTheme = params.get('theme') || 'dark'
const chrome = params.get('chrome') !== '0'
const initialTab = params.get('tab') || 'chat'
const preview = params.get('preview') || ''
const demo = params.get('demo') === '1'

document.documentElement.dataset.theme = initialTheme

const STATES = [
  ['working', 'Working'],
  ['idle', 'Ready'],
  ['empty', 'Empty'],
  ['loading', 'Loading'],
  ['long', 'Long'],
  ['error', 'Error']
]

function Harness() {
  const [state, setState] = useState(initial)
  const [theme, setTheme] = useState(initialTheme)
  const [extra, setExtra] = useState([])
  const [override, setOverride] = useState(null)

  const fixture = useMemo(() => makeFixture(state), [state])

  const busyNow = override === null ? fixture.busy : override

  const session = useMemo(() => {
    const send = async text => {
      const id = Date.now()
      setExtra(list => [...list, { key: `x${id}`, role: 'user', text }])
      setOverride(true)
      window.setTimeout(() => {
        setExtra(list => [
          ...list,
          {
            key: `y${id}`,
            role: 'assistant',
            text: `Preview only — in the app, that goes straight to **${fixture.name}**. The live window sends through the app's own composer and streams the answer back here.`
          }
        ])
        setOverride(false)
      }, 900)

      return true
    }

    return {
      ...fixture,
      busy: busyNow,
      messages: extra.length ? [...fixture.messages, ...extra] : fixture.messages,
      activity: override === null ? fixture.activity : override ? { kind: 'writing', text: 'Writing', since: Date.now() } : null,
      send,
      stop: () => setOverride(false)
    }
  }, [fixture, extra, busyNow])

  const changeTheme = next => {
    setTheme(next)
    document.documentElement.dataset.theme = next
  }

  return (
    <>
      <HaloWindow defaultTab={initialTab} fixture={session} preview={preview} />
      {chrome ? (
        <div className="harness-bar">
          <span className="harness-brand">HALO · preview</span>
          <div className="harness-states">
            {STATES.map(([id, label]) => (
              <button
                className="harness-btn"
                data-on={state === id ? 'true' : 'false'}
                key={id}
                onClick={() => {
                  setState(id)
                  setExtra([])
                  setOverride(null)
                }}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
          <div className="harness-theme">
            <button className="harness-btn" data-on={theme === 'dark' ? 'true' : 'false'} onClick={() => changeTheme('dark')} type="button">
              Dark
            </button>
            <button className="harness-btn" data-on={theme === 'light' ? 'true' : 'false'} onClick={() => changeTheme('light')} type="button">
              Light
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}

/* ── live mode: the real hook against a fake gateway ───────────────────── */

const LIVE_HISTORY = [
  { role: 'user', text: 'Ship the floating bot window.' },
  { role: 'assistant', text: 'Wiring the floating pane first, then the resize layer.' },
  { role: 'tool', name: 'read_file', context: 'pane-shell/tree/renderer/floating-panes.tsx' }
]

const DEMO_HISTORY = [
  { role: 'user', text: 'Run the visual gates on the floating surface. Keep the screen up while you work — I want to watch the board from here.' },
  { role: 'assistant', text: 'On it. The screen pops out the moment I touch the desktop.' },
  { role: 'tool', name: 'read_file', context: 'tests/harness/shoot.mjs' },
  { role: 'assistant', text: 'Starting the gate run now. The bot desktop is already showing the board and the terminal.' }
]

const SCREEN_FRAMES = Array.from({ length: 12 }, (_, index) => `/screen/frame-${String(index + 1).padStart(2, '0')}.jpg`)

function mountLive() {
  const listeners = new Map()
  const calls = []
  const store = new Map()
  let frameIndex = 0

  const ctx = {
    onEvent: (type, fn) => {
      listeners.set(type, [...(listeners.get(type) || []), fn])
      return () => {
        listeners.set(type, (listeners.get(type) || []).filter(item => item !== fn))
      }
    },
    storage: {
      get: (key, fallback) => (store.has(key) ? store.get(key) : fallback),
      set: (key, value) => store.set(key, value),
      remove: key => store.delete(key)
    }
  }

  setPluginContext(ctx)

  // The card follows this atom; make the fake runtime id the same one the
  // scenario's events carry.
  SDK.host.state.focusedSessionId.set('rt-live')
  SDK.host.state.focusedStoredSessionId.set('st-live')
  SDK.host.state.focusedSessionOwner.set({ connectionId: 'local', profile: 'spark' })
  SDK.host.state.focusedSessionProfile.set('spark')
  SDK.host.state.busy.set(false)

  const history = demo ? DEMO_HISTORY : LIVE_HISTORY

  SDK.host.request = async (method, params = {}) => {
    calls.push({ method, params })

    if (method === 'session.history') {
      return { count: history.length, messages: history }
    }

    if (method === 'display.status') {
      return {
        profile: 'spark',
        profile_key: 'local:spark',
        supported: true,
        installed: true,
        running: true,
        geometry: '1440x900',
        missing: [],
        lease: { holder: 'agent', epoch: 1, since: Date.now() / 1000, reason: '' }
      }
    }

    if (method === 'display.thumbnail') {
      return { data_url: SCREEN_FRAMES[frameIndex++ % SCREEN_FRAMES.length], suppressed: null }
    }

    if (method === 'display.start') {
      return { running: true, geometry: '1440x900' }
    }

    return { ok: true }
  }
  SDK.host.requestProfile = SDK.host.request
  SDK.host.composer.submit = (sessionId, text) => {
    calls.push({ method: 'composer.submit', params: { session_id: sessionId, text } })
    return false
  }
  SDK.host.profiles = { list: async () => ({ profiles: [{ name: 'spark', bot_title: 'Spark', model: 'claude-sonnet-4.5' }] }) }

  const emit = (type, payload = {}) => {
    for (const fn of listeners.get(type) || []) {
      fn({ type, session_id: 'rt-live', payload })
    }
  }

  if (demo) {
    SDK.host.state.busy.set(true)
  }

  window.__demoShown = 0
  bindAutoScreen(ctx, {
    show: () => {
      window.__demoShown += 1
    }
  })

  window.__demo = {
    screen() {
      emit('tool.start', { name: 'computer_use', tool_id: 't-screen', args: { action: 'screenshot' } })
      SDK.host.state.busy.set(true)
    },
    finish() {
      emit('tool.complete', { name: 'computer_use', tool_id: 't-screen', summary: 'Desktop control finished' })
      SDK.host.state.busy.set(false)
    },
    console() {
      const chunks = [
        { process_id: 'shoot', chunk: '$ node tests/harness/shoot.mjs\n' },
        { process_id: 'shoot', chunk: '▸ working-dark   448×632   overflow 0\n' },
        { process_id: 'shoot', chunk: '▸ screen-live    760×620   overflow 0\n' },
        { process_id: 'shoot', chunk: '▸ console-dark   620×540   overflow 0\n\n' },
        { process_id: 'gates', chunk: '$ node tests/registration.mjs\n' },
        { process_id: 'gates', chunk: '[gate] pass 1  ok  registration\n' },
        { process_id: 'gates', chunk: '[gate] pass 2  ok  live stream\n' },
        { process_id: 'gates', chunk: '[gate] pass 3  ok  interaction\n' },
        { process_id: 'gates', chunk: '[gate] pass 4  ok  screen pop\n' }
      ]

      chunks.forEach((chunk, index) => {
        window.setTimeout(() => emit('agent.terminal.output', chunk), index * 230)
      })
    },
    busy(on) {
      SDK.host.state.busy.set(Boolean(on))
    }
  }

  if (demo && params.get('cursor') === '1') {
    const dot = document.createElement('div')
    dot.className = 'demo-cursor'
    dot.dataset.down = 'false'
    dot.style.transform = 'translate3d(720px, 450px, 0)'
    document.body.appendChild(dot)

    document.addEventListener('mousemove', event => {
      dot.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
    })
    document.addEventListener('mousedown', () => {
      dot.dataset.down = 'true'
    })
    document.addEventListener('mouseup', () => {
      dot.dataset.down = 'false'
    })
  }

  function LiveHarness() {
    useEffect(() => {
      let cancelled = false
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

      if (demo) {
        window.__demoReady = true
        return () => {
          cancelled = true
        }
      }

      ;(async () => {
        await wait(320)
        if (cancelled) return

        SDK.host.state.busy.set(true)
        emit('message.start')
        await wait(30)
        emit('message.delta', { text: 'The card is ' })
        await wait(30)
        emit('message.delta', { text: 'floating above the workspace.' })
        emit('tool.start', { name: 'terminal', tool_id: 't1', args: { command: 'npm test' } })
        await wait(90)
        emit('tool.complete', { name: 'terminal', tool_id: 't1', summary: '12 passed' })
        emit('todo.updated', { todos: [
          { content: 'Wire the live stream', status: 'completed' },
          { content: 'Run the gates', status: 'in_progress' }
        ] })
        await wait(40)
        window.__livePlan = document.querySelector('.halo-plan')?.textContent || ''
        emit('session.usage', { context_percent: 52, context_used: 104000 })
        emit('message.interim', { text: 'All gates passed.', already_streamed: false })
        emit('message.complete', { text: 'The card is floating above the workspace.', status: 'complete' })
        SDK.host.state.busy.set(false)

        await wait(220)
        const input = document.querySelector('.halo-input')
        const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set
        setter.call(input, 'Run the final gate')
        input.dispatchEvent(new Event('input', { bubbles: true }))
        await wait(30)
        document.querySelector('.halo-send').click()
        await wait(320)

        const card = document.querySelector('.halo-card')
        window.__liveDone = {
          text: card?.innerText || '',
          plan: window.__livePlan || '',
          calls,
          card: Boolean(card)
        }
      })()

      return () => {
        cancelled = true
      }
    }, [])

    return <HaloWindow defaultTab={initialTab} preview={preview} />
  }

  createRoot(document.getElementById('halo-root')).render(<LiveHarness />)
}

window.__HALO_COUNTS__ = window.__HALO_COUNTS__ || {}

if (params.get('live') === '1') {
  mountLive()
} else {
  createRoot(document.getElementById('halo-root')).render(<Harness />)
}
