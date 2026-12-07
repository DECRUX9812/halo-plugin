# Halo — the bot's screen, floating

Halo is a **floating bot station** for Hermes Desktop. The bot's conversation, its desktop, its terminal output and any web surface live in one window above the workspace — no docked column stealing width, no tab switch to see what the bot is doing.

It is a plugin — no core patch, no app rebuild.

![Halo, watching a bot's screen](tests/harness/shots/screen-dark.png)

## The moment it exists for

A bot starts using a computer. A board dispatches a task. **The screen pops out by itself** — Halo switches to its Screen tab, grows into a landscape card and starts grabbing frames of the bot's desktop. Collapse it to a pill and the work keeps going; expand it, or hit focus, and the desktop fills the card.

The pop-out is bound at **plugin level**, not inside the card, so it still fires when the window was hidden. Two triggers:

- the focused chat starts a screen tool (`computer_use`, `screen`, `desktop`, `display…`);
- any bot desktop in the **active profile** starts running (a board-dispatched agent with no focused chat is covered).

A 15 s cooldown and the *Pop out when a bot uses its screen* switch keep it from hijacking.

## What it does

- **Screen — live, read-only.** `display.status` → `display.start` when needed → one `display.thumbnail` JPEG grab at a time (960 × 600, ~1 fps). It never touches the lease, so watching can't steal control. Fit or 100 % with scroll-to-pan; double-click toggles zoom.
- **Console — the agent's terminal, streaming.** The same `agent.terminal.output` event the core terminal consumes, rendered read-only with process grouping, pass/fail colouring, copy and clear. The tab carries an unread dot when output arrives while you're elsewhere.
- **Preview — any web surface.** Paste a URL (localhost, a dashboard, a doc, an artifact) and it opens inside the card: `<webview>` on native Desktop, a sandboxed `<iframe>` on the webapp, with an open-externally fallback for sites that refuse framing.
- **Chat — the focused conversation.** History is read once (`session.history`), then kept live from the gateway stream: streamed text, tool calls, plan, usage. Send, Stop, open-in-workspace.
- **Window behaviour.** Drag by the header, resize from all eight edges, collapse to a 380 × 66 pill (`Spark · Screen live`), hide from the header, bring it back from ⌘K. Focus is surface-aware: tall for chat, landscape for the screen and preview. Geometry persists.
- **Smooth on CPU.** No `backdrop-filter`; drag and resize write transforms/dimensions directly and commit once on pointer-up. The screen stream is preloaded frame-by-frame so the last frame never blanks.
- **Theme-native.** Every colour is a `--ui-*` / `--dt-*` token or a `color-mix()` of them, tinted only by the bot's profile colour. Light and dark both work.

## How it works

A `placement: 'floating'` pane takes no width from any zone, sits above the layout at `z-45` and is never re-homed by pane adoption. Halo uses that pane as a **transparent full-viewport stage** and draws its own card inside, which is what makes real window behaviour possible (the core floating role only drags by its own header and cannot resize).

```js
ctx.register({
  id: 'window',
  area: 'panes',
  data: { placement: 'floating', anchor: 'top-left', lifecycleKeepAlive: true },
  render: () => jsx(HaloWindow, {})
})

// the pop-out rule lives outside the card:
bindAutoScreen(ctx, { show })
```

```
src/index.jsx      registration: floating pane + palette row + receipt + auto-pop binding
src/auto.js        screen-tool / display-status → signal + show (survives a hidden window)
src/signal.js      the cross-module "pop now" atom
src/HaloWindow.jsx the card, tabs, gestures, geometry, chat, screen, console, preview
src/surfaces.js    display.status/start/thumbnail + agent.terminal.output hooks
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
        ├─ ctx.onEvent(tool.start, display.status) ──► pop-out signal
        ├─ display.status / start / thumbnail ────────► Screen tab (active only)
        ├─ agent.terminal.output ─────────────────────► Console tab
        ├─ host.composer.submit(id, text)  ← the app's own submit path
           prompt.submit (fallback)        ← session-scoped HUD turn
        └─ ctx.storage                     ← geometry, tab target, auto-pop switch
```

## Install

Already deployed as a standalone desktop plugin:

```
~/.hermes-webapp/desktop-plugins/halo/plugin.js   # webapp / remote Desktop
~/.hermes/desktop-plugins/halo/plugin.js          # native Desktop root
```

The webapp loader polls the plugin root while the tab is visible. If the window does not appear, or you edited the file, run **⌘K → Reload desktop plugins** (or hard-reload the app). The first load shows a one-time toast: *Halo is on — it pops out the bot's screen when a bot starts using its desktop.*

The palette row **Halo — floating bot station** toggles it at any time; its detail shows the loaded build (`v2.0.0 · open`), so a stale module is visible rather than guessed.

## Develop

The deployed artefact is a single file; the harness is optional. From a fresh checkout:

```bash
npm install
npx playwright install chromium
node build.mjs
```

The scripts reuse a local Hermes Desktop install for esbuild/React/fonts/avatars when one is present. Override any of it with `ESBUILD_PATH`, `HERMES_DESKTOP_NODE_MODULES`, `PLAYWRIGHT_CORE`, `CHROME_PATH`, `HERMES_FONTS_DIR` or `HERMES_AVATARS_SHEET`.

```bash
node build.mjs                          # dist/plugin.js

# gates
node tests/registration.mjs             # registration + the auto-pop rule (hidden window, non-screen tool, other session)
node tests/harness/live.mjs             # real hooks against a fake gateway (chat)
node tests/harness/interact.mjs         # drag / resize / pill / focus / send
node tests/harness/surfaces.mjs         # screen pop, console, preview, focus, pill (real UI)
node tests/harness/shoot.mjs            # stills + numeric layout metrics for every surface

# preview + film
node tests/harness/build.mjs
node tests/harness/serve.mjs 4177       # http://127.0.0.1:4177/index.html?chrome=1
XDG_CACHE_HOME=~/.cache node tests/harness/film.mjs   # the screen-pop film
node tests/harness/preview-build.mjs    # self-contained dist/halo-preview.html
```

The harness bundles the **actual** `src/HaloWindow.jsx` with a stub `@hermes/plugin-sdk` and the app's own React; it is not a replica. The screen frames in `tests/harness/screen/` are real captures of this machine's bot desktop (board + terminal), not stock art.

## Limits (honest)

- **A plugin cannot reparent another plugin's pane.** Screen, Console and Preview are surfaces Halo owns and can draw anywhere; the core **Board, Terminal and Files panes** are React components owned by their plugins. Halo can show the bot's screen *of* the board and can open any **URL** surface, but it cannot embed the Board pane or the interactive terminal itself. That needs a small core hook (`host.mountPane` / a floating-zone API) — a worthwhile next step.
- **The Screen is read-only.** `display.thumbnail` never takes the lease; if a human holds control the preview pauses and says so. Full interaction stays in the Screen pane.
- **1 fps** is deliberate: one JPEG grab at a time, ~900 ms, preloaded, so the card stays cheap and the frame never blanks.
- **Approvals, clarifications and attachments** still belong to the docked chat; Halo surfaces status but cannot answer them.
- **The docked chat stays.** Halo is additive — it does not remove core UI.
- **History for a chat whose profile is not the active gateway** needs that profile's route; the hook uses `host.requestProfile` when the owner is explicit and otherwise falls back to the active gateway.
- **Some sites refuse framing**; the Preview footer opens them in a window instead.

## Proof

| screen | console |
|---|---|
| ![screen](tests/harness/shots/screen-dark.png) | ![console](tests/harness/shots/console-dark.png) |

| preview | focus | pill |
|---|---|---|
| ![preview](tests/harness/shots/preview-dark.png) | ![focus](tests/harness/shots/screen-focus-dark.png) | ![pill](tests/harness/shots/screen-compact-dark.png) |

Film: [`tests/harness/video/halo-screen-demo.mp4`](tests/harness/video/halo-screen-demo.mp4)

Built with the Hermes plugin API: `ctx.register` panes/palette, `host.state`, `host.request` / `requestProfile`, `host.composer`, `ctx.onEvent`, `ctx.storage`.
