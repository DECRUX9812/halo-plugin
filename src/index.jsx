/**
 * Halo — the bot, floating.
 *
 * A `placement: 'floating'` pane is the shell's own non-tiling surface: it
 * takes width from no zone, has no tab, sits above the layout at z-45 and is
 * never touched by pane adoption. We use it as a transparent, full-viewport
 * stage (see styles.js) and draw our own card inside it, which gives Halo real
 * window behaviour the core floating role does not: drag from the header,
 * resize from any edge, compact/focus sizes, and geometry that survives a
 * relaunch — all without touching the app's layout tree.
 */

import * as SDK from '@hermes/plugin-sdk'
import { jsx } from 'react/jsx-runtime'

import HaloWindow from './HaloWindow.jsx'
import { bindAutoScreen } from './auto.js'
import { setPluginContext } from './session.js'
import { bindStore, loadHidden, saveHidden } from './store.js'
import { installStyles } from './styles.js'
import { BUILD } from './version.js'

const ID = 'halo'
const PANES_AREA = SDK.PANES_AREA || 'panes'
const PALETTE_AREA = SDK.PALETTE_AREA || 'palette'

let ctx = null
let paneDisposer = null
let visible = false

function show() {
  if (!ctx || paneDisposer) {
    return
  }

  try {
    paneDisposer = ctx.register({
      id: 'window',
      area: PANES_AREA,
      title: 'Halo',
      data: {
        placement: 'floating',
        anchor: 'top-left',
        width: '448px',
        height: '600px',
        // A collapsed core pane would unmount the card; Halo owns its own
        // compact state, so keep the body mounted across shell visibility.
        lifecycleKeepAlive: true
      },
      render: () => jsx(HaloWindow, { onHide: hide })
    })
    visible = true
    saveHidden(false)
  } catch (error) {
    console.error('[halo] could not register the floating pane', error)
  }
}

function hide() {
  try {
    paneDisposer?.()
  } catch {
    // Already gone (a host unload raced the click).
  }

  paneDisposer = null
  visible = false
  saveHidden(true)
}

function toggle() {
  if (visible) {
    hide()
  } else {
    show()
  }
}

const plugin = {
  id: ID,
  name: 'Halo',
  description: 'A floating bot station — chat, the bot’s screen, terminal output and any web surface, dragged and resized over your work.',
  defaultEnabled: true,

  register(context) {
    ctx = context
    setPluginContext(context)
    bindStore(context)
    installStyles()

    console.info(`[halo] ${BUILD} loaded`)
    try {
      document.documentElement.dataset.haloBuild = BUILD
    } catch {
      // noop
    }

    // The docked editor is still the room where work happens; Halo is the
    // window beside it. One palette row to bring it back after a Hide.
    try {
      context.register({
        id: 'toggle',
        area: PALETTE_AREA,
        data: {
          id: `${ID}.toggle`,
          label: 'Halo — floating bot station',
          keywords: ['bot', 'float', 'floating', 'window', 'chat', 'assistant', 'halo', 'screen', 'desktop', 'terminal', 'console'],
          detail: () => `${BUILD} · ${visible ? 'open' : 'hidden'}`,
          detailVariant: 'state',
          keepOpen: true,
          run: toggle
        }
      })
    } catch (error) {
      console.error('[halo] palette row failed', error)
    }

    if (!loadHidden()) {
      show()
    }

    // Bound outside the card so a screen tool can bring Halo back even when
    // the window was hidden (the pane would not be mounted to hear it).
    let stopAuto = () => {}

    try {
      stopAuto = bindAutoScreen(context, { show })
    } catch (error) {
      console.error('[halo] auto-screen binding failed', error)
    }

    // One-time receipt: the floating window is a new surface, so say it
    // exists the first time it lands rather than letting it appear silently.
    try {
      if (!context.storage.get('announced-v2', false) && typeof SDK.host.notify === 'function') {
        SDK.host.notify({
          title: 'Halo is on',
          message: 'It pops out the bot’s screen when a bot starts using its desktop. Drag the header; resize from any edge.',
          kind: 'info'
        })
        context.storage.set('announced-v2', true)
      }
    } catch {
      // A toast is not worth failing a registration over.
    }

    try {
      window.__halo = { build: BUILD, hide, show, toggle }
    } catch {
      // noop
    }

    context.onDispose?.(() => {
      stopAuto()

      try {
        paneDisposer?.()
      } catch {
        // noop
      }

      paneDisposer = null
      visible = false
    })
  }
}

export default plugin
