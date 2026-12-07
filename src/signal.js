/**
 * The tiny cross-module signal that makes the screen genuinely *pop*: the
 * plugin-level listener (which outlives the window) stamps this atom when a
 * bot starts using its desktop, and the card — whether it was already open or
 * is mounted by `show()` a beat later — reads it and switches to Screen.
 */

import * as SDK from '@hermes/plugin-sdk'

const make = value =>
  typeof SDK.atom === 'function'
    ? SDK.atom(value)
    : {
        get: () => value,
        set: () => {},
        listen: () => () => {},
        subscribe: () => () => {}
      }

export const screenSignal = make(null)
