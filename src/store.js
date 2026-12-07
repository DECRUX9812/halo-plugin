/** Plugin-scoped persistence for the floating card's geometry and visibility. */

let ctx = null

export function bindStore(context) {
  ctx = context
}

export const DEFAULTS = {
  w: 448,
  h: 600,
  right: 16,
  bottom: 44,
  compact: false,
  compactStyle: 'monitor',
  dockSide: 'right',
  snap: true
}

export const LIMITS = {
  minW: 360,
  minH: 360,
  margin: 8,
  edge: 16
}

const finite = (value, fallback) => (typeof value === 'number' && Number.isFinite(value) ? value : fallback)

export function loadLayout() {
  let raw = null

  try {
    raw = ctx?.storage?.get('layout', null)
  } catch {
    raw = null
  }

  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULTS }
  }

  return {
    w: finite(raw.w, DEFAULTS.w),
    h: finite(raw.h, DEFAULTS.h),
    right: finite(raw.right, DEFAULTS.right),
    bottom: finite(raw.bottom, DEFAULTS.bottom),
    compact: raw.compact === true,
    compactStyle:
      raw.compactStyle === 'pill' || raw.compactStyle === 'rail' || raw.compactStyle === 'peek'
        ? raw.compactStyle
        : 'monitor',
    dockSide: raw.dockSide === 'left' ? 'left' : 'right',
    snap: raw.snap !== false
  }
}

export function saveLayout(layout) {
  try {
    ctx?.storage?.set('layout', layout)
  } catch {
    // A full storage quota must never take the window down.
  }
}

export function loadHidden() {
  try {
    return ctx?.storage?.get('hidden', false) === true
  } catch {
    return false
  }
}

export function saveHidden(hidden) {
  try {
    ctx?.storage?.set('hidden', hidden === true)
  } catch {
    // ignore
  }
}
