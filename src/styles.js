/**
 * Halo's visual system. Every colour resolves from the app's own tokens (or a
 * color-mix of them) so the surface follows whatever skin is active; the bot's
 * profile colour is the only data-driven tint and it is confined to the aura,
 * orb ring and accent lift.
 */

export const STYLE_ID = 'halo-styles'

export const CSS = String.raw`
[data-floating-pane="halo:window"],
[data-floating-pane]:has(> div > .halo-layer) {
  left: 0 !important;
  top: var(--titlebar-band-height, 0px) !important;
  width: 100vw !important;
  height: 100vh !important;
  background: transparent !important;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  pointer-events: none !important;
  overflow: visible !important;
  z-index: 45;
}
[data-floating-pane="halo:window"] > header,
[data-floating-pane]:has(> div > .halo-layer) > header { display: none !important; }
[data-floating-pane="halo:window"] > div,
[data-floating-pane]:has(> div > .halo-layer) > div {
  height: 100% !important;
  overflow: visible !important;
  padding: 0 !important;
}

.halo-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  font-family: var(--dt-font-sans, var(--ui-font-sans, system-ui, sans-serif));
  color: var(--ui-text-primary, #ededed);
  -webkit-font-smoothing: antialiased;
}

.halo-card {
  --halo-tint: var(--dt-primary-solid, var(--ui-accent, #5b8aff));
  --halo-line: color-mix(in oklab, var(--ui-text-primary, #ededed) 13%, transparent);
  --halo-line-strong: color-mix(in oklab, var(--ui-text-primary, #ededed) 21%, transparent);
  --halo-ink: var(--ui-text-primary, #ededed);
  --halo-ink-2: var(--ui-text-secondary, #b4b4b8);
  --halo-ink-3: var(--ui-text-tertiary, #8a8a8e);
  --halo-ink-4: var(--ui-text-quaternary, #6e6e73);
  --halo-surface: color-mix(in oklab, var(--ui-bg-elevated, var(--ui-chat-bubble-background, #1b1b1e)) 95%, transparent);
  --halo-well: color-mix(in oklab, var(--ui-bg-input, #232326) 88%, transparent);

  position: absolute;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 18px;
  border: 1px solid var(--halo-line);
  background-color: var(--halo-surface);
  background-image:
    linear-gradient(180deg, color-mix(in oklab, var(--halo-ink) 5%, transparent), transparent 104px),
    linear-gradient(0deg, color-mix(in oklab, var(--ui-base, #111) 12%, transparent), transparent 42%),
    radial-gradient(120% 60% at 0% 0%, color-mix(in oklab, var(--halo-tint) 10%, transparent), transparent 62%);
  box-shadow:
    0 60px 120px -38px rgba(0, 0, 0, 0.95),
    0 26px 54px -28px rgba(0, 0, 0, 0.7),
    0 0 0 1px color-mix(in oklab, var(--halo-tint) 11%, transparent),
    inset 0 1px 0 color-mix(in oklab, var(--halo-ink) 9%, transparent);
  contain: layout style;
  animation: halo-in 240ms cubic-bezier(0.2, 0.85, 0.2, 1);
  transition: box-shadow 180ms ease, border-color 180ms ease;
}
.halo-card[data-compact="true"] { border-radius: 16px; }
.halo-card[data-dragging="true"] { cursor: grabbing; box-shadow: 0 36px 90px -30px rgba(0, 0, 0, 0.8), 0 0 0 1px color-mix(in oklab, var(--halo-tint) 18%, transparent); }
.halo-card[data-anim="true"] { transition: width 200ms cubic-bezier(0.2, 0.8, 0.2, 1), height 200ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 180ms ease, border-color 180ms ease; }

.halo-aura {
  position: absolute;
  top: -70px;
  left: -50px;
  width: 260px;
  height: 180px;
  border-radius: 50%;
  background: radial-gradient(closest-side, color-mix(in oklab, var(--halo-tint) 26%, transparent), transparent 72%);
  filter: blur(18px);
  opacity: 0.7;
  pointer-events: none;
}

/* ── header ─────────────────────────────────────────────────────────────── */
.halo-head {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 52px;
  min-height: 52px;
  padding: 0 10px 0 13px;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.halo-card[data-compact="true"] .halo-head { height: 100%; min-height: 100%; padding: 0 12px 0 14px; }

.halo-orb {
  position: relative;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 50%;
}
.halo-card[data-compact="true"] .halo-orb { width: 34px; height: 34px; }
.halo-card[data-compact="true"] .halo-name { font-size: 13.5px; }
.halo-card[data-compact="true"] .halo-status { font-size: 11.75px; color: var(--halo-ink-2); }
.halo-orb > .portal-agent-orb,
.halo-orb > .halo-orb-fallback {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  box-shadow:
    0 0 0 1px color-mix(in oklab, var(--halo-ink) 14%, transparent),
    0 3px 12px -3px color-mix(in oklab, var(--halo-tint) 55%, transparent);
}
.halo-orb::after {
  content: "";
  position: absolute;
  inset: -7px;
  border-radius: 50%;
  background: radial-gradient(closest-side, color-mix(in oklab, var(--halo-tint) 34%, transparent), transparent 74%);
  opacity: 0.55;
  z-index: -1;
  filter: blur(3px);
  transition: opacity 240ms ease;
}
.halo-card[data-busy="true"] .halo-orb::after { animation: halo-breathe 3.6s ease-in-out infinite; opacity: 0.9; }
.halo-orb-fallback {
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--dt-primary-solid-foreground, #fff);
  background: linear-gradient(150deg, color-mix(in oklab, var(--halo-tint) 92%, white), var(--halo-tint));
}

.halo-id { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 2px; }
.halo-name { font-size: 13px; font-weight: 600; letter-spacing: -0.005em; line-height: 1.15; color: var(--halo-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.halo-status { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 11.75px; line-height: 1.2; color: var(--halo-ink-3); }
.halo-status-text { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--halo-ink-2); }
.halo-dot { width: 5px; height: 5px; border-radius: 50%; flex: none; background: var(--halo-ink-4); }
.halo-dot[data-tone="busy"] { background: var(--halo-tint); box-shadow: 0 0 0 3px color-mix(in oklab, var(--halo-tint) 16%, transparent); animation: halo-pulse 1.9s ease-in-out infinite; }
.halo-dot[data-tone="idle"] { background: var(--ui-green, #6bd586); }
.halo-dot[data-tone="error"] { background: var(--ui-red, #f17471); }
.halo-elapsed { font-family: var(--dt-font-mono, monospace); font-size: 10.5px; color: var(--halo-ink-3); font-variant-numeric: tabular-nums; }

.halo-actions { display: flex; align-items: center; gap: 2px; flex: none; margin-left: 4px; padding-left: 6px; border-left: 1px solid color-mix(in oklab, var(--halo-ink) 9%, transparent); }
.halo-act {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--halo-ink-2);
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease, transform 120ms ease;
}
.halo-act:hover { background: color-mix(in oklab, var(--halo-ink) 8%, transparent); color: var(--halo-ink); }
.halo-act[data-danger="true"]:hover { background: color-mix(in oklab, var(--ui-red, #f17471) 12%, transparent); color: var(--ui-red, #f17471); }
.halo-act:active { transform: scale(0.92); }
.halo-act[data-on="true"] { color: var(--halo-ink); background: color-mix(in oklab, var(--halo-ink) 6%, transparent); }

.halo-dragpill {
  position: absolute;
  top: 5px;
  left: 50%;
  width: 34px;
  height: 4px;
  margin-left: -17px;
  border-radius: 3px;
  background: color-mix(in oklab, var(--halo-ink) 24%, transparent);
  opacity: 0.6;
  transition: opacity 160ms ease;
  pointer-events: none;
  z-index: 3;
}
.halo-card:hover .halo-dragpill { opacity: 0.85; }
.halo-card[data-compact="true"] .halo-dragpill { opacity: 0; }

/* the comet that only exists while a turn is live */
.halo-sweep {
  position: absolute;
  top: 51px;
  left: 0;
  right: 0;
  height: 1.5px;
  overflow: hidden;
  pointer-events: none;
  opacity: 0;
  transition: opacity 240ms ease;
}
.halo-card[data-busy="true"] .halo-sweep { opacity: 1; }
.halo-card[data-compact="true"] .halo-sweep { display: none; }
.halo-sweep::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 42%;
  height: 100%;
  background: linear-gradient(90deg, transparent, color-mix(in oklab, var(--halo-tint) 85%, transparent), transparent);
  animation: halo-sweep 1.7s linear infinite;
}

/* ── body / transcript ──────────────────────────────────────────────────── */
.halo-body { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; }
.halo-card[data-compact="true"] .halo-body { display: none; }

.halo-scroll {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 14px 14px 7px;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--halo-ink) 16%, transparent) transparent;
  overscroll-behavior: contain;
}
.halo-scroll::-webkit-scrollbar { width: 8px; }
.halo-scroll::-webkit-scrollbar-thumb { background: color-mix(in oklab, var(--halo-ink) 14%, transparent); border-radius: 8px; border: 2px solid transparent; background-clip: padding-box; }

.halo-thread { display: flex; flex-direction: column; gap: 12px; padding-bottom: 4px; margin-top: auto; }
.halo-msg { animation: halo-rise 160ms ease-out both; }
.halo-msg[data-role="user"] { display: flex; justify-content: flex-end; }
.halo-bubble {
  max-width: 86%;
  padding: 8px 11px;
  border-radius: 12px 12px 5px 12px;
  background: color-mix(in oklab, var(--halo-tint) 17%, var(--halo-well));
  border: 1px solid color-mix(in oklab, var(--halo-tint) 24%, transparent);
  color: var(--halo-ink);
  font-size: 12.5px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}
.halo-bubble[data-failed="true"] { border-color: color-mix(in oklab, var(--ui-red, #f17471) 55%, transparent); }

.halo-md {
  max-width: 66ch;
  font-size: 13px;
  line-height: 1.64;
  color: var(--halo-ink);
  word-break: break-word;
  overflow-wrap: anywhere;
}
.halo-md > :first-child { margin-top: 0; }
.halo-md > :last-child { margin-bottom: 0; }
.halo-md p { margin: 0 0 0.62em; }
.halo-md :where(ul, ol) { margin: 0.3em 0 0.62em; padding-left: 1.25em; }
.halo-md li { margin: 0.14em 0; }
.halo-md li::marker { color: var(--halo-ink-4); }
.halo-md h1, .halo-md h2, .halo-md h3, .halo-md h4 { margin: 0.9em 0 0.36em; font-size: 1.02em; font-weight: 650; line-height: 1.35; }
.halo-md code { font-family: var(--dt-font-mono, monospace); font-size: 0.88em; padding: 0.1em 0.34em; border-radius: 4px; background: color-mix(in oklab, var(--halo-ink) 8%, transparent); }
.halo-md pre { margin: 0.55em 0 0.7em; padding: 9px 10px; border-radius: 9px; overflow-x: auto; background: color-mix(in oklab, var(--ui-base, #111) 72%, transparent); border: 1px solid var(--halo-line); }
.halo-md pre code { padding: 0; background: transparent; font-size: 11.5px; line-height: 1.55; }
.halo-md a { color: var(--halo-tint); text-decoration: underline; text-underline-offset: 2px; }
.halo-md blockquote { margin: 0.5em 0; padding-left: 9px; border-left: 2px solid var(--halo-line-strong); color: var(--halo-ink-2); }
.halo-md table { border-collapse: collapse; font-size: 11.5px; margin: 0.5em 0; }
.halo-md th, .halo-md td { border: 1px solid var(--halo-line); padding: 4px 6px; text-align: left; }

.halo-assistant-label {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 4px -1px;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--halo-ink-4);
}
.halo-assistant-label::after { content: ""; height: 1px; flex: 1; background: linear-gradient(90deg, var(--halo-line), transparent); }

.halo-tool {
  display: flex;
  align-items: center;
  gap: 7px;
  min-height: 26px;
  padding: 4px 4px 4px 9px;
  margin-left: 2px;
  border-left: 2px solid color-mix(in oklab, var(--halo-ink) 15%, transparent);
  border-radius: 0 6px 6px 0;
  color: var(--halo-ink-3);
  font-family: var(--dt-font-mono, monospace);
  font-size: 11px;
  line-height: 1.25;
  transition: background-color 120ms ease, border-color 120ms ease;
}
.halo-tool:hover { background: color-mix(in oklab, var(--halo-ink) 3.5%, transparent); border-left-color: color-mix(in oklab, var(--halo-tint) 52%, transparent); }
.halo-tool-icon { flex: none; color: var(--halo-ink-3); display: grid; place-items: center; }
.halo-tool-name { flex: none; color: var(--halo-ink); font-weight: 600; letter-spacing: 0.01em; }
.halo-tool-detail { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--halo-ink-2); }
.halo-tool-state { flex: none; width: 12px; height: 12px; display: grid; place-items: center; }
.halo-tool[data-state="running"] { border-left-color: var(--halo-tint); }
.halo-tool[data-state="running"] .halo-tool-name { color: var(--halo-tint); }
.halo-tool[data-state="failed"] { border-left-color: var(--ui-red, #f17471); }
.halo-tool[data-state="failed"] .halo-tool-name { color: var(--ui-red, #f17471); }
.halo-spin {
  width: 11px; height: 11px; border-radius: 50%;
  border: 1.6px solid color-mix(in oklab, var(--halo-tint) 30%, transparent);
  border-top-color: var(--halo-tint);
  animation: halo-spin 0.8s linear infinite;
}
.halo-check { color: var(--ui-green, #6bd586); opacity: 1; }
.halo-fail { color: var(--ui-red, #f17471); }

.halo-thinking { display: inline-flex; align-items: center; gap: 7px; color: var(--halo-ink-3); font-size: 12px; }
.halo-thinking .halo-dots { display: inline-flex; gap: 3px; }
.halo-thinking .halo-dots i { width: 3px; height: 3px; border-radius: 50%; background: currentColor; animation: halo-dot 1.3s ease-in-out infinite; }
.halo-thinking .halo-dots i:nth-child(2) { animation-delay: 0.16s; }
.halo-thinking .halo-dots i:nth-child(3) { animation-delay: 0.32s; }
.halo-cursor {
  display: inline-block;
  width: 1.5px;
  height: 0.92em;
  margin-left: 2px;
  vertical-align: -0.1em;
  border-radius: 1px;
  background: var(--halo-tint);
  animation: halo-caret 1.05s steps(2, end) infinite;
}

.halo-plan {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 11px 7px;
  padding: 7px 9px;
  border: 1px solid color-mix(in oklab, var(--halo-tint) 22%, transparent);
  border-radius: 8px;
  background: color-mix(in oklab, var(--halo-tint) 7%, transparent);
  font-family: var(--dt-font-mono, monospace);
  font-size: 11px;
  line-height: 1.2;
  min-width: 0;
}
.halo-plan-count { flex: none; color: var(--halo-tint); font-weight: 600; font-variant-numeric: tabular-nums; }
.halo-plan-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--halo-ink-2); }
.halo-plan-bar { flex: none; width: 56px; height: 4px; border-radius: 3px; background: color-mix(in oklab, var(--halo-ink) 12%, transparent); overflow: hidden; }
.halo-plan-bar i { display: block; height: 100%; border-radius: 3px; background: var(--halo-tint); transition: width 280ms ease; }

.halo-early { align-self: center; margin: 2px 0 6px; padding: 2px 8px; border-radius: 99px; border: 1px solid var(--halo-line); font-size: 9.5px; letter-spacing: 0.04em; text-transform: uppercase; color: var(--halo-ink-4); }

/* ── empty ──────────────────────────────────────────────────────────────── */
.halo-empty { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; padding: 8px 20px 18px; text-align: center; }
.halo-empty-orb { position: relative; width: 46px; height: 46px; margin: 0 auto 12px; }
.halo-empty-orb::after { content: ""; position: absolute; inset: -16px; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in oklab, var(--halo-tint) 30%, transparent), transparent 74%); filter: blur(8px); animation: halo-breathe 5s ease-in-out infinite; }
.halo-empty h3 { margin: 0 0 4px; font-size: 15px; font-weight: 620; letter-spacing: -0.01em; }
.halo-empty p { margin: 0 auto 15px; max-width: 30ch; font-size: 11.75px; line-height: 1.55; color: var(--halo-ink-3); }
.halo-starters { display: flex; flex-direction: column; gap: 4px; width: 100%; max-width: 280px; margin: 0 auto; }
.halo-starter {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--halo-line);
  border-radius: 8px;
  background: color-mix(in oklab, var(--halo-ink) 3%, transparent);
  color: var(--halo-ink-2);
  font: inherit;
  font-size: 11.5px;
  line-height: 1.2;
  text-align: left;
  cursor: pointer;
  transition: border-color 120ms ease, color 120ms ease, background-color 120ms ease;
}
.halo-starter:hover { border-color: color-mix(in oklab, var(--halo-tint) 42%, transparent); color: var(--halo-ink); background: color-mix(in oklab, var(--halo-tint) 8%, transparent); }
.halo-starter-icon { flex: none; color: var(--halo-tint); opacity: 0.9; }
.halo-starter span { flex: 1; }
.halo-starter-chev { flex: none; color: var(--halo-ink-4); }

.halo-skeleton { display: flex; flex-direction: column; gap: 11px; padding: 6px 2px; }
.halo-skeleton i { display: block; height: 9px; border-radius: 5px; background: linear-gradient(90deg, color-mix(in oklab, var(--halo-ink) 6%, transparent), color-mix(in oklab, var(--halo-ink) 12%, transparent), color-mix(in oklab, var(--halo-ink) 6%, transparent)); background-size: 220% 100%; animation: halo-shimmer 1.5s linear infinite; }
.halo-skeleton i:nth-child(1) { width: 62%; }
.halo-skeleton i:nth-child(2) { width: 88%; }
.halo-skeleton i:nth-child(3) { width: 44%; }
.halo-skeleton i:nth-child(4) { width: 76%; margin-top: 8px; }

/* ── composer ───────────────────────────────────────────────────────────── */
.halo-composer { flex: none; padding: 10px 11px 10px; border-top: 1px solid var(--halo-line); background: linear-gradient(180deg, transparent, color-mix(in oklab, var(--ui-base, #111) 22%, transparent)); }
.halo-well {
  display: flex;
  align-items: flex-end;
  gap: 7px;
  padding: 6px 6px 6px 10px;
  border-radius: 12px;
  border: 1px solid var(--halo-line);
  background: var(--halo-well);
  transition: border-color 140ms ease, box-shadow 140ms ease;
}
.halo-well:focus-within { border-color: color-mix(in oklab, var(--halo-tint) 52%, transparent); box-shadow: 0 0 0 3px color-mix(in oklab, var(--halo-tint) 11%, transparent); }
.halo-input {
  flex: 1;
  min-width: 0;
  min-height: 20px;
  max-height: 104px;
  padding: 2px 0 2px;
  border: 0;
  outline: 0;
  resize: none;
  background: transparent;
  color: var(--halo-ink);
  font-family: inherit;
  font-size: 12.75px;
  line-height: 1.45;
  scrollbar-width: none;
}
.halo-input::placeholder { color: var(--halo-ink-3); }
.halo-send {
  flex: none;
  display: grid;
  place-items: center;
  width: 27px;
  height: 27px;
  border: 0;
  border-radius: 50%;
  background: var(--dt-primary-solid, var(--halo-tint));
  color: var(--dt-primary-solid-foreground, #fff);
  cursor: pointer;
  transition: transform 130ms ease, opacity 130ms ease, filter 130ms ease;
}
.halo-send:hover { filter: brightness(1.08); transform: translateY(-1px); }
.halo-send:active { transform: scale(0.94); }
.halo-send:disabled { opacity: 1; background: transparent; border: 1px solid var(--halo-line); color: var(--halo-ink-4); cursor: default; transform: none; filter: none; }
.halo-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 8px 0 3px; font-family: var(--dt-font-mono, monospace); font-size: 11px; color: var(--halo-ink-3); letter-spacing: 0.01em; }
.halo-model { display: inline-flex; align-items: center; gap: 5px; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: var(--halo-ink-3); }
.halo-model b { font-weight: 500; color: var(--halo-ink-2); }
.halo-elapsed { font-size: 11px; }
.halo-meter { display: inline-flex; align-items: center; gap: 7px; flex: none; }
.halo-act-sep { width: 1px; height: 13px; margin: 0 3px 0 1px; background: color-mix(in oklab, var(--halo-ink) 12%, transparent); }
.halo-meter-bar { width: 30px; height: 3px; border-radius: 3px; background: color-mix(in oklab, var(--halo-ink) 12%, transparent); overflow: hidden; }
.halo-meter-bar i { display: block; height: 100%; border-radius: 3px; background: var(--halo-tint); transition: width 300ms ease; }
.halo-meter[data-hot="true"] .halo-meter-bar i { background: var(--ui-warn, #f9b13f); }
.halo-stop { display: inline-flex; align-items: center; gap: 4px; border: 1px solid color-mix(in oklab, var(--halo-tint) 34%, transparent); background: color-mix(in oklab, var(--halo-tint) 10%, transparent); color: var(--halo-ink-2); border-radius: 6px; height: 20px; padding: 0 7px; margin-right: 2px; font: inherit; font-size: 10px; cursor: pointer; }
.halo-stop:hover { color: var(--halo-ink); border-color: var(--halo-line-strong); }

.halo-error { display: flex; align-items: flex-start; gap: 6px; margin: 0 11px 8px; padding: 7px 9px; border-radius: 8px; border: 1px solid color-mix(in oklab, var(--ui-red, #f17471) 34%, transparent); background: color-mix(in oklab, var(--ui-red, #f17471) 10%, transparent); color: var(--ui-red, #f17471); font-size: 11px; line-height: 1.45; }
.halo-note { padding: 2px 4px 8px; font-size: 10px; color: var(--halo-ink-4); text-align: center; }

/* ── compact ────────────────────────────────────────────────────────────── */
.halo-wave { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; margin-right: 2px; }
.halo-wave i { width: 2px; height: 100%; border-radius: 2px; background: var(--halo-tint); opacity: 0.35; transform-origin: bottom; }
.halo-wave[data-active="true"] i { animation: halo-wave 1.05s ease-in-out infinite; opacity: 0.85; }
.halo-wave[data-active="true"] i:nth-child(2) { animation-delay: 0.12s; }
.halo-wave[data-active="true"] i:nth-child(3) { animation-delay: 0.26s; }
.halo-wave[data-active="true"] i:nth-child(4) { animation-delay: 0.38s; }

/* ── resize grips ───────────────────────────────────────────────────────── */
.halo-grip { position: absolute; z-index: 5; }
.halo-grip[data-edge="n"] { top: -3px; left: 10px; right: 10px; height: 7px; cursor: ns-resize; }
.halo-grip[data-edge="s"] { bottom: -3px; left: 10px; right: 10px; height: 7px; cursor: ns-resize; }
.halo-grip[data-edge="e"] { right: -3px; top: 10px; bottom: 10px; width: 7px; cursor: ew-resize; }
.halo-grip[data-edge="w"] { left: -3px; top: 10px; bottom: 10px; width: 7px; cursor: ew-resize; }
.halo-grip[data-edge="ne"] { top: -4px; right: -4px; width: 14px; height: 14px; cursor: nesw-resize; }
.halo-grip[data-edge="nw"] { top: -4px; left: -4px; width: 14px; height: 14px; cursor: nwse-resize; }
.halo-grip[data-edge="se"] { bottom: 1px; right: 1px; width: 22px; height: 22px; cursor: nwse-resize; }
.halo-grip[data-edge="sw"] { bottom: 0; left: 0; width: 16px; height: 16px; cursor: nesw-resize; }
.halo-grip[data-edge="se"]::after,
.halo-grip[data-edge="se"]::before {
  content: "";
  position: absolute;
  border-right: 2px solid var(--halo-ink-2);
  border-bottom: 2px solid var(--halo-ink-2);
  border-radius: 0 0 2px 0;
  opacity: 1;
  transition: opacity 120ms ease, border-color 120ms ease;
}
.halo-grip[data-edge="se"]::after { right: 5px; bottom: 5px; width: 9px; height: 9px; }
.halo-grip[data-edge="se"]::before { right: 11px; bottom: 11px; width: 5px; height: 5px; opacity: 0.45; }
.halo-card:hover .halo-grip[data-edge="se"]::after { opacity: 1; border-color: var(--halo-ink-2); }

/* ── motion ─────────────────────────────────────────────────────────────── */
@keyframes halo-in { from { opacity: 0; transform: translateY(9px) scale(0.985); } to { opacity: 1; transform: none; } }
@keyframes halo-rise { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
@keyframes halo-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }
@keyframes halo-breathe { 0%, 100% { transform: scale(1); opacity: 0.5; } 50% { transform: scale(1.12); opacity: 0.92; } }
@keyframes halo-sweep { from { transform: translateX(-110%); } to { transform: translateX(340%); } }
@keyframes halo-spin { to { transform: rotate(360deg); } }
@keyframes halo-dot { 0%, 100% { opacity: 0.25; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-1.5px); } }
@keyframes halo-caret { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
@keyframes halo-wave { 0%, 100% { transform: scaleY(0.32); } 50% { transform: scaleY(1); } }
@keyframes halo-shimmer { from { background-position: 120% 0; } to { background-position: -120% 0; } }

@media (prefers-reduced-motion: reduce) {
  .halo-card, .halo-msg { animation: none !important; }
  .halo-card[data-anim="true"] { transition: none !important; }
  .halo-orb::after, .halo-dot, .halo-sweep::after, .halo-spin, .halo-thinking .halo-dots i,
  .halo-caret, .halo-wave i, .halo-skeleton i, .halo-empty-orb::after { animation: none !important; }
}
`

export function installStyles(doc = typeof document === 'undefined' ? null : document) {
  if (!doc) {
    return
  }

  // Replace, never skip: a hot-reloaded plugin must pick up its new CSS, and
  // a stale <style> from the previous module is invisible otherwise.
  doc.getElementById(STYLE_ID)?.remove()

  const style = doc.createElement('style')
  style.id = STYLE_ID
  style.textContent = CSS
  doc.head.appendChild(style)
}
