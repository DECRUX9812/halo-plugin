# Halo — the bot's screen, floating

Halo is a **floating bot station** for Hermes Desktop. The bot's conversation, its desktop, terminal output, a local document, and any web or video surface live in one window above the workspace — no docked column stealing width, no tab switch to see what the bot is doing.

It is a plugin — no core patch, no app rebuild.

![Halo, watching a bot's screen](tests/harness/shots/screen-dark.png)

## The moment it exists for

A bot starts using a computer. A board dispatches a task. **The screen pops out by itself** — Halo switches to its Screen tab, grows into a landscape card and starts grabbing frames of the bot's desktop. Collapse it to a **mini computer** and the work keeps going; fling it at either edge and it parks as a **22 px peek handle** that is almost gone from the canvas; hover the handle to slide out the rail, or expand it and the desktop fills the card.

The pop-out is bound at **plugin level**, not inside the card, so it still fires when the window was hidden. Two triggers:

- the focused chat starts a screen tool (`computer_use`, `screen`, `desktop`, `display…`);
- any bot desktop in the **active profile** starts running (a board-dispatched agent with no focused chat is covered).

A 15 s cooldown and the *Pop out for screen tools* switch keep it from hijacking.

## What it does

- **Five surfaces, one quiet window.** Chat, Screen, Console, Docs, Preview. `Alt` + `1…5` switches; the active tab has a real underline, not a guess.
- **Screen — live, read-only.** `display.status` → `display.start` when needed → one `display.thumbnail` JPEG grab at a time (960 × 600, ~1 fps). It never touches the lease, so watching can't steal control. Fit or 100 % with scroll-to-pan; double-click toggles zoom.
- **Console — the agent's terminal, streaming.** The same `agent.terminal.output` event the core terminal consumes, rendered read-only with process grouping, pass/fail colouring, copy and clear. The tab carries an unread dot when output arrives while you're elsewhere.
- **Docs — a local reader.** Drop a Markdown or text file (or choose one). It renders headings, lists, code, and **GFM tables** with Rendered/Source, a line count and a *More* cue for long files. Nothing is uploaded; the file is read in the renderer.
- **Preview — any web surface, plus video.** Paste a URL (localhost, dashboard, doc, artifact) and it opens in a `<webview>` on native Desktop or a sandboxed `<iframe>` on the webapp. An `.mp4` / `.webm` / `.mov` link plays **inline**, and the **PiP** button pops the player into picture-in-picture. Leaving the tab pauses audio unless PiP is open.
- **Window behaviour.** Drag by the header, resize from all eight edges, focus with a double-click or `Alt` + `Enter`, collapse with the orb or `Esc`. Four collapsed forms:
  - **Mini computer** — 196 × 168, a tiny monitor with a live status screen and a stand;
  - **Pill** — 380 × 66, name + status + controls;
  - **Side rail** — 64 × 148, docked flush to either edge with avatar, name, live status and a chevron back;
  - **Peek** — 22 × 148 at rest (avatar + live dot only), sliding out to the rail on hover and opening the window on click.
  **Drag the window to the left or right edge**: a glowing DOCK strip appears, and on release it parks as a peek handle instead of stopping 8 px from the edge. The header's X peeks too (hover the handle to bring it back); `More → Hide completely` is the only path that removes it. Snap-to-edges is a separate switch.
- **Fast where it matters.** The frame feed lives in `ScreenPanel`, not in the card. A 3 s gate with a 0.9 s screen stream measured **0 full-card renders** while the screen panel repainted 6 times; the screen-to-chat tab switch painted in **22–32 ms**. Drag and resize write transforms/dimensions directly and commit once on pointer-up.
- **Theme-native.** Every colour is a `--ui-*` / `--dt-*` token or a `color-mix()` of them, tinted only by the bot's profile colour. Light and dark both work; the menu and docs stay in the same visual system.

## Keyboard

| Key | Action |
| --- | --- |
| `Alt` + `1…5` | Chat / Screen / Console / Docs / Preview |
| `Alt` + `Enter` | Toggle focus size |
| `Esc` | Close menu → leave focus → collapse / expand |
| Orb | Collapse / expand |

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
src/signal.js      the "pop now" atom + screen phase + last-frame cache
src/HaloWindow.jsx the card, five surfaces, gestures, geometry, mini computer, rail, menu, docs, video
src/surfaces.js    display.status/start/thumbnail + agent.terminal.output hooks
src/session.js     focused-chat atoms → transcript + live gateway events → RPC actions
src/styles.js      the whole visual system, token-driven
src/icons.jsx      16 px line icons, no icon-font dependency
src/version.js     the single build stamp used by the palette, menu and receipt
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
        │                                  └─ screenPhase / screenCache atoms
        ├─ agent.terminal.output ─────────────────────► Console tab
        ├─ host.composer.submit(id, text)  ← the app's own submit path
           prompt.submit (fallback)        ← session-scoped HUD turn
        └─ ctx.storage                     ← geometry, collapsed style, tab target, auto-pop, snap
```

### Why the screen no longer re-renders the card

`useScreenFeed` used to live in `HaloView`, so every 900 ms JPEG update set state on the whole card. Now `ScreenPanel` owns the feed and publishes the phase and last frame to two atoms. The header subscribes only to the phase; the collapsed monitor reads the cached frame. The full card stays still while the screen repaints itself.

## Install

Deployed as a standalone desktop plugin:

```
~/.hermes-webapp/desktop-plugins/halo/plugin.js   # webapp / remote Desktop
~/.hermes/desktop-plugins/halo/plugin.js          # native Desktop root
```

The webapp loader polls the plugin root while the tab is visible. If the window does not appear, or you edited the file, run **⌘K → Reload desktop plugins** (or hard-reload the app). The first load shows a one-time toast: *Halo is on — it pops out the bot's screen when a bot starts using its desktop.*

The palette row **Halo — floating bot station** toggles it at any time; its detail shows the loaded build (`v2.2.0 · open`), so a stale module is visible rather than guessed.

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
node tests/harness/interact.mjs         # drag / resize / mini computer / focus / rail / edge peek / send
node tests/harness/surfaces.mjs         # screen pop, console, preview, focus, mini computer (real UI)
node tests/harness/perf.mjs             # 0 full-card renders during a live screen stream; tab-paint budget
node tests/harness/video-pip.mjs        # inline mp4 + PiP control
node tests/harness/shoot.mjs            # stills + numeric layout metrics for every surface

# preview + film
node tests/harness/build.mjs
node tests/harness/serve.mjs 4177       # http://127.0.0.1:4177/index.html?chrome=1
XDG_CACHE_HOME=~/.cache node tests/harness/film.mjs   # the screen-pop film (v2.0 footage)
node tests/harness/preview-build.mjs    # self-contained dist/halo-preview.html
```

The harness bundles the **actual** `src/HaloWindow.jsx` with a stub `@hermes/plugin-sdk` and the app's own React; it is not a replica. The screen frames in `tests/harness/screen/` are real captures of this machine's bot desktop (board + terminal), not stock art.

## Limits (honest)

- **A plugin cannot reparent another plugin's pane.** Screen, Console, Docs and Preview are surfaces Halo owns and can draw anywhere; the core **Board, Terminal, Library/Docs and Files panes** are React components owned by their plugins. Halo can show the bot's screen *of* the board, render a local document, and open any URL surface, but it cannot move the app's own side pane into this window. That needs a core hook (`host.mountPane` / a floating-zone API) — a worthwhile next step.
- **The side rail and peek are Halo's docks, not the app's sidebar.** They are plugin-owned, edge-attached tabs. Docking Halo into the app's actual sidebar would require the same core hook.
- **The Screen is read-only.** `display.thumbnail` never takes the lease; if a human holds control the preview pauses and says so. Full interaction stays in the Screen pane.
- **1 fps** is deliberate: one JPEG grab at a time, ~900 ms, preloaded, so the card stays cheap and the frame never blanks.
- **Docs reads local files only.** It does not browse the Library; the Preview tab handles web docs. Video PiP depends on the host enabling `document.pictureInPictureEnabled`; the inline player works regardless.
- **Approvals, clarifications and attachments** still belong to the docked chat; Halo surfaces status but cannot answer them.
- **The docked chat stays.** Halo is additive — it does not remove core UI.
- **History for a chat whose profile is not the active gateway** needs that profile's route; the hook uses `host.requestProfile` when the owner is explicit and otherwise falls back to the active gateway.
- **Some sites refuse framing**; the Preview footer opens them in a window instead.

## Proof

| mini computer | side rail | docs |
|---|---|---|
| ![mini computer](tests/harness/shots/v21-monitor-light.png) | ![rail](tests/harness/shots/v21-rail-light.png) | ![docs](tests/harness/shots/v21-docs-light.png) |

| drag dock hint | peek at rest | peek hovered |
|---|---|---|
| ![dock hint](tests/harness/shots/v22-dock-hint.png) | ![peek](tests/harness/shots/v22-peek-right-rest.png) | ![peek hover](tests/harness/shots/v22-peek-right-hover.png) |

| live peek at rest | live peek hovered |
|---|---|
| ![live peek](tests/harness/shots/live-app-peek-rest-final.png) | ![live peek hover](tests/harness/shots/live-app-peek-hover-final.png) |

| screen | console | preview |
|---|---|---|
| ![screen](tests/harness/shots/screen-dark.png) | ![console](tests/harness/shots/console-dark.png) | ![preview](tests/harness/shots/v21-video-light.png) |

| expanded in the real app | docked in the real app | local docs in the real app |
|---|---|---|
| ![real expanded](tests/harness/shots/live-app-expanded.png) | ![real rail](tests/harness/shots/live-app-rail-final.png) | ![real docs](tests/harness/shots/live-app-docs-file.png) |

Film: [`tests/harness/video/halo-screen-demo.mp4`](tests/harness/video/halo-screen-demo.mp4)

Built with the Hermes plugin API: `ctx.register` panes/palette, `host.state`, `host.request` / `requestProfile`, `host.composer`, `ctx.onEvent`, `ctx.storage`.
