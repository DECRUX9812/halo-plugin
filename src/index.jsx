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
import { setPluginContext } from './session.js'
import { bindStore, loadHidden, saveHidden } from './store.js'
import { installStyles } from './styles.js'

const ID = 'halo'
const BUILD = 'v1.1.0'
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
  description: 'A floating bot window — drag it, resize it, and keep the conversation with you while you work.',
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
          label: 'Halo — floating bot window',
          keywords: ['bot', 'float', 'floating', 'window', 'chat', 'assistant', 'halo'],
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

    // One-time receipt: the floating window is a new surface, so say it
    // exists the first time it lands rather than letting it appear silently.
    try {
      if (!context.storage.get('announced-v1', false) && typeof SDK.host.notify === 'function') {
        SDK.host.notify({
          title: 'Halo is on',
          message: 'Drag the window by its header. Resize from the bottom-right corner.',
          kind: 'info'
        })
        context.storage.set('announced-v1', true)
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
