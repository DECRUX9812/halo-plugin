import * as SDK from '@hermes/plugin-sdk'
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { elapsed, modelLabel, toolDetail, toolMeta } from './format.js'
import { Icon, Wave } from './icons.jsx'
import { useBotSession, statusLine } from './session.js'
import { LIMITS, loadLayout, saveLayout } from './store.js'

const clamp = (value, lo, hi) => Math.min(Math.max(value, lo), hi)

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

function useTicker(active) {
  const [, setTick] = useState(0)

  useEffect(() => {
    if (!active) {
      return undefined
    }

    const timer = window.setInterval(() => setTick(t => (t + 1) % 100000), 1000)

    return () => window.clearInterval(timer)
  }, [active])
}

export function HaloView({ session, onHide }) {
  const layerRef = useRef(null)
  const cardRef = useRef(null)
  const scrollRef = useRef(null)
  const inputRef = useRef(null)

  const [stage, setStage] = useState({ w: 0, h: 0, top: 0 })
  const [geo, setGeo] = useState(() => loadLayout())
  const [compact, setCompact] = useState(() => loadLayout().compact === true)
  const [focus, setFocus] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [live, setLive] = useState(false)
  const [value, setValue] = useState('')
  const [atBottom, setAtBottom] = useState(true)

  const drag = useRef(null)
  const resize = useRef(null)
  const suppressClick = useRef(false)
  const geoRef = useRef(geo)
  geoRef.current = geo

  const status = statusLine(session)
  const busy = Boolean(session.busy)
  useTicker(busy)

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

  const focusSize = {
    w: Math.min(676, Math.max(LIMITS.minW, stage.w - LIMITS.edge * 2)),
    h: Math.min(848, Math.max(LIMITS.minH, stage.h - (stage.top || 0) - LIMITS.edge * 2)),
    right: LIMITS.edge,
    bottom: LIMITS.edge
  }

  const compactGeo = (() => {
    const topGuard = stage.top || 0
    const w = clamp(Math.max(340, geo.w), Math.min(LIMITS.minW, stage.w - LIMITS.edge * 2), Math.max(280, stage.w - LIMITS.edge * 2))
    const h = 84
    const right = clamp(geo.right, LIMITS.margin, Math.max(LIMITS.margin, stage.w - w - LIMITS.margin))
    const bottom = clamp(geo.bottom, LIMITS.margin, Math.max(LIMITS.margin, stage.h - h - topGuard - LIMITS.margin))

    return { w, h, right, bottom }
  })()

  const effective = compact ? compactGeo : clampGeo(focus ? focusSize : geo, stage)

  const persist = useCallback(next => {
    setGeo(next)
    saveLayout({ ...next, compact })
  }, [compact])

  const setCompactMode = useCallback(
    next => {
      setCompact(next)
      saveLayout({ ...geoRef.current, compact: next })

      if (!next) {
        window.setTimeout(() => inputRef.current?.focus(), 220)
      }
    },
    []
  )

  // ── drag ────────────────────────────────────────────────────────────────
  const onHeadPointerDown = useCallback(
    event => {
      if (event.button !== 0 || event.target.closest('[data-halo-no-drag],button,input,textarea,a')) {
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
        persist({ ...geoRef.current, right: started.right - started.dx, bottom: started.bottom - started.dy })
      }
    },
    [persist]
  )

  const toggleFocus = useCallback(() => {
    if (compact) {
      setCompactMode(false)
    }

    setFocus(current => !current)
    setLive(true)
    window.setTimeout(() => setLive(false), 230)
  }, [compact, setCompactMode])

  const onHeadClick = useCallback(
    event => {
      if (suppressClick.current || event.target.closest('[data-halo-no-drag],button')) {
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
  const statusText = status.text
  const since = status.since || session.turnStartedAt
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
          data-dragging={dragging ? 'true' : 'false'}
          ref={cardRef}
          style={{ ...cardStyle, ...(tint ? { '--halo-tint': tint } : {}) }}
        >
          <div className="halo-aura" />
          <span className="halo-dragpill" />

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
                <i className="halo-dot" data-tone={status.tone} />
                <span className="halo-status-text">{statusText}</span>
                {busy && since ? <span className="halo-elapsed">· {elapsed(since)}</span> : null}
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
                  <button className="halo-act" onClick={session.openInWorkspace} title="Open in the workspace" type="button">
                    <Icon name="external" size={15} />
                  </button>
                  <button className="halo-act" onClick={() => setCompactMode(true)} title="Collapse" type="button">
                    <Icon name="chevron-down" size={15} />
                  </button>
                  <span className="halo-act-sep" />
                  <button className="halo-act" data-danger="true" onClick={onHide} title="Hide the window" type="button">
                    <Icon name="close" size={15} />
                  </button>
                </>
              )}
            </div>
          </div>

          {busy ? <div className="halo-sweep" /> : null}

          <div className="halo-body">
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
    </div>
  )
}

function LiveHalo({ onHide }) {
  const session = useBotSession()

  return <HaloView onHide={onHide} session={session} />
}

export default function HaloWindow(props) {
  if (props.fixture) {
    return <HaloView onHide={props.onHide || (() => {})} session={props.fixture} />
  }

  return <LiveHalo onHide={props.onHide} />
}
