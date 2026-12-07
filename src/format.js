/** Pure formatting helpers — no React, no host. */

const TOOL_META = {
  terminal: ['Terminal', 'terminal'],
  computer_use: ['Desktop', 'monitor'],
  screen: ['Screen', 'monitor'],
  bash: ['Terminal', 'terminal'],
  shell: ['Terminal', 'terminal'],
  read_file: ['Read', 'file'],
  write_file: ['Write', 'pencil'],
  patch: ['Edit', 'pencil'],
  apply_patch: ['Edit', 'pencil'],
  web_search: ['Search', 'search'],
  web_extract: ['Read page', 'globe'],
  browser_exec: ['Browser', 'globe'],
  browser_navigate: ['Browser', 'globe'],
  firecrawl_scrape: ['Scrape', 'globe'],
  firecrawl_search: ['Search', 'search'],
  todo_list: ['Plan', 'checklist'],
  todo: ['Plan', 'checklist'],
  clarify: ['Question', 'sparkles'],
  delegate_task: ['Delegate', 'sparkles'],
  vision_analyze: ['Look', 'image'],
  image_generate: ['Image', 'image'],
  skill_view: ['Skill', 'sparkles'],
  skill_manage: ['Skill', 'sparkles'],
  memory: ['Memory', 'pencil'],
  session_search: ['Recall', 'search']
}

export function toolMeta(name) {
  const key = String(name || '').toLowerCase()
  const hit = TOOL_META[key]

  if (hit) {
    return { icon: hit[1], label: hit[0] }
  }

  const clean = key.replace(/^mcp__?/, '').replace(/[_-]+/g, ' ').trim()

  return {
    icon: key.includes('search') ? 'search' : key.includes('file') ? 'file' : key.includes('browser') ? 'globe' : 'terminal',
    label: clean ? clean.replace(/\b\w/g, c => c.toUpperCase()).slice(0, 22) : 'Tool'
  }
}

/** One-line, human detail for a tool call. */
export function toolDetail({ args, context, name, summary, text }) {
  const value = args && typeof args === 'object' ? args : {}
  const candidates = [
    summary,
    context,
    value.command,
    value.query,
    value.pattern,
    value.path,
    value.file_path,
    value.url,
    value.prompt,
    value.question,
    value.text,
    text
  ]

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) {
      return tidy(candidate)
    }
  }

  return ''
}

export function tidy(value, max = 160) {
  const oneLine = String(value).replace(/\s+/g, ' ').trim()

  return oneLine.length > max ? `${oneLine.slice(0, max - 1)}…` : oneLine
}

/** Short clock for a busy turn (`0:42`), or a relative stamp when idle. */
export function elapsed(since, now = Date.now()) {
  const seconds = Math.max(0, Math.floor((now - since) / 1000))

  if (seconds < 60) {
    return `0:${String(seconds).padStart(2, '0')}`
  }

  const minutes = Math.floor(seconds / 60)

  if (minutes < 60) {
    return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
  }

  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

export function ago(ts, now = Date.now()) {
  if (!ts) {
    return ''
  }

  const stamp = ts > 1e12 ? ts : ts * 1000
  const seconds = Math.max(0, Math.floor((now - stamp) / 1000))

  if (seconds < 45) return 'just now'
  if (seconds < 90) return '1m ago'

  const minutes = Math.floor(seconds / 60)

  if (minutes < 60) return `${minutes}m ago`

  const hours = Math.floor(minutes / 60)

  if (hours < 24) return `${hours}h ago`

  return `${Math.floor(hours / 24)}d ago`
}

export function compactNumber(value) {
  const n = Number(value)

  if (!Number.isFinite(n) || n <= 0) {
    return ''
  }

  if (n < 1000) return String(Math.round(n))
  if (n < 1e6) return `${(n / 1000).toFixed(n < 1e4 ? 1 : 0)}k`

  return `${(n / 1e6).toFixed(1)}m`
}

/** Prefer the model's short name, never a 60-char provider slug. */
export function modelLabel(model) {
  const raw = String(model || '').trim()

  if (!raw) {
    return ''
  }

  const tail = raw.split('/').filter(Boolean).at(-1) || raw

  return tail.replace(/[:@].*$/, '').slice(0, 26)
}

export function profileLabel(profile) {
  const raw = String(profile || '').trim()

  if (!raw || raw.toLowerCase() === 'default') {
    return 'Hermes'
  }

  return raw.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

export function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 280)
}
