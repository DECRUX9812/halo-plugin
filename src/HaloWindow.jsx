import * as SDK from '@hermes/plugin-sdk'
import { createElement, memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { elapsed, modelLabel, toolDetail, toolMeta } from './format.js'
import { Icon, Wave } from './icons.jsx'
import { getPluginContext, useBotSession, statusLine } from './session.js'
import { screenCache, screenPhase, screenSignal } from './signal.js'
import { LIMITS, loadLayout, saveLayout } from './store.js'
import { stripAnsi, useConsoleFeed, useScreenFeed } from './surfaces.js'
import { BUILD } from './version.js'

const clamp = (value, lo, hi) => Math.min(Math.max(value, lo), hi)

// Harness-only counters. The offline perf gate sets this object before mounting
// the real component; in the app it is undefined and costs one property read.
function markRender(name) {
  if (typeof window !== 'undefined' && window.__HALO_COUNTS__) {
    window.__HALO_COUNTS__[name] = (window.__HALO_COUNTS__[name] || 0) + 1
  }
}

const STARTERS = [
  { icon: 'sparkles', text: 'Plan my next step' },
  { icon: 'terminal', text: 'Write a quick script' },
  { icon: 'globe', text: 'Explain a concept' }
]

function orbColor(profile) {
  try {
    return typeof SDK.profileColor === 'function' ? SDK.profileColor(profile) : ''
  } catch {
    return ''
  }
}

function Orb({ profile, name, size }) {
  const AgentOrb = SDK.AgentOrb

  if (AgentOrb) {
    try {
      return <AgentOrb profile={profile} size={size} />
    } catch {
      // fall through to the initial disc
    }
  }

  return (
    <span className="halo-orb-fallback" style={{ width: size, height: size }}>
      {String(name || 'H').slice(0, 1).toUpperCase()}
    </span>
  )
}

const Markdown = memo(function Markdown({ text }) {
  const MessageTextContent = SDK.MessageTextContent

  if (MessageTextContent) {
    try {
      return (
        <div className="halo-md">
          <MessageTextContent text={text} />
        </div>
      )
    } catch {
      // fall through
    }
  }

  return (
    <div className="halo-md" style={{ whiteSpace: 'pre-wrap' }}>
      {text}
    </div>
  )
})

function splitTableRow(line) {
  return String(line)
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map(cell => cell.trim().replace(/\*\*(.*?)\*\*/g, '$1').replace(/`(.*?)`/g, '$1'))
}

function docSegments(text) {
  const rawLines = String(text || '').split(/\r?\n/)
  const lines = []

  // The platform markdown renderer treats a soft-wrapped continuation of a
  // list item as a separate paragraph. Join those continuation lines first so
  // a long bullet renders as one item instead of an orphan sentence.
  for (const line of rawLines) {
    const previous = lines[lines.length - 1]

    if (
      previous &&
      /^\s{2,}\S/.test(line) &&
      /^\s*([-*+]|\d+\.)\s+/.test(previous) &&
      !/^\s*\|/.test(line)
    ) {
      lines[lines.length - 1] = `${previous.replace(/\s+$/, '')} ${line.trim()}`
    } else {
      lines.push(line)
    }
  }

  const segments = []
  let buffer = []

  const flush = () => {
    if (buffer.length) {
      segments.push({ type: 'md', text: buffer.join('\n') })
      buffer = []
    }
  }

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const next = lines[index + 1]

    if (line.includes('|') && next && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(next)) {
      flush()
      const header = splitTableRow(line)
      const rows = []
      index += 2

      while (index < lines.length && lines[index].includes('|') && lines[index].trim()) {
        rows.push(splitTableRow(lines[index]))
        index += 1
      }

      segments.push({ type: 'table', header, rows })
      index -= 1
      continue
    }

    buffer.push(line)
  }

  flush()
  return segments
}

const DocsMarkdown = memo(function DocsMarkdown({ text }) {
  const segments = useMemo(() => docSegments(text), [text])

  return (
    <>
      {segments.map((segment, index) =>
        segment.type === 'table' ? (
          <div className="halo-doc-table-wrap" key={`table-${index}`}>
            <table className="halo-doc-table">
              <thead>
                <tr>
                  {segment.header.map((cell, cellIndex) => (
                    <th key={cellIndex}>{cell}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {segment.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {segment.header.map((_, cellIndex) => (
                      <td key={cellIndex}>{row[cellIndex] || ''}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Markdown key={`md-${index}`} text={segment.text} />
        )
      )}
    </>
  )
})

const ToolRow = memo(function ToolRow({ message }) {
  const meta = toolMeta(message.name)
  const detail = toolDetail(message)
  const running = message.status === 'running'
  const failed = message.status === 'failed'
  const state = running ? 'running' : failed ? 'failed' : 'done'

  return (
    <div className="halo-tool" data-state={state} title={detail || meta.label}>
      <span className="halo-tool-icon">
        <Icon name={meta.icon} size={12} />
      </span>
      <span className="halo-tool-name">{meta.label}</span>
      {detail ? <span className="halo-tool-detail">{detail}</span> : <span className="halo-tool-detail" />}
      <span className="halo-tool-state">
        {running ? <i className="halo-spin" /> : failed ? <Icon className="halo-fail" name="alert" size={11} /> : <Icon className="halo-check" name="check" size={12} />}
      </span>
    </div>
  )
})

const Message = memo(function Message({ message }) {
  if (message.role === 'tool') {
    return (
      <div className="halo-msg" data-role="tool">
        <ToolRow message={message} />
      </div>
    )
  }

  if (message.role === 'user') {
    return (
      <div className="halo-msg" data-role="user">
        <div className="halo-bubble" data-failed={message.failed ? 'true' : undefined}>
          {message.text}
        </div>
      </div>
    )
  }

  if (!message.text.trim() && !message.streaming) {
    return null
  }

  return (
    <div className="halo-msg" data-role="assistant">
      <Markdown text={message.text} />
    </div>
  )
})

function Thinking({ label }) {
  return (
    <div className="halo-thinking">
      <span className="halo-dots">
        <i />
        <i />
        <i />
      </span>
      <span>{label || 'Thinking'}</span>
    </div>
  )
}

function PlanStrip({ todos }) {
  const done = todos.filter(todo => /^(completed|done)$/i.test(String(todo.status || ''))).length
  const current = todos.find(todo => /progress/i.test(String(todo.status || ''))) || todos.find(todo => !/^(completed|done)$/i.test(String(todo.status || '')))
  const label = current ? current.content || current.task || current.text || '' : ''
  const pct = todos.length ? Math.round((done / todos.length) * 100) : 0

  return (
    <div className="halo-plan" title={label}>
      <span className="halo-plan-count">
        {done}/{todos.length}
      </span>
      <span className="halo-plan-label">{label || 'Plan'}</span>
      <span className="halo-plan-bar">
        <i style={{ width: `${pct}%` }} />
      </span>
    </div>
  )
}

function Empty({ name, profile, onChip }) {
  return (
    <div className="halo-empty">
      <div className="halo-empty-orb">
        <Orb name={name} profile={profile} size={46} />
      </div>
      <h3>Hey — I’m {name}.</h3>
      <p>Ask me anything. This window stays with you while you work.</p>
      <div className="halo-starters">
        {STARTERS.map(item => (
          <button className="halo-starter" key={item.text} onClick={() => onChip(item.text)} type="button">
            <Icon className="halo-starter-icon" name={item.icon} size={13} />
            <span>{item.text}</span>
            <Icon className="halo-starter-chev" name="chevron-right" size={11} />
          </button>
        ))}
      </div>
    </div>
  )
}


const TABS = [
  { id: 'chat', label: 'Chat', icon: 'message' },
  { id: 'screen', label: 'Screen', icon: 'monitor' },
  { id: 'console', label: 'Console', icon: 'terminal' },
  { id: 'docs', label: 'Docs', icon: 'file' },
  { id: 'preview', label: 'Preview', icon: 'globe' }
]

const TAB_PREF = {
  screen: { w: 820, h: 650 },
  console: { w: 620, h: 540 },
  docs: { w: 760, h: 700 },
  preview: { w: 720, h: 600 }
}

function useNow(active) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!active) {
      return undefined
    }

    const timer = window.setInterval(() => setNow(Date.now()), 1000)

    return () => window.clearInterval(timer)
  }, [active])

  return now
}

function normalizeUrl(raw) {
  const text = String(raw || '').trim()

  if (!text) {
    return ''
  }

  if (/^(https?|file):\/\//i.test(text)) {
    return text
  }

  if (text.startsWith('/')) {
    return text
  }

  if (/^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?(\/|$)/i.test(text)) {
    return `http://${text}`
  }

  if (/^[\w.-]+\.[a-z]{2,}(:\d+)?(\/|$)/i.test(text)) {
    return `https://${text}`
  }

  return text
}

function isVideoUrl(raw) {
  return /\.(mp4|webm|m4v|mov|ogv)(?:[?#]|$)/i.test(String(raw || ''))
}

function formatBytes(bytes) {
  const value = Number(bytes) || 0

  if (value < 1024) {
    return `${value} B`
  }

  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(value < 10 * 1024 ? 1 : 0)} KB`
  }

  return `${(value / (1024 * 1024)).toFixed(1)} MB`
}

function lineTone(row) {
  const text = String(row)

  if (/(^|\s)(error|failed|failure|traceback|exception|✗)/i.test(text)) {
    return 'bad'
  }

  if (/(^|\s)(ok|pass|passed|done|success|complete|✓)/i.test(text)) {
    return 'ok'
  }

  if (/^\s*(\$|>|#|❯)\s/.test(text)) {
    return 'cmd'
  }

  return ''
}

const ScreenPanel = memo(function ScreenPanel({
  profile,
  connectionId,
  active,
  fixture,
  retryKey,
  session,
  auto,
  onAuto,
  onRetry
}) {
  markRender('screen')
  const feed = useScreenFeed({ profile, connectionId, active, fixture, retryKey })
  const stageRef = useRef(null)
  const [zoom, setZoom] = useState(false)
  const now = useNow(feed.phase === 'live')

  useEffect(() => {
    if (screenPhase.get() !== feed.phase) {
      screenPhase.set(feed.phase)
    }

    const cached = screenCache.get()

    if (!cached || cached.frame !== feed.frame || cached.phase !== feed.phase || cached.at !== feed.at) {
      screenCache.set({ frame: feed.frame || null, at: feed.at || 0, phase: feed.phase })
    }
  }, [feed.phase, feed.frame, feed.at])

  const live = feed.phase === 'live'
  const age = live && feed.at ? Math.max(0, Math.round((now - feed.at) / 1000)) : 0
  const running = [...session.messages].reverse().find(message => message.role === 'tool' && message.status === 'running')
  const toolLine = running
    ? `${toolMeta(running.name).label}${running.startedAt ? ` · ${elapsed(running.startedAt)}` : ''}`
    : session.activity?.text || (session.busy ? 'Working' : 'Idle')
  const label =
    { live: 'LIVE', waking: 'WAKING', paused: 'PAUSED', error: 'LOST', unavailable: 'OFFLINE', idle: 'READY' }[feed.phase] ||
    'READY'
  const toggleZoom = useCallback(() => {
    setZoom(current => {
      const next = !current

      window.requestAnimationFrame(() => {
        const element = stageRef.current

        if (element && next) {
          element.scrollLeft = Math.max(0, (element.scrollWidth - element.clientWidth) / 2)
          element.scrollTop = Math.max(0, (element.scrollHeight - element.clientHeight) / 2)
        }
      })

      return next
    })
  }, [])

  const detail =
    feed.phase === 'waking'
      ? 'First boot can take a few seconds.'
      : feed.phase === 'paused'
        ? feed.error || 'The preview pauses while a human has control of this desktop.'
        : feed.phase === 'error' || feed.phase === 'unavailable'
          ? feed.error || 'The desktop feed stopped answering.'
          : feed.phase === 'idle'
            ? 'This tab fills as soon as the bot’s desktop is running.'
            : ''

  return (
    <div className="halo-screen">
      <div className="halo-screen-bar">
        <span className="halo-live" data-phase={feed.phase}>
          <i />
          <span>{label}</span>
        </span>
        <span className="halo-screen-name">{session.name}’s desktop</span>
        {live ? <span className="halo-screen-age">{age}s ago</span> : null}
        <span className="halo-screen-spacer" />
        <span className="halo-zoomset" role="group" aria-label="Zoom">
          <button data-on={zoom ? 'false' : 'true'} onClick={() => setZoom(false)} type="button">
            Fit
          </button>
          <button data-on={zoom ? 'true' : 'false'} onClick={toggleZoom} type="button">
            100%
          </button>
        </span>
      </div>

      <div
        className="halo-screen-stage"
        data-phase={feed.phase}
        data-zoom={zoom ? 'true' : 'false'}
        onDoubleClick={toggleZoom}
        ref={stageRef}
      >
        {feed.frame ? <img alt="" className="halo-screen-img" draggable={false} src={feed.frame} /> : null}
        <span className="halo-screen-shade" />
        {feed.phase !== 'live' ? (
          <div className="halo-screen-veil">
            {feed.phase === 'waking' ? <span className="halo-screen-spinner" /> : null}
            <b>
              {feed.phase === 'waking'
                ? 'Waking the desktop'
                : feed.phase === 'paused'
                  ? 'Preview paused'
                  : feed.phase === 'unavailable'
                    ? 'No desktop to show'
                    : feed.phase === 'error'
                      ? 'Screen lost'
                      : 'Screen ready'}
            </b>
            <p>{detail}</p>
            {feed.phase === 'error' || feed.phase === 'unavailable' ? (
              <button className="halo-screen-retry" onClick={onRetry} type="button">
                Try again
              </button>
            ) : null}
          </div>
        ) : null}
        <div className="halo-screen-hud">
          <span className="halo-screen-tool">{live ? toolLine : '—'}</span>
          <span className="halo-screen-fps">{live ? (zoom ? '100% · scroll to pan' : '1 fps') : ''}</span>
        </div>
      </div>

      <div className="halo-screen-foot">
        <label className="halo-switch">
          <input checked={auto} onChange={event => onAuto(event.target.checked)} type="checkbox" />
          <i />
          <span>Pop out when a bot uses its screen</span>
        </label>
        <span className="halo-screen-note">Read-only</span>
      </div>
    </div>
  )
})

const ConsolePanel = memo(function ConsolePanel({ feed, session }) {
  const scrollRef = useRef(null)
  const [atBottom, setAtBottom] = useState(true)
  const [copied, setCopied] = useState(false)
  const lines = feed.lines || []
  const blocks = useMemo(
    () =>
      lines.map(line => ({
        ...line,
        rows: stripAnsi(line.text)
          .split('\n')
          .filter(Boolean)
      })),
    [lines]
  )

  useEffect(() => {
    const element = scrollRef.current

    if (element && atBottom) {
      element.scrollTop = element.scrollHeight
    }
  }, [lines, atBottom])

  const onScroll = useCallback(() => {
    const element = scrollRef.current

    if (element) {
      setAtBottom(element.scrollHeight - element.scrollTop - element.clientHeight < 40)
    }
  }, [])

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(lines.map(line => stripAnsi(line.text)).join('\n'))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1200)
    } catch {
      // Clipboard denial is not worth a toast.
    }
  }, [lines])

  return (
    <div className="halo-console">
      <div className="halo-console-bar">
        <span className="halo-console-title">
          <Icon name="terminal" size={11} />
          <span>Terminal output</span>
        </span>
        <span className="halo-console-state" data-live={session.busy ? 'true' : 'false'}>
          <i />
          <span>{session.busy ? 'streaming' : 'idle'}</span>
        </span>
        <span className="halo-console-spacer" />
        {lines.length ? (
          <button className="halo-console-btn" onClick={() => void copy()} type="button">
            {copied ? 'Copied' : 'Copy'}
          </button>
        ) : null}
        {lines.length ? (
          <button className="halo-console-btn" onClick={feed.clear} type="button">
            Clear
          </button>
        ) : null}
      </div>

      <div className="halo-console-scroll" onScroll={onScroll} ref={scrollRef}>
        {blocks.length ? (
          blocks.map(line => (
            <div className="halo-console-block" key={line.key}>
              <div className="halo-console-proc">
                <i />
                <span>{line.proc}</span>
              </div>
              {line.rows.map((row, index) => (
                <pre className="halo-console-line" data-tone={lineTone(row)} key={index}>
                  {row}
                </pre>
              ))}
            </div>
          ))
        ) : (
          <div className="halo-console-empty">
            <span className="halo-console-empty-icon">
              <Icon name="terminal" size={16} />
            </span>
            <b>No terminal output yet</b>
            <p>When {session.name} runs a command, the output streams here — read-only, no shell to break.</p>
          </div>
        )}
      </div>

      <div className="halo-console-foot">
        <span>Console · read-only</span>
        <span className="halo-console-spacer" />
        <span>agent.terminal.output</span>
      </div>

      {!atBottom && lines.length ? (
        <button
          className="halo-console-jump"
          onClick={() => {
            const element = scrollRef.current

            if (element) {
              element.scrollTop = element.scrollHeight
              setAtBottom(true)
            }
          }}
          type="button"
        >
          Latest
        </button>
      ) : null}
    </div>
  )
})

const DocsPanel = memo(function DocsPanel({ onPreview, session }) {
  const inputRef = useRef(null)
  const scrollRef = useRef(null)
  const [doc, setDoc] = useState(null)
  const [raw, setRaw] = useState(false)
  const [error, setError] = useState('')
  const [drag, setDrag] = useState(false)
  const [more, setMore] = useState(false)

  const load = useCallback(async file => {
    if (!file) {
      return
    }

    try {
      const text = await file.text()
      setDoc({ name: file.name, size: file.size, text })
      setError('')
    } catch {
      setError('Could not read that file.')
    }
  }, [])

  const onDrop = useCallback(
    event => {
      event.preventDefault()
      setDrag(false)
      load(event.dataTransfer?.files?.[0])
    },
    [load]
  )

  useEffect(() => {
    if (!doc) {
      setMore(false)
      return undefined
    }

    const element = scrollRef.current

    if (!element) {
      return undefined
    }

    const update = () => setMore(element.scrollHeight - element.scrollTop - element.clientHeight > 24)
    update()

    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    observer?.observe(element)

    if (element.firstElementChild) {
      observer?.observe(element.firstElementChild)
    }

    return () => observer?.disconnect()
  }, [doc, raw])

  return (
    <div
      className="halo-docs"
      data-doc={doc ? 'true' : 'false'}
      data-drag={drag ? 'true' : 'false'}
      onDragEnter={event => {
        event.preventDefault()
        setDrag(true)
      }}
      onDragLeave={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setDrag(false)
        }
      }}
      onDragOver={event => event.preventDefault()}
      onDrop={onDrop}
    >
      <input
        accept=".md,.markdown,.mdx,.txt,.json,.csv,.log,.yaml,.yml,.toml,.html,.css,.js,.ts,.tsx,.py,.sh"
        aria-label="Choose a document"
        hidden
        onChange={event => {
          load(event.target.files?.[0])
          event.target.value = ''
        }}
        ref={inputRef}
        type="file"
      />

      {doc ? (
        <>
          <div className="halo-docs-bar">
            <span className="halo-docs-file">
              <Icon name="file" size={12} />
              <b>{doc.name}</b>
              <span>{formatBytes(doc.size)}</span>
            </span>
            <span className="halo-docs-spacer" />
            <div className="halo-docs-seg" role="group" aria-label="Document view">
              <button data-on={raw ? 'false' : 'true'} onClick={() => setRaw(false)} type="button">
                Rendered
              </button>
              <button data-on={raw ? 'true' : 'false'} onClick={() => setRaw(true)} type="button">
                Source
              </button>
            </div>
            <button className="halo-preview-btn" onClick={() => inputRef.current?.click()} title="Open another file" type="button">
              <Icon name="folder" size={12} />
            </button>
            <button className="halo-docs-clear" onClick={() => setDoc(null)} title="Close document" type="button">
              Clear
            </button>
          </div>

          <div
            className="halo-docs-scroll"
            onScroll={event => {
              const element = event.currentTarget
              setMore(element.scrollHeight - element.scrollTop - element.clientHeight > 24)
            }}
            ref={scrollRef}
          >
            <div className="halo-docs-body">
              {raw ? <pre className="halo-docs-source">{doc.text}</pre> : <DocsMarkdown text={doc.text} />}
            </div>
          </div>

          {more ? (
            <button
              className="halo-docs-more"
              onClick={() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })}
              type="button"
            >
              More <Icon name="chevron-down" size={10} />
            </button>
          ) : null}

          <div className="halo-docs-foot">
            <span>Local document</span>
            <span className="halo-docs-spacer" />
            <span>{doc.text.split(/\r?\n/).length.toLocaleString()} lines · read-only</span>
          </div>
        </>
      ) : (
        <div className="halo-docs-empty">
          <span className="halo-docs-empty-icon">
            <Icon name="file" size={19} />
          </span>
          <b>Open a doc right here</b>
          <p>Drop a Markdown or text file, or choose one. It stays on this machine — nothing is uploaded.</p>
          <button className="halo-docs-pick" onClick={() => inputRef.current?.click()} type="button">
            Choose a file
          </button>
          <span className="halo-docs-hint">.md · .txt · .json · .log</span>
          <button className="halo-docs-web" onClick={onPreview} type="button">
            Web doc instead? Open Preview
          </button>
        </div>
      )}

      {error ? <span className="halo-docs-error">{error}</span> : null}
      {drag ? <span className="halo-docs-drop">Drop to open</span> : null}
    </div>
  )
})

const PreviewPanel = memo(function PreviewPanel({ active = true, initial, session }) {
  const stored = (() => {
    try {
      return getPluginContext()?.storage?.get('preview-target', '') || ''
    } catch {
      return ''
    }
  })()

  const [value, setValue] = useState(() => initial || stored)
  const [target, setTarget] = useState(() => initial || stored)
  const [nonce, setNonce] = useState(0)
  const [pip, setPip] = useState(false)
  const videoRef = useRef(null)
  const isElectron = typeof window !== 'undefined' && (Boolean(window.hermesDesktop) || /Electron/i.test(navigator.userAgent))
  const video = isVideoUrl(target)
  const pipSupported =
    typeof document !== 'undefined' && Boolean(document.pictureInPictureEnabled) && typeof HTMLVideoElement !== 'undefined'

  const open = useCallback(raw => {
    const next = normalizeUrl(raw)

    if (!next) {
      return
    }

    setValue(next)
    setTarget(next)
    setPip(false)

    try {
      getPluginContext()?.storage?.set('preview-target', next)
    } catch {
      // Storage is optional; the tab still previews for this session.
    }
  }, [])

  const reload = useCallback(() => {
    setPip(false)
    setNonce(count => count + 1)
  }, [])

  const togglePip = useCallback(async () => {
    const element = videoRef.current

    if (!element || !pipSupported) {
      return
    }

    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture()
      } else {
        await element.requestPictureInPicture()
      }
    } catch {
      // PiP can be denied by the host; the inline player still works.
    }
  }, [pipSupported])

  useEffect(() => {
    if (!active && !pip) {
      videoRef.current?.pause()
    }
  }, [active, pip])

  return (
    <div className="halo-preview">
      <form
        className="halo-preview-bar"
        onSubmit={event => {
          event.preventDefault()
          open(value)
        }}
      >
        <Icon className="halo-preview-globe" name="globe" size={12} />
        <input
          aria-label="Preview URL"
          className="halo-preview-input"
          onChange={event => setValue(event.target.value)}
          placeholder="Paste a URL — a local app, a doc, a dashboard…"
          spellCheck={false}
          value={value}
        />
        <button className="halo-preview-open" disabled={!value.trim()} type="submit">
          Open
        </button>
        <button className="halo-preview-btn" disabled={!target} onClick={reload} title="Reload" type="button">
          <Icon name="refresh" size={12} />
        </button>
        {video ? (
          <button
            className="halo-preview-btn halo-preview-pip"
            data-on={pip ? 'true' : 'false'}
            disabled={!pipSupported}
            onClick={() => void togglePip()}
            title={pipSupported ? 'Picture in picture' : 'Picture in picture is not available here'}
            type="button"
          >
            <Icon name="pip" size={12} />
            <span>PiP</span>
          </button>
        ) : null}
        <button
          className="halo-preview-btn"
          disabled={!target}
          onClick={() => window.open(target, '_blank', 'noopener,noreferrer')}
          title="Open in a window"
          type="button"
        >
          <Icon name="external" size={12} />
        </button>
      </form>

      <div className="halo-preview-stage">
        {target ? (
          video ? (
            <div className="halo-video-wrap">
              <video
                className="halo-video"
                controls
                key={`video-${nonce}`}
                onEnterPictureInPicture={() => setPip(true)}
                onLeavePictureInPicture={() => setPip(false)}
                playsInline
                preload="metadata"
                ref={videoRef}
                src={target}
              />
              <span className="halo-video-badge">
                <Icon name="video" size={11} />
                Inline video
              </span>
            </div>
          ) : isElectron ? (
            createElement('webview', {
              allowpopups: 'true',
              className: 'halo-preview-frame',
              key: `webview-${nonce}`,
              partition: 'persist:halo-preview',
              src: target
            })
          ) : (
            <iframe
              className="halo-preview-frame"
              key={`iframe-${nonce}`}
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads"
              src={target}
              title="Halo preview"
            />
          )
        ) : (
          <div className="halo-preview-empty">
            <span className="halo-preview-empty-icon">
              <Icon name="globe" size={18} />
            </span>
            <b>Any surface, beside your work</b>
            <p>Paste a URL to a local app, a dashboard, or a doc. An mp4 link plays inline and can pop into picture-in-picture.</p>
            <div className="halo-preview-chips">
              {['http://localhost:3000', 'http://localhost:8000', 'https://hermes-agent.nousresearch.com/docs'].map(url => (
                <button key={url} onClick={() => open(url)} type="button">
                  {url.replace(/^https?:\/\//, '')}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="halo-preview-foot">
        <span>{target ? (video ? 'Video surface' : 'Web surface') : `${session.name} · no target`}</span>
        <span className="halo-preview-spacer" />
        {video && pip ? <span className="halo-preview-live">PiP open</span> : null}
        {target ? (
          <button onClick={() => window.open(target, '_blank', 'noopener,noreferrer')} type="button">
            Can’t embed? Open ↗
          </button>
        ) : null}
      </div>
    </div>
  )
})

function equal(a, b) {
  return Boolean(a && b && a.w === b.w && a.h === b.h && a.right === b.right && a.bottom === b.bottom)
}

function clampGeo(geo, stage) {
  const topGuard = stage.top || 0
  const maxW = Math.max(240, stage.w - LIMITS.edge * 2)
  const maxH = Math.max(240, stage.h - topGuard - LIMITS.edge * 2)
  const w = clamp(geo.w, Math.min(LIMITS.minW, maxW), maxW)
  const h = clamp(geo.h, Math.min(LIMITS.minH, maxH), maxH)
  const right = clamp(geo.right, LIMITS.margin, Math.max(LIMITS.margin, stage.w - w - LIMITS.margin))
  const bottom = clamp(geo.bottom, LIMITS.margin, Math.max(LIMITS.margin, stage.h - h - topGuard - LIMITS.margin))

  return { w, h, right, bottom }
}

function layoutStyle(stage, geo) {
  return {
    left: Math.round(stage.w - geo.right - geo.w),
    top: Math.round(stage.h - geo.bottom - geo.h),
    width: Math.round(geo.w),
    height: Math.round(geo.h)
  }
}

function snapGeometry(geo, stage, enabled) {
  if (!enabled) {
    return geo
  }

  const maxRight = Math.max(LIMITS.margin, stage.w - geo.w - LIMITS.margin)
  const maxBottom = Math.max(LIMITS.margin, stage.h - geo.h - (stage.top || 0) - LIMITS.margin)
  const threshold = 22

  return {
    ...geo,
    right: geo.right <= threshold ? LIMITS.margin : geo.right >= maxRight - threshold ? maxRight : geo.right,
    bottom: geo.bottom <= threshold ? LIMITS.margin : geo.bottom >= maxBottom - threshold ? maxBottom : geo.bottom
  }
}

function LiveElapsed({ since }) {
  const [, force] = useState(0)

  useEffect(() => {
    if (!since) {
      return undefined
    }

    const timer = window.setInterval(() => force(tick => (tick + 1) % 100000), 1000)

    return () => window.clearInterval(timer)
  }, [since])

  return since ? <span className="halo-elapsed">· {elapsed(since)}</span> : null
}

const CompactRail = memo(function CompactRail({ busy, onExpand, peek = false, session, side = 'right' }) {
  markRender('rail')

  return (
    <button aria-label="Open Halo" className="halo-rail" onClick={onExpand} title="Open Halo" type="button">
      <span className="halo-rail-orb">
        <Orb name={session.name} profile={session.profile} size={26} />
      </span>
      <span className="halo-rail-name">{session.name}</span>
      <span className="halo-rail-state">
        <i data-tone={busy ? 'busy' : 'idle'} />
        <span>{busy ? 'Working' : 'Ready'}</span>
      </span>
      <span className="halo-rail-open">
        <Icon name={side === 'left' ? 'chevron-right' : 'chevron-left'} size={11} />
      </span>
      {peek ? (
        <span aria-hidden="true" className="halo-peek-grip">
          <span className="halo-peek-avatar">
            <Orb name={session.name} profile={session.profile} size={13} />
          </span>
          <i data-tone={busy ? 'busy' : 'idle'} />
          <Icon className="halo-peek-arrow" name={side === 'left' ? 'chevron-right' : 'chevron-left'} size={10} />
        </span>
      ) : null}
    </button>
  )
})

const CompactMonitor = memo(function CompactMonitor({ busy, onExpand, session }) {
  markRender('monitor')
  const cached = SDK.useValue(screenCache)
  const frame = cached?.frame || null
  const status = busy ? 'Working' : frame ? 'Screen' : 'Ready'
  const badge = busy ? 'working' : frame ? 'screen' : 'ready'

  return (
    <div className="halo-monitor">
      <div className="halo-monitor-screen" data-busy={busy ? 'true' : 'false'}>
        {frame ? (
          <img alt="" className="halo-monitor-frame" decoding="async" draggable={false} src={frame} />
        ) : (
          <span className="halo-monitor-boot">
            <Orb name={session.name} profile={session.profile} size={30} />
          </span>
        )}
        <span className="halo-monitor-glare" />
        <span className="halo-monitor-badge">
          <i data-tone={badge} />
          {badge}
        </span>
        {busy ? <span className="halo-monitor-progress" /> : null}
      </div>

      <div className="halo-monitor-chin">
        <span className="halo-monitor-cam" />
        <span className="halo-monitor-name">{session.name}</span>
        <span className="halo-monitor-status">{status}</span>
        <button className="halo-monitor-expand" data-halo-no-drag="" onClick={onExpand} title="Open Halo" type="button">
          <Icon name="maximize" size={11} />
        </button>
      </div>

      <span className="halo-monitor-neck" />
      <span className="halo-monitor-base" />
    </div>
  )
})

export function HaloView({ session, onHide, defaultTab = 'chat', preview }) {
  markRender('card')
  const layerRef = useRef(null)
  const cardRef = useRef(null)
  const scrollRef = useRef(null)
  const inputRef = useRef(null)
  const menuRef = useRef(null)

  const [stage, setStage] = useState({ w: 0, h: 0, top: 0 })
  const [geo, setGeo] = useState(() => loadLayout())
  const [compact, setCompact] = useState(() => loadLayout().compact === true)
  const [compactStyle, setCompactStyleState] = useState(() => loadLayout().compactStyle)
  const [dockSide, setDockSide] = useState(() => loadLayout().dockSide)
  const [dockHint, setDockHint] = useState(null)
  const [snap, setSnap] = useState(() => loadLayout().snap)
  const [focus, setFocus] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [live, setLive] = useState(false)
  const [value, setValue] = useState('')
  const [atBottom, setAtBottom] = useState(true)
  const [tab, setTab] = useState(defaultTab)
  const [flash, setFlash] = useState(false)
  const [retryKey, setRetryKey] = useState(0)
  const [pageHidden, setPageHidden] = useState(false)
  const [menu, setMenu] = useState(false)
  const [previewReady, setPreviewReady] = useState(defaultTab === 'preview' || Boolean(preview))
  const [docsReady, setDocsReady] = useState(defaultTab === 'docs')
  const [auto, setAuto] = useState(() => {
    try {
      return getPluginContext()?.storage?.get('auto-screen', true) !== false
    } catch {
      return true
    }
  })

  const drag = useRef(null)
  const resize = useRef(null)
  const suppressClick = useRef(false)
  const geoRef = useRef(geo)
  const tabRef = useRef(defaultTab)
  const tabGeos = useRef({})
  const seenSignal = useRef(0)
  const booted = useRef(false)
  geoRef.current = geo

  const signal = SDK.useValue(screenSignal)
  const screenPhaseValue = SDK.useValue(screenPhase)
  const status = statusLine(session)
  const busy = Boolean(session.busy)

  const measure = useCallback(() => {
    const element = layerRef.current

    if (!element) {
      return
    }

    const rect = element.getBoundingClientRect()
    // The pane starts under the app's titlebar (`--titlebar-band-height`); the
    // floor keeps the card out of the window chrome on shells that report 0.
    const top = Math.max(rect.top, 40)
    const w = Math.max(280, window.innerWidth - rect.left)
    const h = Math.max(280, window.innerHeight - rect.top)

    setStage(current => (current.w === w && current.h === h && current.top === top ? current : { w, h, top }))
  }, [])

  useLayoutEffect(() => {
    measure()

    const element = layerRef.current
    const observer = element && typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    observer?.observe(element)
    window.addEventListener('resize', measure)

    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  // Keep the card inside the visible stage after a window resize.
  useEffect(() => {
    if (!stage.w || !stage.h) {
      return
    }

    setGeo(current => {
      const next = clampGeo(current, stage)

      return equal(current, next) ? current : next
    })
  }, [stage.w, stage.h])

  // Focus is the "watch it properly" size, so it follows the surface: the
  // screen and a web page are landscape, the conversation is a tall column.
  const focusBounds =
    tab === 'screen'
      ? { w: 1120, h: 834 }
      : tab === 'preview'
        ? { w: 1040, h: 800 }
        : tab === 'docs'
          ? { w: 880, h: 800 }
          : tab === 'console'
            ? { w: 920, h: 780 }
            : { w: 676, h: 848 }
  const focusSize = {
    w: Math.min(focusBounds.w, Math.max(LIMITS.minW, stage.w - LIMITS.edge * 2)),
    h: Math.min(focusBounds.h, Math.max(LIMITS.minH, stage.h - (stage.top || 0) - LIMITS.edge * 2)),
    right: LIMITS.edge,
    bottom: LIMITS.edge
  }

  const compactGeo = (() => {
    const topGuard = stage.top || 0
    const monitor = compactStyle === 'monitor'
    const rail = compactStyle === 'rail'
    const peek = compactStyle === 'peek'
    const docked = rail || peek
    const maxW = Math.max(160, stage.w - LIMITS.edge * 2)
    const w = docked ? 64 : monitor ? clamp(196, 160, maxW) : clamp(
      Math.min(Math.max(300, geo.w), 380),
      Math.min(LIMITS.minW, stage.w - LIMITS.edge * 2),
      Math.max(280, stage.w - LIMITS.edge * 2)
    )
    const h = docked ? 148 : monitor ? 168 : 66
    const right = docked
      ? dockSide === 'left'
        ? Math.max(0, stage.w - w)
        : 0
      : clamp(geo.right, LIMITS.margin, Math.max(LIMITS.margin, stage.w - w - LIMITS.margin))
    const bottom = docked
      ? clamp(Math.round((stage.h - h - topGuard) / 2), LIMITS.margin, Math.max(LIMITS.margin, stage.h - h - topGuard - LIMITS.margin))
      : clamp(geo.bottom, LIMITS.margin, Math.max(LIMITS.margin, stage.h - h - topGuard - LIMITS.margin))

    return { w, h, right, bottom }
  })()

  const effective = compact ? compactGeo : clampGeo(focus ? focusSize : geo, stage)

  const persist = useCallback(
    (next, overrides = {}) => {
      setGeo(next)
      saveLayout({ ...next, compact, compactStyle, dockSide, snap, ...overrides })
    },
    [compact, compactStyle, dockSide, snap]
  )

  const setCompactStyle = useCallback(
    next => {
      setCompactStyleState(next)
      saveLayout({ ...geoRef.current, compact, compactStyle: next, dockSide, snap })
    },
    [compact, dockSide, snap]
  )

  const setSnapMode = useCallback(
    next => {
      setSnap(next)
      saveLayout({ ...geoRef.current, compact, compactStyle, dockSide, snap: next })
    },
    [compact, compactStyle, dockSide]
  )

  const dockRail = useCallback(() => {
    setCompactStyleState('rail')
    setCompact(true)
    saveLayout({ ...geoRef.current, compact: true, compactStyle: 'rail', dockSide, snap })
  }, [dockSide, snap])

  const peekToEdge = useCallback(
    (side = dockSide) => {
      setDockSide(side)
      setCompactStyleState('peek')
      setCompact(true)
      saveLayout({ ...geoRef.current, compact: true, compactStyle: 'peek', dockSide: side, snap })
    },
    [dockSide, snap]
  )

  const setAutoMode = useCallback(next => {
    setAuto(next)

    try {
      getPluginContext()?.storage?.set('auto-screen', next)
    } catch {
      // A storage failure only means the plugin-level listener keeps its default.
    }
  }, [])

  // The screen surface owns its own feed now; the card only subscribes to the
  // phase atom and the mini computer reads the last frame from the cache. That
  // keeps a 1 fps screen from re-rendering the entire window on every grab.
  const screenFixture = session.__fixture ? session.screen : null
  const consoleFixture = session.__fixture ? session.console : null
  const consoleFeed = useConsoleFeed({
    runtimeId: session.runtimeId,
    active: tab === 'console' && !compact,
    fixture: consoleFixture
  })

  useEffect(() => {
    const onVisibility = () => setPageHidden(Boolean(document.hidden))
    document.addEventListener('visibilitychange', onVisibility)

    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const selectTab = useCallback(
    next => {
      if (tabRef.current === next) {
        return
      }

      const from = tabRef.current
      tabGeos.current[from] = geoRef.current
      tabRef.current = next
      setTab(next)

      if (next === 'preview') {
        setPreviewReady(true)
      }

      if (next === 'docs') {
        setDocsReady(true)
      }

      const pref = TAB_PREF[next]
      let target = geoRef.current

      if (next === 'chat') {
        target = tabGeos.current.chat || geoRef.current
      } else if (pref) {
        target = { ...target, w: Math.max(target.w, pref.w), h: Math.max(target.h, pref.h) }
      }

      const clamped = clampGeo(target, stage)

      if (!equal(clamped, geoRef.current)) {
        setGeo(clamped)
        saveLayout({ ...clamped, compact, compactStyle, dockSide, snap })
      }
    },
    [compact, compactStyle, dockSide, stage, snap]
  )

  // A tab can be the very first thing this card shows (deep links in the
  // harness, or a signal that fired before mount): give it the room it needs.
  useEffect(() => {
    if (booted.current || !stage.w || !stage.h) {
      return
    }

    booted.current = true
    const pref = TAB_PREF[tabRef.current]

    if (!pref) {
      return
    }

    const clamped = clampGeo(
      { ...geoRef.current, w: Math.max(geoRef.current.w, pref.w), h: Math.max(geoRef.current.h, pref.h) },
      stage
    )

    if (!equal(clamped, geoRef.current)) {
      persist(clamped)
    }
  }, [stage.w, stage.h, persist])

  const setCompactMode = useCallback(
    next => {
      setCompact(next)
      saveLayout({ ...geoRef.current, compact: next, compactStyle, dockSide, snap })

      if (!next) {
        window.setTimeout(() => inputRef.current?.focus(), 220)
      }
    },
    [compactStyle, dockSide, snap]
  )

  const selectTabRef = useRef(null)
  selectTabRef.current = selectTab

  // The plugin-level listener stamps this atom even while the window is hidden;
  // on mount (or while open) it is the whole pop-out behaviour.
  useEffect(() => {
    if (!signal || !signal.at || signal.at <= seenSignal.current) {
      return
    }

    seenSignal.current = signal.at

    if (compact) {
      setCompactMode(false)
    }

    selectTabRef.current?.('screen')
    setFlash(true)
    window.setTimeout(() => setFlash(false), 1200)
  }, [signal, compact, setCompactMode])

  // ── drag ────────────────────────────────────────────────────────────────
  const onHeadPointerDown = useCallback(
    event => {
      if (event.button !== 0 || event.target.closest('[data-halo-no-drag],button,input,textarea,a,label')) {
        return
      }

      drag.current = {
        x: event.clientX,
        y: event.clientY,
        right: effective.right,
        bottom: effective.bottom,
        dx: 0,
        dy: 0,
        moved: false
      }
      event.currentTarget.setPointerCapture?.(event.pointerId)
      setDragging(true)
    },
    [effective.right, effective.bottom]
  )

  const onHeadPointerMove = useCallback(
    event => {
      const started = drag.current

      if (!started) {
        return
      }

      const maxRight = Math.max(LIMITS.margin, stage.w - effective.w - LIMITS.margin)
      const maxBottom = Math.max(LIMITS.margin, stage.h - effective.h - (stage.top || 0) - LIMITS.margin)
      const right = clamp(started.right - (event.clientX - started.x), LIMITS.margin, maxRight)
      const bottom = clamp(started.bottom - (event.clientY - started.y), LIMITS.margin, maxBottom)
      const dx = started.right - right
      const dy = started.bottom - bottom

      started.dx = dx
      started.dy = dy
      started.moved = started.moved || Math.abs(event.clientX - started.x) + Math.abs(event.clientY - started.y) > 3

      if (cardRef.current) {
        cardRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`
      }

      const leftDistance = Math.max(0, stage.w - right - effective.w)
      const rightDistance = Math.max(0, right)
      setDockHint(rightDistance <= 34 ? 'right' : leftDistance <= 34 ? 'left' : null)
    },
    [effective.w, effective.h, stage.w, stage.h]
  )

  const endDrag = useCallback(
    event => {
      const started = drag.current
      drag.current = null
      setDragging(false)

      if (!started) {
        return
      }

      event.currentTarget.releasePointerCapture?.(event.pointerId)

      if (cardRef.current) {
        cardRef.current.style.transform = ''
      }

      if (started.moved) {
        // The click that follows a drag must not also expand the pill.
        suppressClick.current = true
        window.setTimeout(() => {
          suppressClick.current = false
        }, 0)

        const nextRight = started.right - started.dx
        const nextBottom = started.bottom - started.dy
        const leftDistance = Math.max(0, stage.w - nextRight - effective.w)
        const rightDistance = Math.max(0, nextRight)

        if (Math.min(leftDistance, rightDistance) <= 42) {
          // Flinging the window at an edge parks it as a peek handle instead
          // of leaving it 8 px from the edge doing nothing.
          peekToEdge(leftDistance < rightDistance ? 'left' : 'right')
          setDockHint(null)
          return
        }

        persist(snapGeometry({ ...geoRef.current, right: nextRight, bottom: nextBottom }, stage, snap))
      }

      setDockHint(null)
    },
    [effective.w, peekToEdge, persist, snap, stage]
  )

  const toggleFocus = useCallback(() => {
    if (compact) {
      setCompactMode(false)
    }

    setFocus(current => !current)
    setLive(true)
    window.setTimeout(() => setLive(false), 230)
  }, [compact, setCompactMode])

  useEffect(() => {
    if (!menu) {
      return undefined
    }

    const onPointerDown = event => {
      if (!menuRef.current?.contains(event.target)) {
        setMenu(false)
      }
    }

    document.addEventListener('pointerdown', onPointerDown, true)

    return () => document.removeEventListener('pointerdown', onPointerDown, true)
  }, [menu])

  useEffect(() => {
    const onKeyDown = event => {
      if (event.defaultPrevented) {
        return
      }

      if (event.key === 'Escape') {
        if (menu) {
          setMenu(false)
          event.preventDefault()
          return
        }

        if (focus) {
          setFocus(false)
          event.preventDefault()
          return
        }

        setCompactMode(!compact)
        event.preventDefault()
        return
      }

      const target = event.target
      const typing =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)

      if (typing) {
        return
      }

      if (event.altKey && ['1', '2', '3', '4', '5'].includes(event.key)) {
        event.preventDefault()

        if (compact) {
          setCompactMode(false)
        }

        selectTab(TABS[Number(event.key) - 1].id)
        return
      }

      if (event.altKey && event.key === 'Enter') {
        event.preventDefault()
        toggleFocus()
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => window.removeEventListener('keydown', onKeyDown)
  }, [compact, focus, menu, selectTab, setCompactMode, toggleFocus])

  const onHeadClick = useCallback(
    event => {
      if (suppressClick.current || event.target.closest('[data-halo-no-drag],button,input,label,a,textarea')) {
        return
      }

      if (compact) {
        setCompactMode(false)
      }
    },
    [compact, setCompactMode]
  )

  // ── resize ──────────────────────────────────────────────────────────────
  const startResize = useCallback(
    edge => event => {
      if (event.button !== 0) {
        return
      }

      event.preventDefault()
      event.stopPropagation()
      resize.current = {
        edge,
        x: event.clientX,
        y: event.clientY,
        w: effective.w,
        h: effective.h,
        right: effective.right,
        bottom: effective.bottom
      }
      event.currentTarget.setPointerCapture?.(event.pointerId)
      setLive(true)
    },
    [effective]
  )

  const onResizeMove = useCallback(
    event => {
      const started = resize.current

      if (!started) {
        return
      }

      const edge = started.edge
      const dx = event.clientX - started.x
      const dy = event.clientY - started.y
      const maxW = Math.max(LIMITS.minW, stage.w - LIMITS.edge * 2)
      const maxH = Math.max(LIMITS.minH, stage.h - LIMITS.edge * 2)

      let w = started.w
      let h = started.h
      let right = started.right
      let bottom = started.bottom

      if (edge.includes('e')) {
        w = clamp(started.w + dx, Math.min(LIMITS.minW, maxW), maxW)
        right = started.right - (w - started.w)
      }

      if (edge.includes('w')) {
        w = clamp(started.w - dx, Math.min(LIMITS.minW, maxW), maxW)
        right = started.right
      }

      if (edge.includes('s')) {
        h = clamp(started.h + dy, Math.min(LIMITS.minH, maxH), maxH)
        bottom = started.bottom - (h - started.h)
      }

      if (edge.includes('n')) {
        h = clamp(started.h - dy, Math.min(LIMITS.minH, maxH), maxH)
        bottom = started.bottom
      }

      right = clamp(right, LIMITS.margin, Math.max(LIMITS.margin, stage.w - w - LIMITS.margin))
      bottom = clamp(bottom, LIMITS.margin, Math.max(LIMITS.margin, stage.h - h - (stage.top || 0) - LIMITS.margin))

      started.next = { w, h, right, bottom }

      if (cardRef.current) {
        cardRef.current.style.width = `${Math.round(w)}px`
        cardRef.current.style.height = `${Math.round(h)}px`
        cardRef.current.style.left = `${Math.round(stage.w - right - w)}px`
        cardRef.current.style.top = `${Math.round(stage.h - bottom - h)}px`
      }
    },
    [stage.w, stage.h]
  )

  const endResize = useCallback(
    event => {
      const started = resize.current
      resize.current = null
      setLive(false)
      event.currentTarget.releasePointerCapture?.(event.pointerId)

      if (!started?.next) {
        return
      }

      setFocus(false)
      persist(started.next)
    },
    [persist]
  )

  // ── transcript autoscroll ───────────────────────────────────────────────
  const last = session.messages[session.messages.length - 1]
  const streamLength = last && last.text ? last.text.length : 0
  const messageCount = session.messages.length

  useEffect(() => {
    setAtBottom(true)
  }, [session.runtimeId])

  useEffect(() => {
    const element = scrollRef.current

    if (!element || !atBottom) {
      return
    }

    element.scrollTop = element.scrollHeight
  }, [messageCount, streamLength, atBottom, busy, session.loading])

  const onScroll = useCallback(() => {
    const element = scrollRef.current

    if (!element) {
      return
    }

    setAtBottom(element.scrollHeight - element.scrollTop - element.clientHeight < 64)
  }, [])

  // ── composer ────────────────────────────────────────────────────────────
  const grow = useCallback(() => {
    const input = inputRef.current

    if (!input) {
      return
    }

    input.style.height = 'auto'
    input.style.height = `${Math.min(104, input.scrollHeight)}px`
  }, [])

  const submit = useCallback(async () => {
    const text = value.trim()

    if (!text || session.sending) {
      return
    }

    setValue('')

    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
    }

    const ok = await session.send(text)

    if (!ok) {
      setValue(text)
    }

    window.setTimeout(() => inputRef.current?.focus(), 30)
  }, [session, value])

  const onKeyDown = useCallback(
    event => {
      if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
        event.preventDefault()
        void submit()
      }
    },
    [submit]
  )

  const useChip = useCallback(chip => {
    setValue(chip)
    window.setTimeout(() => {
      inputRef.current?.focus()
      grow()
    }, 20)
  }, [grow])

  const tint = orbColor(session.profile)
  const visible = stage.w > 0 && stage.h > 0
  const cardStyle = visible ? layoutStyle(stage, effective) : { opacity: 0 }
  const headStatus =
    tab === 'screen'
      ? screenPhaseValue === 'live'
        ? { tone: 'live', text: 'Screen' }
        : screenPhaseValue === 'waking'
          ? { tone: 'busy', text: 'Waking the desktop' }
          : screenPhaseValue === 'paused'
            ? { tone: 'idle', text: 'Preview paused' }
            : screenPhaseValue === 'unavailable'
              ? { tone: 'error', text: 'No desktop' }
              : screenPhaseValue === 'error'
                ? { tone: 'error', text: 'Screen lost' }
                : { tone: 'idle', text: 'Screen' }
      : tab === 'console'
        ? { tone: consoleFeed.lines.length ? 'busy' : 'idle', text: consoleFeed.lines.length ? 'Terminal output' : 'No output yet' }
        : tab === 'preview'
          ? { tone: 'idle', text: 'Preview' }
          : tab === 'docs'
            ? { tone: 'idle', text: 'Document' }
            : status
  const statusText = headStatus.text
  const compactText =
    tab === 'screen'
      ? screenPhaseValue === 'live'
        ? 'Screen · live'
        : screenPhaseValue === 'waking'
          ? 'Waking screen'
          : screenPhaseValue === 'paused'
            ? 'Screen paused'
            : 'Screen'
      : tab === 'console'
        ? 'Terminal output'
        : tab === 'preview'
          ? 'Preview'
          : tab === 'docs'
            ? 'Document'
            : statusText
  const since = tab === 'chat' ? headStatus.since || session.turnStartedAt : headStatus.since
  const usage = session.usage || {}
  const contextPercent = typeof usage.context_percent === 'number' ? usage.context_percent : null
  const model = modelLabel(session.model)
  const hasThread = session.messages.length > 0

  return (
    <div className="halo-layer" ref={layerRef}>
      {visible && (
        <div
          className="halo-card"
          data-anim={live || dragging ? 'false' : 'true'}
          data-busy={busy ? 'true' : 'false'}
          data-compact={compact ? 'true' : 'false'}
          data-compact-style={compact ? compactStyle : undefined}
          data-dock-side={compact && (compactStyle === 'rail' || compactStyle === 'peek') ? dockSide : undefined}
          data-dragging={dragging ? 'true' : 'false'}
          data-flash={flash ? 'true' : 'false'}
          data-tab={tab}
          data-narrow={effective.w < 540 ? 'true' : 'false'}
          ref={cardRef}
          style={{ ...cardStyle, ...(tint ? { '--halo-tint': tint } : {}) }}
        >
          <div className="halo-aura" />
          <span className="halo-dragpill" />
          {flash ? <span className="halo-pop-ring" /> : null}

          <div
            className="halo-head"
            onClick={onHeadClick}
            onDoubleClick={toggleFocus}
            onPointerDown={onHeadPointerDown}
            onPointerMove={onHeadPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            title={compact ? `${session.name} — click to expand` : 'Drag to move · double-click to focus'}
          >
            {compact && (compactStyle === 'rail' || compactStyle === 'peek') ? (
              <CompactRail
                busy={busy}
                onExpand={() => setCompactMode(false)}
                peek={compactStyle === 'peek'}
                session={session}
                side={dockSide}
              />
            ) : compact && compactStyle === 'monitor' ? (
              <CompactMonitor busy={busy} onExpand={() => setCompactMode(false)} session={session} />
            ) : (
              <>
                <button
                  className="halo-orb"
                  data-halo-no-drag=""
                  onClick={() => setCompactMode(!compact)}
                  title={compact ? 'Expand' : 'Collapse'}
                  type="button"
                >
                  <Orb name={session.name} profile={session.profile} size={compact ? 34 : 30} />
                </button>

                <div className="halo-id">
                  <span className="halo-name">{session.name}</span>
                  <span className="halo-status">
                    <i className="halo-dot" data-tone={headStatus.tone} />
                    <span className="halo-status-text">{compact ? compactText : statusText}</span>
                    {busy && since ? <LiveElapsed since={since} /> : null}
                  </span>
                </div>

                <div className="halo-actions" data-halo-no-drag="">
                  {compact ? (
                    <>
                      <Wave active={busy} className="halo-wave" />
                      {busy ? (
                        <button className="halo-act" onClick={() => void session.stop()} title="Stop" type="button">
                          <Icon name="stop" size={12} />
                        </button>
                      ) : null}
                      <button className="halo-act" onClick={() => setCompactMode(false)} title="Expand" type="button">
                        <Icon name="maximize" size={15} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="halo-act"
                        data-on={focus ? 'true' : undefined}
                        onClick={toggleFocus}
                        title={focus ? 'Exit focus size' : 'Focus size'}
                        type="button"
                      >
                        <Icon name={focus ? 'minimize' : 'maximize'} size={15} />
                      </button>
                      <button
                        className="halo-act"
                        onClick={() => setCompactMode(true)}
                        title={compactStyle === 'monitor' ? 'Collapse to mini computer' : compactStyle === 'peek' ? 'Collapse to peek' : compactStyle === 'rail' ? 'Collapse to side rail' : 'Collapse to pill'}
                        type="button"
                      >
                        <Icon name={compactStyle === 'rail' || compactStyle === 'peek' ? 'chevron-right' : 'chevron-down'} size={15} />
                      </button>
                      <button
                        aria-expanded={menu ? 'true' : 'false'}
                        aria-haspopup="menu"
                        className="halo-act"
                        data-on={menu ? 'true' : undefined}
                        onClick={() => setMenu(current => !current)}
                        title="More"
                        type="button"
                      >
                        <Icon name="dots" size={15} />
                      </button>
                      <button
                        className="halo-act"
                        onClick={() => peekToEdge(dockSide)}
                        title="Peek to edge — hover to bring it back"
                        type="button"
                      >
                        <Icon name="close" size={15} />
                      </button>
                    </>
                  )}
                </div>

                {menu && !compact ? (
                  <div className="halo-menu" ref={menuRef} role="menu">
                    <button
                      className="halo-menu-item"
                      onClick={() => {
                        setCompactMode(true)
                        setMenu(false)
                      }}
                      role="menuitem"
                      type="button"
                    >
                      <Icon name="chevron-down" size={13} />
                      <span>Collapse window</span>
                    </button>
                    <button
                      className="halo-menu-item"
                      onClick={() => {
                        session.openInWorkspace()
                        setMenu(false)
                      }}
                      role="menuitem"
                      type="button"
                    >
                      <Icon name="external" size={13} />
                      <span>Open in workspace</span>
                    </button>
                    <button
                      className="halo-menu-item"
                      onClick={() => {
                        dockRail()
                        setMenu(false)
                      }}
                      role="menuitem"
                      type="button"
                    >
                      <Icon name="chevron-right" size={13} />
                      <span>Dock to side rail</span>
                    </button>
                    <button
                      className="halo-menu-item"
                      onClick={() => {
                        peekToEdge(dockSide)
                        setMenu(false)
                      }}
                      role="menuitem"
                      type="button"
                    >
                      <Icon name="chevron-right" size={13} />
                      <span>Peek to edge</span>
                    </button>
                    <button
                      className="halo-menu-item"
                      onClick={() => {
                        onHide()
                        setMenu(false)
                      }}
                      role="menuitem"
                      type="button"
                    >
                      <Icon name="close" size={13} />
                      <span>Hide completely</span>
                    </button>
                    <span className="halo-menu-sep" />
                    <span className="halo-menu-label">When collapsed</span>
                    <div className="halo-seg" role="group" aria-label="Collapsed style">
                      <button
                        data-on={compactStyle === 'monitor' ? 'true' : 'false'}
                        onClick={() => setCompactStyle('monitor')}
                        type="button"
                      >
                        Mini
                      </button>
                      <button
                        data-on={compactStyle === 'pill' ? 'true' : 'false'}
                        onClick={() => setCompactStyle('pill')}
                        type="button"
                      >
                        Pill
                      </button>
                      <button
                        data-on={compactStyle === 'rail' ? 'true' : 'false'}
                        onClick={() => setCompactStyle('rail')}
                        type="button"
                      >
                        Rail
                      </button>
                      <button
                        data-on={compactStyle === 'peek' ? 'true' : 'false'}
                        onClick={() => setCompactStyle('peek')}
                        type="button"
                      >
                        Peek
                      </button>
                    </div>
                    <label className="halo-menu-check">
                      <input checked={auto} onChange={event => setAutoMode(event.target.checked)} type="checkbox" />
                      <span>Pop out for screen tools</span>
                    </label>
                    <label className="halo-menu-check">
                      <input checked={snap} onChange={event => setSnapMode(event.target.checked)} type="checkbox" />
                      <span>Snap to edges</span>
                    </label>
                    <span className="halo-menu-stamp">{BUILD} · {session.name}</span>
                  </div>
                ) : null}
              </>
            )}
          </div>

          {busy ? <div className="halo-sweep" /> : null}

          {!compact ? (
            <div className="halo-tabs" role="tablist">
              {TABS.map(item => (
                <button
                  aria-selected={tab === item.id}
                  className="halo-tab"
                  data-on={tab === item.id ? 'true' : 'false'}
                  key={item.id}
                  onClick={() => selectTab(item.id)}
                  role="tab"
                  type="button"
                >
                  <Icon name={item.icon} size={12} />
                  <span>{item.label}</span>
                  {item.id === 'screen' && tab !== 'screen' && screenPhaseValue === 'live' ? <i className="halo-tab-dot" data-tone="live" /> : null}
                  {item.id === 'screen' && tab !== 'screen' && screenPhaseValue === 'waking' ? <i className="halo-tab-dot" data-tone="wake" /> : null}
                  {item.id === 'console' && consoleFeed.unread > 0 && tab !== 'console' ? <i className="halo-tab-dot" data-tone="unread" /> : null}
                </button>
              ))}
              <span className="halo-tabs-spacer" />
            </div>
          ) : null}

          <div className="halo-body" data-tab={tab}>
            {tab === 'chat' ? (
              <>
            {session.loading && !hasThread ? (
              <div className="halo-skeleton" style={{ padding: '14px 16px' }}>
                <i />
                <i />
                <i />
                <i />
              </div>
            ) : !hasThread ? (
              <Empty name={session.name} onChip={useChip} profile={session.profile} />
            ) : (
              <div className="halo-scroll" onScroll={onScroll} ref={scrollRef}>
                {session.trimmed ? <div className="halo-early">Earlier messages not shown</div> : null}
                <div className="halo-thread">
                  {session.messages.map(message => (
                    <Message key={message.key} message={message} />
                  ))}
                  {busy && session.activity?.kind !== 'tool' && !(last && last.role === 'assistant' && last.streaming && last.text) ? (
                    <Thinking label="Thinking" />
                  ) : null}
                </div>
              </div>
            )}

            {session.todos.length && busy ? <PlanStrip todos={session.todos} /> : null}

            {session.error ? (
              <div className="halo-error">
                <Icon name="alert" size={12} style={{ marginTop: 1, flex: 'none' }} />
                <span>{session.error}</span>
              </div>
            ) : null}

            {session.historyError && !hasThread ? (
              <div className="halo-note">History is not available for this chat — live messages still arrive here.</div>
            ) : null}

            <div className="halo-composer">
              <div className="halo-well">
                <textarea
                  aria-label={`Message ${session.name}`}
                  className="halo-input"
                  onChange={event => {
                    setValue(event.target.value)
                    grow()
                  }}
                  onKeyDown={onKeyDown}
                  placeholder={`Message ${session.name}…`}
                  ref={inputRef}
                  rows={1}
                  spellCheck
                  value={value}
                />
                <button
                  className="halo-send"
                  disabled={!value.trim()}
                  onClick={() => void submit()}
                  title="Send"
                  type="button"
                >
                  <Icon name="arrow-up" size={14} />
                </button>
              </div>

              <div className="halo-meta">
                <span className="halo-model">
                  {model ? (
                    <>
                      <b>{model}</b>
                    </>
                  ) : (
                    <b>ready</b>
                  )}
                </span>
                <span className="halo-meter" data-hot={contextPercent !== null && contextPercent >= 80 ? 'true' : 'false'}>
                  {busy ? (
                    <button className="halo-stop" onClick={() => void session.stop()} type="button">
                      <Icon name="stop" size={8} />
                      Stop
                    </button>
                  ) : null}
                  {contextPercent !== null && contextPercent > 0 ? (
                    <span title="Context window used">{Math.round(contextPercent)}% context</span>
                  ) : null}
                </span>
              </div>
            </div>
              </>
            ) : tab === 'screen' ? (
              <ScreenPanel
                active={!pageHidden}
                auto={auto}
                connectionId={session.connectionId}
                fixture={screenFixture}
                onAuto={setAutoMode}
                onRetry={() => setRetryKey(key => key + 1)}
                profile={session.profile}
                retryKey={retryKey}
                session={session}
              />
            ) : tab === 'console' ? (
              <ConsolePanel feed={consoleFeed} session={session} />
            ) : null}
            {docsReady ? (
              <div className="halo-pane halo-docs-pane" data-active={tab === 'docs' ? 'true' : 'false'} hidden={tab !== 'docs'}>
                <DocsPanel onPreview={() => selectTab('preview')} session={session} />
              </div>
            ) : null}
            {previewReady ? (
              <div className="halo-pane halo-preview-pane" data-active={tab === 'preview' ? 'true' : 'false'} hidden={tab !== 'preview'}>
                <PreviewPanel active={tab === 'preview'} initial={preview} session={session} />
              </div>
            ) : null}
          </div>

          {!compact
            ? ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map(edge => (
                <span
                  className="halo-grip"
                  data-edge={edge}
                  key={edge}
                  onPointerDown={startResize(edge)}
                  onPointerMove={onResizeMove}
                  onPointerUp={endResize}
                  onPointerCancel={endResize}
                />
              ))
            : null}
        </div>
      )}
      {dockHint ? <span aria-hidden="true" className="halo-dock-hint" data-side={dockHint} /> : null}
    </div>
  )
}

function LiveHalo({ onHide, defaultTab, preview }) {
  const session = useBotSession()

  return <HaloView defaultTab={defaultTab} onHide={onHide} preview={preview} session={session} />
}

export default function HaloWindow(props) {
  if (props.fixture) {
    return (
      <HaloView
        defaultTab={props.defaultTab}
        onHide={props.onHide || (() => {})}
        preview={props.preview}
        session={props.fixture}
      />
    )
  }

  return <LiveHalo defaultTab={props.defaultTab} onHide={props.onHide} preview={props.preview} />
}
