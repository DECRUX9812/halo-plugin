/**
 * Offline SDK stub for the preview harness. It models the host surface Halo
 * actually touches — nothing invented, nothing the real SDK does not have —
 * so the harness renders the same component the app loads.
 */

import { useSyncExternalStore } from 'react'

export const PANES_AREA = 'panes'
export const PALETTE_AREA = 'palette'
export const ROUTES_AREA = 'routes'

export function makeAtom(initial) {
  let value = initial
  const listeners = new Set()

  return {
    get: () => value,
    set: next => {
      value = next
      for (const listener of [...listeners]) listener(value)
    },
    listen: listener => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    subscribe: listener => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    }
  }
}

export const atom = makeAtom
export const computed = (deps, fn) => {
  const node = makeAtom(fn(...deps.map(dep => dep.get())))

  for (const dep of deps) {
    dep.listen(() => node.set(fn(...deps.map(d => d.get()))))
  }

  return node
}

export function useValue(node) {
  return useSyncExternalStore(node.listen, node.get, node.get)
}

export const host = {
  state: {
    activeSessionId: makeAtom('demo-runtime'),
    awaitingResponse: makeAtom(false),
    busy: makeAtom(false),
    busyBySession: makeAtom({}),
    connectionId: makeAtom('local'),
    focusedSessionId: makeAtom('demo-runtime'),
    focusedSessionOwner: makeAtom({ connectionId: 'local', profile: 'spark' }),
    focusedSessionProfile: makeAtom('spark'),
    focusedStoredSessionId: makeAtom('demo-stored'),
    focusedUsage: makeAtom({ calls: 3, input: 1200, output: 400, total: 1600, context_percent: 34, context_used: 68000 }),
    gateway: makeAtom('open'),
    model: makeAtom('claude-sonnet-4.5'),
    profile: makeAtom('spark'),
    viewport: makeAtom({ width: 1440, height: 900, narrow: false })
  },
  composer: {
    getDraft: async () => '',
    setDraft: async () => true,
    insertText: async () => true,
    submit: () => true,
    focus: () => {}
  },
  request: async () => ({}),
  requestProfile: async () => ({}),
  profiles: {
    list: async () => ({ profiles: [{ name: 'spark', bot_title: 'Spark', model: 'claude-sonnet-4.5' }] })
  },
  openSession: () => {},
  newChat: () => {},
  navigate: () => {},
  notify: () => {},
  notifyError: () => {},
  onEvent: () => () => {}
}

// The registration gate reaches the SAME singleton the bundle uses.
if (typeof globalThis !== 'undefined') {
  globalThis.__stubHost = host
}

const COLORS = ['#5b8aff', '#8b7cf6', '#e0729a', '#48b0a0', '#e0a24a', '#7aa7ff', '#b98cf0', '#5fbf8a']

export function profileColor(profile) {
  const text = String(profile || 'hermes')
  let hash = 0

  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0
  }

  return COLORS[hash % COLORS.length]
}

function hashOf(text) {
  let hash = 2166136261

  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619) >>> 0
  }

  return hash
}

export function AgentOrb({ profile, size = 30 }) {
  const color = profileColor(profile)
  const index = hashOf(String(profile || 'hermes')) % 256
  const row = Math.floor(index / 16)
  const col = index % 16
  const style = {
    width: size,
    height: size,
    ['--orb-tint']: color
  }

  return (
    <span className="agent-orb" style={style}>
      <span
        className="agent-orb-art"
        style={{
          backgroundImage: 'url(./assets/agent-avatars-sheet.avif)',
          backgroundPosition: `${(col / 15) * 100}% ${(row / 15) * 100}%`
        }}
      />
      <span className="agent-orb-tint" />
    </span>
  )
}

/* ── a small markdown renderer, enough for transcript fixtures ─────────── */

function inline(text, keyPrefix = 'i') {
  const nodes = []
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g
  let cursor = 0
  let match
  let n = 0

  while ((match = pattern.exec(text))) {
    if (match.index > cursor) {
      nodes.push(text.slice(cursor, match.index))
    }

    const token = match[0]
    const key = `${keyPrefix}-${n++}`

    if (token.startsWith('**')) {
      nodes.push(<strong key={key}>{token.slice(2, -2)}</strong>)
    } else if (token.startsWith('`')) {
      nodes.push(<code key={key}>{token.slice(1, -1)}</code>)
    } else if (token.startsWith('[')) {
      const link = /\[([^\]]+)\]\(([^)]+)\)/.exec(token)
      nodes.push(
        <a href={link?.[2] || '#'} key={key} rel="noreferrer" target="_blank">
          {link?.[1] || token}
        </a>
      )
    } else {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>)
    }

    cursor = match.index + token.length
  }

  if (cursor < text.length) {
    nodes.push(text.slice(cursor))
  }

  return nodes
}

export function MessageTextContent({ text }) {
  const blocks = []
  const lines = String(text || '').split('\n')
  let paragraph = []
  let list = null
  let code = null
  let n = 0

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push(<p key={`p-${n++}`}>{inline(paragraph.join(' '), `p${n}`)}</p>)
      paragraph = []
    }
  }

  const flushList = () => {
    if (list) {
      const Tag = list.ordered ? 'ol' : 'ul'
      blocks.push(
        <Tag key={`l-${n++}`}>
          {list.items.map((item, i) => (
            <li key={i}>{inline(item, `li${n}-${i}`)}</li>
          ))}
        </Tag>
      )
      list = null
    }
  }

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      if (code) {
        blocks.push(
          <pre key={`c-${n++}`}>
            <code>{code.lines.join('\n')}</code>
          </pre>
        )
        code = null
      } else {
        flushParagraph()
        flushList()
        code = { lines: [] }
      }

      continue
    }

    if (code) {
      code.lines.push(line)
      continue
    }

    const heading = /^(#{1,4})\s+(.*)$/.exec(line)

    if (heading) {
      flushParagraph()
      flushList()
      const Tag = `h${Math.min(4, heading[1].length)}`
      blocks.push(<Tag key={`h-${n++}`}>{inline(heading[2], `h${n}`)}</Tag>)
      continue
    }

    const bullet = /^\s*[-*]\s+(.*)$/.exec(line)
    const ordered = /^\s*\d+\.\s+(.*)$/.exec(line)

    if (bullet || ordered) {
      flushParagraph()

      if (!list || list.ordered !== Boolean(ordered)) {
        flushList()
        list = { ordered: Boolean(ordered), items: [] }
      }

      list.items.push((bullet || ordered)[1])
      continue
    }

    if (!line.trim()) {
      flushParagraph()
      flushList()
      continue
    }

    paragraph.push(line.trim())
  }

  flushParagraph()
  flushList()

  if (code) {
    blocks.push(
      <pre key={`c-${n++}`}>
        <code>{code.lines.join('\n')}</code>
      </pre>
    )
  }

  return blocks
}
