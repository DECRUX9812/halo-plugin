import { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'

import * as SDK from '@hermes/plugin-sdk'

import HaloWindow from '../../src/HaloWindow.jsx'
import { setPluginContext } from '../../src/session.js'
import { installStyles } from '../../src/styles.js'
import { makeFixture } from './fixtures.js'

installStyles()

const params = new URLSearchParams(window.location.search)
const initial = params.get('state') || 'working'
const initialTheme = params.get('theme') || 'dark'
const chrome = params.get('chrome') !== '0'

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
      <HaloWindow fixture={session} />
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

function mountLive() {
  const listeners = new Map()
  const calls = []

  const ctx = {
    onEvent: (type, fn) => {
      listeners.set(type, [...(listeners.get(type) || []), fn])
      return () => {
        listeners.set(type, (listeners.get(type) || []).filter(item => item !== fn))
      }
    },
    storage: {
      get: (_key, fallback) => fallback,
      set: () => {},
      remove: () => {}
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

  SDK.host.request = async (method, params = {}) => {
    calls.push({ method, params })

    if (method === 'session.history') {
      return { count: LIVE_HISTORY.length, messages: LIVE_HISTORY }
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

  function LiveHarness() {
    useEffect(() => {
      let cancelled = false
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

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

    return <HaloWindow />
  }

  createRoot(document.getElementById('halo-root')).render(<LiveHarness />)
}

if (params.get('live') === '1') {
  mountLive()
} else {
  createRoot(document.getElementById('halo-root')).render(<Harness />)
}
