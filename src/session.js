/**
 * The live half of Halo: which bot chat the window follows, its transcript
 * (hydrated once, then kept current from the gateway event stream), and the
 * three actions that make it a real surface rather than a readout — send,
 * stop, and show-in-workspace.
 *
 * Everything here is host API, no app internals: `host.state.*` atoms for
 * focus, `host.request` / `host.requestProfile` for gateway RPC, and
 * `ctx.onEvent` for the same notify stream core chat consumes.
 */

import * as SDK from '@hermes/plugin-sdk'
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'

import { profileLabel, normalizeText, toolMeta } from './format.js'

const host = SDK.host
const useValue = SDK.useValue

let pluginCtx = null

/** A missing atom on an older shell must not take the whole window down. */
const fallbackAtom = value =>
  typeof SDK.atom === 'function'
    ? SDK.atom(value)
    : { get: () => value, listen: () => () => {}, subscribe: () => () => {} }

const NULL_ATOM = fallbackAtom(null)
const LOCAL_ATOM = fallbackAtom('local')
const FALSE_ATOM = fallbackAtom(false)
const EMPTY_ATOM = fallbackAtom('')

export function setPluginContext(ctx) {
  pluginCtx = ctx
}

let seq = 0

const nextKey = prefix => `${prefix}${++seq}`

const EMPTY = {
  messages: [],
  activity: null,
  statusText: '',
  todos: [],
  usage: null,
  info: {},
  loading: false,
  historyError: '',
  sending: false,
  error: '',
  turnStartedAt: null,
  runtimeId: null,
  sentInDraft: false
}

function stamp(message) {
  return message
}

function appendText(messages, text) {
  const last = messages[messages.length - 1]

  if (last && last.role === 'assistant' && last.streaming) {
    return [...messages.slice(0, -1), { ...last, text: last.text + text }]
  }

  return [...messages, { key: nextKey('m'), role: 'assistant', text, streaming: true, startedAt: Date.now() }]
}

function sealStreaming(messages) {
  let changed = false
  const next = messages.map(message => {
    if (message.streaming) {
      changed = true

      return { ...message, streaming: false }
    }

    return message
  })

  return changed ? next : messages
}

function normalizeHistory(list) {
  const out = []

  for (const raw of Array.isArray(list) ? list : []) {
    if (!raw || typeof raw !== 'object') {
      continue
    }

    const role = raw.role

    if (role !== 'user' && role !== 'assistant' && role !== 'tool') {
      continue
    }

    if (raw.display_kind === 'hidden') {
      continue
    }

    if (role === 'tool') {
      out.push({
        key: nextKey('h'),
        role: 'tool',
        name: raw.name || 'tool',
        context: raw.context || '',
        args: raw.args || null,
        summary: raw.context || '',
        status: 'done',
        toolId: raw.tool_call_id || nextKey('t')
      })
      continue
    }

    const text = typeof raw.text === 'string' ? raw.text : ''
    const hasDetail = raw.reasoning || raw.thinking || raw.reasoning_content

    if (!text.trim() && !hasDetail) {
      continue
    }

    out.push({
      key: nextKey('h'),
      role,
      text: text.trim() ? text : String(hasDetail || ''),
      ts: raw.timestamp,
      displayKind: raw.display_kind || '',
      seeded: true
    })
  }

  // The floating window is an at-a-glance surface: keep the recent turn count
  // bounded, but never split a tool row away from the answer it produced.
  if (out.length > 90) {
    return { messages: out.slice(out.length - 90), trimmed: true }
  }

  return { messages: out, trimmed: false }
}

function hydrate(state, incoming, at) {
  const server = incoming.messages
  const serverUserTexts = new Set(
    server
      .filter(message => message.role === 'user')
      .slice(-6)
      .map(message => normalizeText(message.text))
  )

  // Optimistic rows the stream has already turned into a durable message stay
  // dropped; rows still absent from the server (a just-sent turn) survive.
  const keptLocal = state.messages.filter(message => {
    if (message.local && message.role === 'user') {
      return !serverUserTexts.has(normalizeText(message.text))
    }

    // Never drop a live turn: a refresh landing between `message.start` and
    // the first persisted row must not blink the answer (or its spinner) out.
    if (message.streaming || message.status === 'running') {
      return true
    }

    return message.startedAt && message.startedAt > at
  })

  const localTexts = new Set(keptLocal.filter(message => message.role === 'user').map(message => normalizeText(message.text)))
  const merged = server.filter(message => !(message.role === 'user' && localTexts.has(normalizeText(message.text))))

  return {
    ...state,
    messages: [...merged, ...keptLocal],
    loading: false,
    historyError: '',
    trimmed: incoming.trimmed
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'runtime': {
      if (state.runtimeId === action.runtimeId) {
        return state
      }

      const keepDraft = state.runtimeId === null && state.sentInDraft

      return {
        ...state,
        runtimeId: action.runtimeId,
        messages: keepDraft ? state.messages : [],
        loading: Boolean(action.runtimeId),
        historyError: '',
        error: '',
        activity: keepDraft ? state.activity : null,
        statusText: keepDraft ? state.statusText : '',
        sending: keepDraft ? state.sending : false,
        trimmed: false
      }
    }

    case 'clear':
      return { ...EMPTY, runtimeId: null }

    case 'hydrate':
      return hydrate(state, action.incoming, action.at)

    case 'hydrateError':
      return { ...state, loading: false, historyError: action.error }

    case 'user':
      return {
        ...state,
        error: '',
        sending: true,
        sentInDraft: state.runtimeId === null ? true : state.sentInDraft,
        turnStartedAt: action.at,
        messages: [
          ...state.messages,
          { key: nextKey('u'), role: 'user', text: action.text, local: true, startedAt: action.at }
        ]
      }

    case 'sendError':
      return {
        ...state,
        sending: false,
        error: action.error,
        messages: state.messages.map(message =>
          message.key === action.key ? { ...message, failed: true } : message
        )
      }

    case 'sendOk':
      return { ...state, sending: false }

    case 'start':
      return {
        ...state,
        sending: false,
        error: '',
        activity: { kind: 'thinking', text: 'Thinking', since: Date.now() },
        turnStartedAt: state.turnStartedAt || Date.now(),
        messages: sealStreaming(state.messages)
      }

    case 'delta': {
      const text = action.text

      if (!text) {
        return state
      }

      return {
        ...state,
        activity: { kind: 'writing', text: 'Writing', since: state.activity?.since || Date.now() },
        messages: appendText(state.messages, text)
      }
    }

    case 'interim': {
      const text = action.text

      if (!text) {
        return state
      }

      const last = state.messages[state.messages.length - 1]

      // `already_streamed` means the same characters went out as deltas; seal
      // that segment instead of painting it twice.
      if (action.alreadyStreamed && last && last.role === 'assistant' && last.text.trim() === text.trim()) {
        return { ...state, messages: sealStreaming(state.messages) }
      }

      return {
        ...state,
        messages: [
          ...sealStreaming(state.messages),
          { key: nextKey('m'), role: 'assistant', text, interim: true, startedAt: Date.now() }
        ]
      }
    }

    case 'complete': {
      const text = typeof action.text === 'string' ? action.text : ''
      const status = action.status || 'complete'
      const lastLive = state.messages[state.messages.length - 1]
      const wasStreaming = Boolean(lastLive && lastLive.role === 'assistant' && lastLive.streaming)
      const sealed = sealStreaming(state.messages)
      let messages = sealed

      if (status !== 'error') {
        if (wasStreaming && text) {
          // The streamed segment IS this answer; the server's final text is
          // the authoritative version (a silence marker trimmed, etc.).
          messages = [...sealed.slice(0, -1), { ...sealed[sealed.length - 1], text, streaming: false }]
        } else if (!wasStreaming && text.trim()) {
          const needle = text.trim()
          const recent = sealed.slice(-6)
          const duplicate = recent.some(
            message => message.role === 'assistant' && !message.interim && message.text.trim() === needle
          )

          // An interim commentary segment was the last row; the final answer
          // is its own block — unless the same answer was already streamed
          // before the commentary, in which case appending would double it.
          if (!duplicate && needle !== (lastLive?.text || '').trim()) {
            messages = [...sealed, { key: nextKey('m'), role: 'assistant', text, startedAt: Date.now() }]
          }
        }
      }

      return {
        ...state,
        messages,
        activity: null,
        statusText: '',
        sending: false,
        turnStartedAt: null,
        error: status === 'error' ? action.error || 'The turn ended with an error.' : state.error
      }
    }

    case 'toolStart': {
      const meta = toolMeta(action.name)

      return {
        ...state,
        activity: { kind: 'tool', text: meta.label, tool: action.name, since: Date.now() },
        messages: [
          ...state.messages,
          {
            key: nextKey('t'),
            role: 'tool',
            name: action.name,
            toolId: action.toolId || nextKey('id'),
            args: action.args,
            context: '',
            status: 'running',
            startedAt: Date.now()
          }
        ]
      }
    }

    case 'toolDone': {
      let index = -1

      if (action.toolId) {
        index = state.messages.findIndex(message => message.role === 'tool' && message.toolId === action.toolId)
      }

      if (index < 0) {
        for (let i = state.messages.length - 1; i >= 0; i -= 1) {
          const message = state.messages[i]

          if (message.role === 'tool' && message.status === 'running' && message.name === action.name) {
            index = i
            break
          }
        }
      }

      const messages =
        index >= 0
          ? state.messages.map((message, i) =>
              i === index
                ? {
                    ...message,
                    status: action.failed ? 'failed' : 'done',
                    summary: action.summary || message.summary || '',
                    duration: action.duration
                  }
                : message
            )
          : state.messages

      return {
        ...state,
        messages,
        activity: { kind: 'thinking', text: 'Thinking', since: state.activity?.since || Date.now() }
      }
    }

    case 'status':
      return {
        ...state,
        statusText: action.text || '',
        activity: action.text && state.turnStartedAt ? { kind: 'status', text: action.text, since: Date.now() } : state.activity
      }

    case 'todos':
      return { ...state, todos: action.todos || [] }

    case 'usage':
      return { ...state, usage: action.usage || null }

    case 'info':
      return { ...state, info: { ...state.info, ...(action.info || {}) } }

    case 'stopRequested':
      return { ...state, activity: { kind: 'stopping', text: 'Stopping', since: Date.now() } }

    default:
      return state
  }
}

function errorText(error) {
  const raw = error && typeof error === 'object' && 'message' in error ? error.message : String(error || '')

  return raw.replace(/^Error:\s*/, '').slice(0, 220)
}

/** Connection-qualified RPC: the active gateway for this profile is the fast
 *  path; a focused chat owned by another profile goes through its own route. */
function makeRpc(profile, connectionId) {
  return (method, params = {}) => {
    const active = String(host.state.profile?.get?.() || '').trim()

    if (!profile || !active || profile === active) {
      return host.request(method, params)
    }

    if (typeof host.requestProfile !== 'function') {
      return host.request(method, params)
    }

    if (connectionId && connectionId !== 'local') {
      return host.requestProfile(
        {
          connectionId,
          mode: 'remote',
          profile,
          targetProfile: profile
        },
        method,
        params
      )
    }

    return host.requestProfile(profile, method, params)
  }
}

export function useBotSession() {
  const runtimeId = useValue(host.state.focusedSessionId || NULL_ATOM)
  const storedId = useValue(host.state.focusedStoredSessionId || NULL_ATOM)
  const owner = useValue(host.state.focusedSessionOwner || NULL_ATOM)
  const focusedProfile = useValue(host.state.focusedSessionProfile || EMPTY_ATOM)
  const activeProfile = useValue(host.state.profile || EMPTY_ATOM)
  const activeConnection = useValue(host.state.connectionId || LOCAL_ATOM)
  const busy = useValue(host.state.busy || FALSE_ATOM)
  const focusedUsage = useValue(host.state.focusedUsage || NULL_ATOM)
  const activeModel = useValue(host.state.model || EMPTY_ATOM)

  const profile = String(owner?.profile || focusedProfile || activeProfile || 'default').trim() || 'default'
  const connectionId = String(owner?.connectionId || activeConnection || 'local').trim()

  const [meta, setMeta] = useState({ model: '', title: '' })

  const [state, dispatch] = useReducer(reducer, EMPTY)
  const stateRef = useRef(state)
  stateRef.current = state

  const runtimeRef = useRef(runtimeId)
  runtimeRef.current = runtimeId
  const draftRef = useRef(null)

  const rpc = useMemo(() => makeRpc(profile, connectionId), [profile, connectionId])

  // The profile's own presentation name: Bot Mode's `bot_title` first, then a
  // display-name override, then the title-cased profile key. Never a hostname.
  useEffect(() => {
    let dead = false

    if (!host.profiles || typeof host.profiles.list !== 'function') {
      return undefined
    }

    host.profiles
      .list()
      .then(response => {
        if (dead) {
          return
        }

        const row = (response?.profiles || []).find(item => item.name === profile)

        if (row) {
          setMeta({
            model: String(row.model || ''),
            title: String(row.bot_title || row.display_name || '')
          })
        }
      })
      .catch(() => {
        // A presentation read: the profile key is a fine fallback.
      })

    return () => {
      dead = true
    }
  }, [profile])

  const name = meta.title || profileLabel(profile)

  // Follow the focused chat.
  useEffect(() => {
    dispatch({ type: 'runtime', runtimeId: runtimeId || null })
  }, [runtimeId])

  // Hydrate the transcript once per runtime session. `session.history` is the
  // read-only live-session projection — no resume, no focus change, no tile.
  useEffect(() => {
    if (!runtimeId) {
      return undefined
    }

    let dead = false
    const at = Date.now()

    rpc('session.history', { session_id: runtimeId })
      .then(payload => {
        if (dead) {
          return
        }

        const incoming = normalizeHistory(payload?.messages)

        // Keep the tail the stream already produced while the read was in
        // flight; a whole-page replacement would blink the answer.
        dispatch({
          type: 'hydrate',
          incoming,
          at
        })
      })
      .catch(error => {
        if (!dead) {
          dispatch({ type: 'hydrateError', error: errorText(error) })
        }
      })

    return () => {
      dead = true
    }
  }, [runtimeId, rpc])

  // A turn can be started from the docked composer, which never emits a user
  // message event. Re-read the durable transcript when a turn starts so the
  // floating view shows the same words the main chat does.
  const refreshHistory = useCallback(
    (sid, at) => {
      window.setTimeout(() => {
        rpc('session.history', { session_id: sid })
          .then(payload => {
            dispatch({ type: 'hydrate', incoming: normalizeHistory(payload?.messages), at })
          })
          .catch(() => {
            // The live stream is still the source of truth.
          })
      }, 140)
    },
    [rpc]
  )

  // Live stream. One subscription per frame type so a status tick never has to
  // walk the whole union, and every handler is filtered to THIS session.
  useEffect(() => {
    if (!pluginCtx || typeof pluginCtx.onEvent !== 'function') {
      return undefined
    }

    const accepts = sid => {
      const current = runtimeRef.current

      if (current) {
        return sid === current
      }

      // A message sent from a fresh draft has no runtime id until the first
      // event lands; adopt that id once, inside a short window.
      if (draftRef.current && sid && Date.now() - draftRef.current < 45_000) {
        draftRef.current = null

        return true
      }

      return false
    }

    const disposers = [
      pluginCtx.onEvent('message.start', event => {
        if (accepts(event.session_id)) {
          dispatch({ type: 'start' })
          refreshHistory(event.session_id, Date.now())
        }
      }),
      pluginCtx.onEvent('message.delta', event => {
        if (accepts(event.session_id)) {
          dispatch({ type: 'delta', text: event.payload?.text || '' })
        }
      }),
      pluginCtx.onEvent('message.interim', event => {
        if (accepts(event.session_id)) {
          dispatch({
            type: 'interim',
            text: event.payload?.text || '',
            alreadyStreamed: event.payload?.already_streamed === true
          })
        }
      }),
      pluginCtx.onEvent('message.complete', event => {
        if (accepts(event.session_id)) {
          dispatch({
            type: 'complete',
            text: event.payload?.text || '',
            status: event.payload?.status || 'complete',
            error: event.payload?.error || ''
          })
        }
      }),
      pluginCtx.onEvent('tool.start', event => {
        if (accepts(event.session_id)) {
          dispatch({
            type: 'toolStart',
            name: event.payload?.name || 'tool',
            args: event.payload?.args || null,
            toolId: event.payload?.tool_id
          })
        }
      }),
      pluginCtx.onEvent('tool.complete', event => {
        if (accepts(event.session_id)) {
          const payload = event.payload || {}
          const failed = payload.status ? payload.status !== 'complete' : false

          dispatch({
            type: 'toolDone',
            name: payload.name || 'tool',
            toolId: payload.tool_id,
            summary: payload.summary || '',
            duration: payload.duration_s,
            failed
          })
        }
      }),
      pluginCtx.onEvent('status.update', event => {
        if (accepts(event.session_id)) {
          dispatch({ type: 'status', text: event.payload?.text || event.payload?.kind || '' })
        }
      }),
      pluginCtx.onEvent('todo.updated', event => {
        if (accepts(event.session_id) && Array.isArray(event.payload?.todos)) {
          dispatch({ type: 'todos', todos: event.payload.todos })
        }
      }),
      pluginCtx.onEvent('session.usage', event => {
        if (accepts(event.session_id)) {
          dispatch({ type: 'usage', usage: event.payload || null })
        }
      }),
      pluginCtx.onEvent('session.info', event => {
        if (accepts(event.session_id)) {
          dispatch({ type: 'info', info: event.payload || {} })
        }
      })
    ]

    return () => {
      for (const dispose of disposers) {
        try {
          dispose?.()
        } catch {
          // isolated
        }
      }
    }
  }, [refreshHistory])

  const send = useCallback(
    async text => {
      const clean = String(text || '').trim()

      if (!clean) {
        return false
      }

      const at = Date.now()
      const sentInDraft = !runtimeRef.current

      if (sentInDraft) {
        draftRef.current = at
      }

      dispatch({ type: 'user', text: clean, at })

      let ok = false

      // The app's own submit path first: it owns model routing, attachments,
      // skill expansion and the draft→session transition.
      try {
        ok = host.composer.submit(storedId || null, clean) === true
      } catch {
        ok = false
      }

      if (!ok && runtimeRef.current) {
        try {
          await rpc('prompt.submit', { session_id: runtimeRef.current, text: clean, surface: 'hud' })
          ok = true
        } catch (error) {
          dispatch({
            type: 'sendError',
            key: stateRef.current.messages[stateRef.current.messages.length - 1]?.key,
            error: `Could not send: ${errorText(error)}`
          })

          return false
        }
      }

      if (!ok) {
        dispatch({
          type: 'sendError',
          key: stateRef.current.messages[stateRef.current.messages.length - 1]?.key,
          error: 'This chat is not open in the workspace yet. Open it there once, then try again.'
        })

        return false
      }

      dispatch({ type: 'sendOk' })

      return true
    },
    [rpc, storedId]
  )

  const stop = useCallback(async () => {
    if (!runtimeRef.current) {
      return
    }

    dispatch({ type: 'stopRequested' })

    try {
      await rpc('session.interrupt', { session_id: runtimeRef.current })
    } catch (error) {
      dispatch({ type: 'sendError', error: `Could not stop: ${errorText(error)}` })
    }
  }, [rpc])

  const clear = useCallback(() => {
    draftRef.current = null
    dispatch({ type: 'clear' })
  }, [])

  const openInWorkspace = useCallback(() => {
    try {
      if (storedId) {
        host.openSession(storedId, {
          expectHistory: true,
          forceResume: true,
          profile: profile || null,
          tabTitle: name
        })
      } else {
        host.newChat(profile || null)
      }
    } catch (error) {
      dispatch({ type: 'sendError', error: `Could not open the chat: ${errorText(error)}` })
    }
  }, [storedId, profile, connectionId, name])

  const usage = focusedUsage || state.usage
  const model = state.info?.model || activeModel || meta.model || ''

  return {
    profile,
    name,
    connectionId,
    storedId,
    runtimeId,
    busy: Boolean(busy) || Boolean(state.activity) || state.messages.some(message => message.streaming),
    model,
    usage,
    messages: state.messages,
    activity: state.activity,
    statusText: state.statusText,
    todos: state.todos,
    loading: state.loading,
    historyError: state.historyError,
    error: state.error,
    sending: state.sending,
    turnStartedAt: state.turnStartedAt,
    trimmed: state.trimmed,
    send,
    stop,
    clear,
    openInWorkspace
  }
}

/** Header status: the live action, never a bare spinner. */
export function statusLine(session, now = Date.now()) {
  if (session.error) {
    return { tone: 'error', text: 'Needs attention' }
  }

  if (session.activity) {
    return {
      tone: 'busy',
      text: session.activity.text || 'Working',
      since: session.activity.since
    }
  }

  if (session.statusText) {
    return { tone: 'busy', text: session.statusText }
  }

  if (session.busy) {
    return { tone: 'busy', text: 'Working', since: session.turnStartedAt }
  }

  const last = [...session.messages].reverse().find(message => message.role === 'assistant' && message.text)

  if (last) {
    return { tone: 'idle', text: last.ts ? `Ready · ${new Date(last.ts * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : 'Ready' }
  }

  return { tone: 'idle', text: 'Ready' }
}

export { EMPTY as EMPTY_SESSION }
