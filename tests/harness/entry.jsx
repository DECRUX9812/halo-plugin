import { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'

import HaloWindow from '../../src/HaloWindow.jsx'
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

createRoot(document.getElementById('halo-root')).render(<Harness />)
