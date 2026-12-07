/**
 * The pop-out rule, bound at plugin level so it still fires while the window
 * is hidden or not yet mounted: when the focused bot starts using its desktop,
 * stamp the signal and ask the host to show the floating pane. The card then
 * switches itself to Screen.
 */

import * as SDK from '@hermes/plugin-sdk'

import { isScreenTool } from './surfaces.js'
import { screenSignal } from './signal.js'

const POP_COOLDOWN_MS = 15_000

let lastPop = 0

export function bindAutoScreen(ctx, { show } = {}) {
  if (!ctx?.onEvent) {
    return () => {}
  }

  const autoEnabled = () => {
    try {
      return ctx.storage?.get?.('auto-screen', true) !== false
    } catch {
      return true
    }
  }

  const pop = tool => {
    if (!autoEnabled()) {
      return
    }

    const now = Date.now()

    if (now - lastPop < POP_COOLDOWN_MS) {
      return
    }

    lastPop = now
    screenSignal.set({ at: now, tool })

    try {
      show?.()
    } catch {
      // The window is best-effort; the tab still switches when it is open.
    }
  }

  // A bot's turn touching the desktop: only the focused session, so another
  // bot's background turn does not steal the window.
  const offTool = ctx.onEvent('tool.start', event => {
    if (!event?.session_id || !isScreenTool(event.payload?.name)) {
      return
    }

    const focused = SDK.host.state?.focusedSessionId?.get?.()

    if (focused && event.session_id !== focused) {
      return
    }

    pop(String(event.payload?.name || 'computer_use'))
  })

  // A desktop starting anywhere in the active profile — including a board
  // dispatching work without a focused chat — is exactly the pop-out moment.
  const offStatus = ctx.onEvent('display.status', event => {
    const payload = event?.payload || {}

    if (payload.running !== true) {
      return
    }

    const active = SDK.host.state?.profile?.get?.()

    if (payload.profile && active && payload.profile !== active) {
      return
    }

    pop('display')
  })

  return () => {
    for (const dispose of [offTool, offStatus]) {
      try {
        dispose?.()
      } catch {
        // ignore
      }
    }
  }
}
