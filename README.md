# Halo — the bot, floating

Halo is a **floating bot window** for Hermes Desktop. Instead of the conversation living in a docked column that either steals width or disappears, the focused bot chat floats above the workspace: drag it, resize it from any edge, collapse it to a pill, or push it to focus size.

It is a plugin — no core patch, no app rebuild.

![Halo, working](tests/harness/shots/working-dark.png)

## What it does

- **Follows the focused chat.** The header shows the bot's own name (`bot_title` → `display_name` → profile), its avatar, the live model and context usage.
- **Live transcript.** History is read once per session (`session.history`), then kept current from the gateway event stream: streamed text, tool calls, tool results, status lines, plan/todo snapshots.
- **Real work, visible.** A running tool gets a spinner and the header a working line with elapsed time; the plan strip shows `3/5` and the current step; the top edge carries a slow sweep only while a turn is live.
- **Real actions.** Send (through the app's own composer first, `prompt.submit` as the fallback), Stop (`session.interrupt`), and Open in workspace (`openSession`).
- **Window behaviour.**
  - drag by the header (double-click the header for focus size)
  - resize from any of the eight edges, with a visible south-east grip
  - collapse to an 84 px pill that keeps the live wave / stop / expand controls
  - hide; bring it back from ⌘K → **Halo — floating bot window**
  - geometry persists per user (plugin-scoped storage)
- **Theme-native.** Every colour is a `--ui-*` / `--dt-*` token or a `color-mix()` of them. The bot's profile colour is the only data-driven tint (aura, orb ring, plan strip, running tool). No hardcoded palette; it follows the active skin, light or dark.
- **CPU-friendly.** No `backdrop-filter`, no per-frame React state while dragging or resizing: the card is moved by transform and resized by direct style writes, then committed once on pointer-up.

## How it works

The shell already has the one non-tiling placement role:

```js
ctx.register({
  id: 'window',
  area: 'panes',
  data: { placement: 'floating', anchor: 'top-left', lifecycleKeepAlive: true },
  render: () => jsx(HaloWindow, {})
})
```

A `floating` pane takes no width from any zone, has no tab, sits above the layout tree at `z-45`, and is never re-homed by pane adoption. Halo uses it as a **transparent full-viewport stage** (CSS pins the pane to `100vw × 100vh` under the titlebar band) and draws its own card inside — which is what makes real window behaviour possible: the core floating role only drags by its header and has a fixed registered size, while Halo owns drag, eight-way resize, compact and focus geometry.

```
src/index.jsx      registration: floating pane + palette row + one-time receipt
src/HaloWindow.jsx the card, gestures, geometry, composer and transcript UI
src/session.js     focused-chat atoms → transcript + live gateway events → RPC actions
src/styles.js      the whole visual system, token-driven
src/icons.jsx      16 px line icons, no icon-font dependency
build.mjs          esbuild → dist/plugin.js (SDK + React stay external)
```

### Data path

```
host.state.focusedSessionId / StoredId / Owner / Profile / Usage / busy / model
        │
        ├─ session.history ──────────────► seed transcript (cap 90 messages)
        ├─ ctx.onEvent(message.*, tool.*, status.update, todo.updated, session.*)
        │                                  live transcript + activity + plan
        └─ host.composer.submit(id, text)  ← the app's own submit path
           prompt.submit (fallback)        ← session-scoped HUD turn
```

The panel is a **view** of whichever chat has focus. It does not mint sessions, does not write to the docked chat's state directly, and fails closed when no composer or runtime is reachable (with a visible error, never a silent no-op).

## Install

Already deployed as a standalone desktop plugin:

```
~/.hermes-webapp/desktop-plugins/halo/plugin.js   # webapp / remote Desktop
~/.hermes/desktop-plugins/halo/plugin.js          # native Desktop root
```

The webapp loader polls the plugin root while the tab is visible. If the window does not appear, or you edited the file, run **⌘K → Reload desktop plugins** (or hard-reload the app). The first load shows a one-time toast: *Halo is on — drag the window by its header, resize from the bottom-right corner.*

The palette row **Halo — floating bot window** toggles it at any time; its detail shows the loaded build (`v1.1.0 · open`), so a stale module is visible rather than guessed.

## Develop

```bash
# build the deployable single-file plugin
node build.mjs

# registration gate: real bundle, stub host, asserts pane + palette + toast + hide/show
node tests/registration.mjs

# offline preview: real component, fake app, real gestures
node tests/harness/build.mjs
node tests/harness/serve.mjs 4177       # http://127.0.0.1:4177/index.html?chrome=1
node tests/harness/shoot.mjs            # matrix screenshots + layout metrics
node tests/harness/interact.mjs         # drag / resize / collapse / focus / send gates
node tests/harness/live.mjs             # real hook + event stream against a fake gateway
node tests/harness/film.mjs             # interaction clip
node tests/harness/preview-build.mjs    # self-contained dist/halo-preview.html
```

The harness bundles the **actual** `src/HaloWindow.jsx` with a stub `@hermes/plugin-sdk` and the app's own React; it is not a replica. Screenshots land in `tests/harness/shots/`, the clip in `tests/harness/video/`.

## Limits (honest)

- **Approvals and clarifications still belong to the docked chat.** The gateway routes those as server→client requests, not transcript events; Halo surfaces the status line but cannot answer them.
- **Attachments** are a docked-composer affordance; the floating input is text-only.
- **The docked chat stays.** Halo is additive — it does not remove core UI. Use the header's open-in-workspace action to get the full surface.
- **History for a chat whose profile is not the active gateway** needs that profile's route; the hook uses `host.requestProfile` when the owner is explicit and otherwise falls back to the active gateway.
- The window follows **focus**, not a pinned bot; switch chats and it follows.

## Proof

| | |
|---|---|
| ![working](tests/harness/shots/working-dark.png) | ![light](tests/harness/shots/idle-light.png) |
| ![empty](tests/harness/shots/empty-dark.png) | ![focus](tests/harness/shots/focus-dark.png) |

Interaction film: [`tests/harness/video/halo-demo.mp4`](tests/harness/video/halo-demo.mp4)

Built with the Hermes plugin API: `ctx.register` panes/palette, `host.state`, `host.request` / `requestProfile`, `host.composer`, `ctx.onEvent`, `ctx.storage`.
