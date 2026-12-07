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
  --halo-tint: var(--dt-primary, var(--dt-primary-solid, var(--ui-accent, #5b8aff)));
  --halo-ink: var(--dt-foreground, var(--ui-text-primary, #ededed));
  --halo-surface: var(--dt-card, var(--ui-bg-elevated, #1b1b1e));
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
.halo-card[data-compact="true"] { border-radius: 18px; }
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
.halo-card[data-compact="true"] .halo-head { height: 100%; min-height: 100%; padding: 0 8px 0 11px; gap: 8px; }

.halo-orb {
  position: relative;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 50%;
}
.halo-card[data-compact="true"] .halo-orb { width: 30px; height: 30px; }
.halo-card[data-compact="true"] .halo-id { flex-direction: row; align-items: baseline; gap: 7px; }
.halo-card[data-compact="true"] .halo-name { font-size: 12.5px; }
.halo-card[data-compact="true"] .halo-status { flex: 0 1 auto; min-width: 0; }
.halo-card[data-compact="true"] .halo-status { font-size: 11.25px; color: var(--halo-ink-2); }
.halo-card[data-compact="true"] .halo-status-text { color: var(--halo-ink-2); }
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
  top: 4px;
  left: 50%;
  width: 30px;
  height: 6px;
  margin-left: -15px;
  border-radius: 3px;
  background-image: radial-gradient(circle, color-mix(in oklab, var(--halo-ink) 48%, transparent) 1.1px, transparent 1.4px);
  background-size: 6px 6px;
  opacity: 0.7;
  transition: opacity 160ms ease;
  pointer-events: none;
  z-index: 3;
}
.halo-card:hover .halo-dragpill { opacity: 1; }
.halo-card[data-compact="true"] .halo-dragpill { display: none; }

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
.halo-grip[data-edge="se"]:hover { background: radial-gradient(closest-side, color-mix(in oklab, var(--halo-ink) 10%, transparent), transparent 72%); border-radius: 50%; }
.halo-grip[data-edge="se"]::before { right: 11px; bottom: 11px; width: 5px; height: 5px; opacity: 0.45; }
.halo-card:hover .halo-grip[data-edge="se"]::after { opacity: 1; border-color: var(--halo-ink-2); }


/* ── tab strip ──────────────────────────────────────────────────────────── */
.halo-tabs {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 2px;
  height: 34px;
  min-height: 34px;
  padding: 0 8px;
  border-bottom: 1px solid var(--halo-line);
}
.halo-card[data-compact="true"] .halo-tabs { display: none; }
.halo-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--halo-ink-2);
  font: inherit;
  font-size: 10.75px;
  font-weight: 500;
  letter-spacing: 0.005em;
  cursor: pointer;
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}
.halo-tab:hover { color: var(--halo-ink-2); background: color-mix(in oklab, var(--halo-ink) 4%, transparent); }
.halo-tab[data-on="true"] {
  color: var(--halo-ink);
  font-weight: 600;
  background: color-mix(in oklab, var(--halo-tint) 10%, transparent);
  border-color: color-mix(in oklab, var(--halo-tint) 24%, transparent);
  box-shadow: inset 0 1px 0 color-mix(in oklab, var(--halo-ink) 6%, transparent), inset 0 -1px 0 color-mix(in oklab, var(--halo-tint) 55%, transparent);
}
.halo-tab[data-on="true"] svg { color: var(--halo-tint); }
.halo-tab svg { flex: none; opacity: 0.9; }
.halo-tab-dot { flex: none; width: 5px; height: 5px; border-radius: 50%; margin-left: 1px; }
.halo-tab-dot[data-tone="live"] { background: var(--ui-green, #6bd586); box-shadow: 0 0 0 3px color-mix(in oklab, var(--ui-green, #6bd586) 16%, transparent); animation: halo-pulse 2.2s ease-in-out infinite; }
.halo-tab-dot[data-tone="wake"] { background: var(--ui-warn, #f9b13f); animation: halo-pulse 1.3s ease-in-out infinite; }
.halo-tab-dot[data-tone="unread"] { background: var(--halo-tint); box-shadow: 0 0 0 3px color-mix(in oklab, var(--halo-tint) 14%, transparent); }
.halo-tabs-spacer { flex: 1; }
.halo-card[data-narrow="true"] .halo-tab { gap: 5px; padding: 0 6px; }

/* ── bot screen ─────────────────────────────────────────────────────────── */
.halo-screen { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; padding: 9px 10px 8px; }
.halo-screen-bar { flex: none; height: 20px; display: flex; align-items: center; gap: 8px; padding: 0 2px; min-width: 0; }
.halo-live {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 18px;
  padding: 0 6px 0 5px;
  border: 1px solid var(--halo-line);
  border-radius: 4px;
  background: color-mix(in oklab, var(--halo-ink) 4%, transparent);
  color: var(--halo-ink-3);
  font-family: var(--dt-font-mono, monospace);
  font-size: 8.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
}
.halo-live i { width: 5px; height: 5px; border-radius: 50%; background: currentColor; flex: none; }
.halo-live[data-phase="live"] { color: var(--ui-green, #6bd586); border-color: color-mix(in oklab, var(--ui-green, #6bd586) 30%, transparent); background: color-mix(in oklab, var(--ui-green, #6bd586) 10%, transparent); }
.halo-live[data-phase="live"] i { animation: halo-pulse 2.2s ease-in-out infinite; }
.halo-live[data-phase="waking"] { color: var(--ui-warn, #f9b13f); border-color: color-mix(in oklab, var(--ui-warn, #f9b13f) 30%, transparent); background: color-mix(in oklab, var(--ui-warn, #f9b13f) 9%, transparent); }
.halo-live[data-phase="paused"] { color: var(--halo-ink-2); }
.halo-live[data-phase="error"],
.halo-live[data-phase="unavailable"] { color: var(--ui-red, #f17471); border-color: color-mix(in oklab, var(--ui-red, #f17471) 30%, transparent); background: color-mix(in oklab, var(--ui-red, #f17471) 9%, transparent); }
.halo-screen-name { font-size: 11px; color: var(--halo-ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.halo-screen-age { flex: none; font-family: var(--dt-font-mono, monospace); font-size: 9.5px; color: var(--halo-ink-2); font-variant-numeric: tabular-nums; }
.halo-screen-spacer { flex: 1; }
.halo-screen-geo { flex: none; font-family: var(--dt-font-mono, monospace); font-size: 9px; color: var(--halo-ink-3); font-variant-numeric: tabular-nums; }
.halo-zoomset { flex: none; display: inline-flex; align-items: center; padding: 1px; border: 1px solid var(--halo-line); border-radius: 6px; background: color-mix(in oklab, var(--halo-ink) 4%, transparent); }
.halo-zoomset button { height: 18px; padding: 0 6px; border: 0; border-radius: 4px; background: transparent; color: var(--halo-ink-2); font: inherit; font-family: var(--dt-font-mono, monospace); font-size: 9px; cursor: pointer; transition: background-color 120ms ease, color 120ms ease; }
.halo-zoomset button[data-on="true"] { background: color-mix(in oklab, var(--halo-tint) 26%, transparent); color: var(--halo-ink); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--halo-tint) 38%, transparent); }
.halo-zoomset button:hover { color: var(--halo-ink-2); }
.halo-screen-max { flex: none; display: grid; place-items: center; width: 20px; height: 20px; border: 0; border-radius: 5px; background: transparent; color: var(--halo-ink-4); cursor: pointer; }
.halo-screen-max:hover { color: var(--halo-ink-2); background: color-mix(in oklab, var(--halo-ink) 7%, transparent); }

.halo-screen-stage {
  position: relative;
  flex: 1;
  min-height: 0;
  border-radius: 11px;
  overflow: hidden;
  background: #060607;
  border: 1px solid color-mix(in oklab, var(--halo-ink) 14%, transparent);
  box-shadow: 0 18px 40px -26px rgba(0, 0, 0, 0.92), inset 0 0 0 1px rgba(0, 0, 0, 0.6);
}
.halo-screen-img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: contain; animation: halo-screen-in 260ms ease-out; }
.halo-screen-stage[data-phase="waking"] .halo-screen-img,
.halo-screen-stage[data-phase="paused"] .halo-screen-img { opacity: 0.34; }
.halo-screen-shade { position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 0 74px rgba(0, 0, 0, 0.55); }
.halo-screen-veil {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 20px;
  text-align: center;
  background: radial-gradient(82% 82% at 50% 44%, rgba(8, 8, 10, 0.52), rgba(8, 8, 10, 0.9));
}
.halo-screen-veil b { font-size: 12px; font-weight: 600; letter-spacing: -0.005em; color: #f2f2f4; }
.halo-screen-veil p { margin: 0; max-width: 36ch; font-size: 10.5px; line-height: 1.5; color: rgba(240, 240, 244, 0.56); }
.halo-screen-retry { margin-top: 5px; height: 24px; padding: 0 9px; border: 1px solid color-mix(in oklab, var(--halo-tint) 38%, transparent); border-radius: 6px; background: color-mix(in oklab, var(--halo-tint) 14%, transparent); color: #f2f2f4; font: inherit; font-size: 10px; cursor: pointer; }
.halo-screen-retry:hover { background: color-mix(in oklab, var(--halo-tint) 22%, transparent); }
.halo-screen-spinner { width: 18px; height: 18px; margin-bottom: 2px; border-radius: 50%; border: 2px solid color-mix(in oklab, var(--halo-tint) 24%, transparent); border-top-color: var(--halo-tint); animation: halo-spin 0.95s linear infinite; }
.halo-screen-stage[data-zoom="true"] { overflow: auto; cursor: zoom-out; scrollbar-width: thin; scrollbar-color: rgba(255,255,255,.2) transparent; }
.halo-screen-stage[data-zoom="true"]::-webkit-scrollbar { width: 10px; height: 10px; }
.halo-screen-stage[data-zoom="true"]::-webkit-scrollbar-thumb { background: rgba(255,255,255,.2); border-radius: 8px; border: 2px solid transparent; background-clip: padding-box; }
.halo-screen-stage[data-zoom="true"]::-webkit-scrollbar-corner { background: transparent; }
.halo-screen-stage[data-zoom="true"] .halo-screen-img { position: static; width: auto; height: auto; max-width: none; max-height: none; object-fit: none; }
.halo-screen-stage[data-zoom="true"] .halo-screen-shade,
.halo-screen-stage[data-zoom="true"] .halo-screen-hud { display: none; }
.halo-screen-stage[data-zoom="true"] .halo-screen-veil { display: none; }
.halo-screen-hud {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 10px 7px;
  background: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.66));
  font-family: var(--dt-font-mono, monospace);
  font-size: 9px;
  line-height: 1.2;
  color: rgba(255, 255, 255, 0.62);
  pointer-events: none;
}
.halo-screen-tool { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.halo-screen-fps { flex: none; color: rgba(255, 255, 255, 0.66); }

.halo-screen-foot { flex: none; display: flex; align-items: center; gap: 10px; margin-top: 1px; padding: 7px 16px 0 2px; border-top: 1px solid var(--halo-line); min-width: 0; }
.halo-switch { display: inline-flex; align-items: center; gap: 7px; min-width: 0; font-size: 9.75px; color: var(--halo-ink-2); cursor: pointer; }
.halo-switch input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.halo-switch i { position: relative; flex: none; width: 22px; height: 13px; border-radius: 99px; border: 1px solid color-mix(in oklab, var(--halo-ink) 13%, transparent); background: color-mix(in oklab, var(--halo-ink) 14%, transparent); transition: background-color 140ms ease, border-color 140ms ease; }
.halo-switch i::after { content: ""; position: absolute; top: 1.5px; left: 1.5px; width: 8px; height: 8px; border-radius: 50%; background: var(--halo-ink-3); transition: transform 140ms ease, background-color 140ms ease; }
.halo-switch input:checked + i { background: color-mix(in oklab, var(--ui-green, #6bd586) 26%, transparent); border-color: color-mix(in oklab, var(--ui-green, #6bd586) 34%, transparent); }
.halo-switch input:checked + i::after { transform: translateX(9px); background: var(--ui-green, #6bd586); }
.halo-switch span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.halo-screen-note { flex: none; margin-left: auto; font-family: var(--dt-font-mono, monospace); font-size: 9.5px; color: var(--halo-ink-2); }
.halo-card[data-narrow="true"] .halo-screen-note { display: none; }

/* ── terminal output ────────────────────────────────────────────────────── */
.halo-console { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 7px; padding: 9px 10px 8px; }
.halo-console-bar { flex: none; display: flex; align-items: center; gap: 8px; height: 22px; padding: 0 2px; min-width: 0; }
.halo-console-title { display: inline-flex; align-items: center; gap: 6px; font-size: 10.75px; font-weight: 550; color: var(--halo-ink-2); white-space: nowrap; }
.halo-console-title svg { color: var(--halo-tint); opacity: 0.9; }
.halo-console-state { display: inline-flex; align-items: center; gap: 5px; font-family: var(--dt-font-mono, monospace); font-size: 8.75px; color: var(--halo-ink-4); white-space: nowrap; }
.halo-console-state i { width: 4px; height: 4px; border-radius: 50%; background: var(--halo-ink-4); }
.halo-console-state[data-live="true"] { color: var(--halo-ink-3); }
.halo-console-state[data-live="true"] i { background: var(--ui-green, #6bd586); box-shadow: 0 0 0 3px color-mix(in oklab, var(--ui-green, #6bd586) 13%, transparent); animation: halo-pulse 1.9s ease-in-out infinite; }
.halo-console-spacer { flex: 1; }
.halo-console-btn { flex: none; height: 20px; padding: 0 6px; border: 1px solid var(--halo-line); border-radius: 5px; background: color-mix(in oklab, var(--halo-ink) 2%, transparent); color: var(--halo-ink-2); font: inherit; font-size: 9px; cursor: pointer; }
.halo-console-btn:hover { color: var(--halo-ink); background: color-mix(in oklab, var(--halo-ink) 6%, transparent); border-color: var(--halo-line-strong); }
.halo-console-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 9px 10px 10px;
  border: 1px solid var(--halo-line);
  border-radius: 9px;
  background: color-mix(in oklab, var(--ui-base, #111) 62%, transparent);
  font-family: var(--dt-font-mono, monospace);
  font-size: 10.25px;
  line-height: 1.55;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--halo-ink) 16%, transparent) transparent;
  overscroll-behavior: contain;
}
.halo-console-scroll::-webkit-scrollbar { width: 8px; }
.halo-console-scroll::-webkit-scrollbar-thumb { background: color-mix(in oklab, var(--halo-ink) 14%, transparent); border-radius: 8px; border: 2px solid transparent; background-clip: padding-box; }
.halo-console-block { margin: 0 0 9px; }
.halo-console-proc { display: flex; align-items: center; gap: 5px; margin-bottom: 3px; font-size: 9px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--halo-tint); opacity: 0.85; }
.halo-console-proc i { width: 4px; height: 4px; border-radius: 50%; background: currentColor; flex: none; }
.halo-console-line { margin: 0; font: inherit; color: var(--halo-ink-2); white-space: pre-wrap; word-break: break-word; }
.halo-console-line[data-tone="ok"] { color: var(--ui-green, #6bd586); }
.halo-console-line[data-tone="bad"] { color: var(--ui-red, #f17471); }
.halo-console-line[data-tone="cmd"] { color: var(--halo-ink); }
.halo-console-empty { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; padding: 10px 20px; text-align: center; }
.halo-console-empty-icon { display: grid; place-items: center; width: 32px; height: 32px; margin-bottom: 3px; border: 1px solid var(--halo-line); border-radius: 9px; background: color-mix(in oklab, var(--halo-ink) 4%, transparent); color: var(--halo-ink-3); }
.halo-console-empty b { font-size: 11.5px; font-weight: 600; color: var(--halo-ink); }
.halo-console-empty p { margin: 0; max-width: 38ch; font-family: var(--dt-font-sans, system-ui, sans-serif); font-size: 10px; line-height: 1.5; color: var(--halo-ink-4); }
.halo-console-caret { display: flex; align-items: center; height: 10px; }
.halo-console-caret i { width: 6px; height: 10px; background: var(--halo-tint); opacity: 0.72; animation: halo-caret 1.1s steps(2, end) infinite; }
.halo-console-foot { flex: none; display: flex; align-items: center; gap: 8px; padding: 6px 16px 0 2px; border-top: 1px solid var(--halo-line); font-family: var(--dt-font-mono, monospace); font-size: 9.5px; color: var(--halo-ink-2); }
.halo-console-jump { position: absolute; right: 18px; bottom: 27px; height: 20px; padding: 0 8px; border: 1px solid var(--halo-line); border-radius: 99px; background: var(--halo-surface); color: var(--halo-ink-2); font: inherit; font-size: 9px; cursor: pointer; box-shadow: 0 6px 18px -8px #000; }
.halo-console-jump:hover { color: var(--halo-ink); border-color: var(--halo-line-strong); }

/* ── web preview ────────────────────────────────────────────────────────── */
.halo-preview { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; padding: 9px 10px 8px; }
.halo-preview-bar { flex: none; display: flex; align-items: center; gap: 5px; height: 30px; padding: 0 5px 0 9px; border: 1px solid var(--halo-line); border-radius: 8px; background: var(--halo-well); }
.halo-preview-globe { flex: none; color: var(--halo-ink-4); }
.halo-preview-input { flex: 1; min-width: 0; height: 100%; border: 0; background: transparent; color: var(--halo-ink); font: inherit; font-size: 10.75px; outline: none; }
.halo-preview-input::placeholder { color: var(--halo-ink-3); }
.halo-preview-open { flex: none; height: 22px; padding: 0 8px; border: 1px solid color-mix(in oklab, var(--halo-tint) 30%, transparent); border-radius: 6px; background: color-mix(in oklab, var(--halo-tint) 10%, transparent); color: var(--halo-ink); font: inherit; font-size: 9.75px; cursor: pointer; }
.halo-preview-open:hover { background: color-mix(in oklab, var(--halo-tint) 16%, transparent); }
.halo-preview-open:disabled { opacity: 0.4; cursor: default; }
.halo-preview-btn { flex: none; display: grid; place-items: center; width: 22px; height: 22px; border: 0; border-radius: 5px; background: transparent; color: var(--halo-ink-4); cursor: pointer; }
.halo-preview-btn:hover { color: var(--halo-ink-2); background: color-mix(in oklab, var(--halo-ink) 6%, transparent); }
.halo-preview-btn:disabled { opacity: 0.35; cursor: default; }
.halo-preview-stage { position: relative; flex: 1; min-height: 0; border: 1px solid var(--halo-line); border-radius: 10px; overflow: hidden; background: #0a0a0b; }
.halo-preview-stage::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; z-index: 2; height: 16px; background: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.4)); pointer-events: none; }
.halo-preview-frame { display: block; width: 100%; height: 100%; border: 0; background: #fff; }
.halo-preview-empty { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; padding: 24px 22px; text-align: center; background: radial-gradient(80% 70% at 50% 28%, color-mix(in oklab, var(--halo-tint) 7%, transparent), transparent 66%); }
.halo-preview-empty-icon { display: grid; place-items: center; width: 38px; height: 38px; margin-bottom: 4px; border: 1px solid color-mix(in oklab, var(--halo-tint) 22%, transparent); border-radius: 11px; background: color-mix(in oklab, var(--halo-tint) 8%, transparent); color: var(--halo-tint); }
.halo-preview-empty b { font-size: 12px; font-weight: 600; color: var(--halo-ink); }
.halo-preview-empty p { margin: 0; max-width: 40ch; font-size: 10.5px; line-height: 1.55; color: var(--halo-ink-3); }
.halo-preview-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 5px; margin-top: 7px; }
.halo-preview-chips button { height: 22px; padding: 0 7px; border: 1px solid var(--halo-line); border-radius: 5px; background: color-mix(in oklab, var(--halo-ink) 3%, transparent); color: var(--halo-ink-3); font: inherit; font-size: 9.25px; cursor: pointer; }
.halo-preview-chips button:hover { border-color: color-mix(in oklab, var(--halo-tint) 40%, transparent); color: var(--halo-ink); }
.halo-preview-foot { flex: none; display: flex; align-items: center; gap: 10px; padding: 0 16px 0 2px; font-family: var(--dt-font-mono, monospace); font-size: 9.5px; color: var(--halo-ink-2); }
.halo-preview-foot .halo-preview-spacer { flex: 1; }
.halo-preview-foot button { border: 0; padding: 0; background: transparent; color: var(--halo-ink-2); font: inherit; font-family: inherit; font-size: inherit; cursor: pointer; text-decoration: underline; text-underline-offset: 2px; }
.halo-preview-foot button:hover { color: var(--halo-ink); }
.halo-preview-foot span:first-child { flex: none; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.halo-preview-foot span:last-child { flex: none; }

/* the screen arriving is the one moment the card is allowed to glow */
.halo-pop-ring {
  position: absolute;
  inset: -1px;
  z-index: 6;
  border-radius: inherit;
  pointer-events: none;
  box-shadow: 0 0 0 1px color-mix(in oklab, var(--halo-tint) 55%, transparent), 0 0 46px color-mix(in oklab, var(--halo-tint) 30%, transparent);
  animation: halo-pop 1.1s ease-out forwards;
}
.halo-dot[data-tone="live"] { background: var(--ui-green, #6bd586); box-shadow: 0 0 0 3px color-mix(in oklab, var(--ui-green, #6bd586) 15%, transparent); }

.halo-body[data-tab="screen"] > .halo-screen,
.halo-body[data-tab="console"] > .halo-console,
.halo-body[data-tab="preview"] > .halo-preview { animation: halo-tab-in 180ms ease-out both; }

@keyframes halo-pop { 0% { opacity: 0; transform: scale(0.99); } 18% { opacity: 0.95; } 100% { opacity: 0; transform: scale(1.012); } }
@keyframes halo-screen-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes halo-tab-in { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: none; } }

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


/* ── v2.1: quiet chrome + dockable surfaces ─────────────────────────────── */
.halo-card {
  --halo-tint: var(--dt-primary, var(--dt-primary-solid, var(--ui-accent, #5b8aff)));
  --halo-line: color-mix(in oklab, var(--ui-text-primary, #ededed) 10%, transparent);
  --halo-line-strong: color-mix(in oklab, var(--ui-text-primary, #ededed) 18%, transparent);
  --halo-ink: var(--dt-foreground, var(--ui-text-primary, #ededed));
  --halo-ink-2: var(--dt-muted-foreground, var(--ui-text-secondary, #b4b4b8));
  --halo-ink-3: color-mix(in oklab, var(--dt-muted-foreground, var(--ui-text-secondary, #b4b4b8)) 78%, transparent);
  --halo-ink-4: color-mix(in oklab, var(--dt-muted-foreground, var(--ui-text-secondary, #b4b4b8)) 52%, transparent);
  --halo-surface: color-mix(in oklab, var(--dt-card, var(--ui-bg-elevated, #1b1b1e)) 97%, transparent);
  --halo-well: color-mix(in oklab, var(--ui-bg-input, #232326) 82%, transparent);
  background-image:
    linear-gradient(180deg, color-mix(in oklab, var(--halo-ink) 4%, transparent), transparent 96px),
    radial-gradient(110% 52% at 0% 0%, color-mix(in oklab, var(--halo-tint) 7%, transparent), transparent 64%);
  box-shadow:
    0 28px 64px -30px color-mix(in oklab, var(--ui-base, #111) 30%, transparent),
    0 10px 26px -22px color-mix(in oklab, var(--ui-base, #111) 20%, transparent),
    0 0 0 1px color-mix(in oklab, var(--halo-tint) 8%, transparent),
    inset 0 1px 0 color-mix(in oklab, var(--halo-ink) 7%, transparent);
}
.halo-head { height: 48px; min-height: 48px; padding: 0 8px 0 12px; gap: 9px; }
.halo-actions { gap: 1px; margin-left: 2px; padding-left: 0; border-left: 0; }
.halo-act { width: 26px; height: 26px; border-radius: 6px; }
.halo-act[data-on="true"] { background: color-mix(in oklab, var(--halo-ink) 5%, transparent); }
.halo-orb { width: 28px; height: 28px; }
.halo-id { gap: 1px; }
.halo-name { font-size: 12.5px; font-weight: 600; letter-spacing: -0.006em; }
.halo-status { gap: 5px; font-size: 10.5px; }
.halo-status-text { color: var(--halo-ink-3); }
.halo-dot { width: 4px; height: 4px; }
.halo-elapsed { font-size: 9.5px; color: var(--halo-ink-3); }
.halo-sweep { top: 47px; }
.halo-dragpill { top: 3px; opacity: .45; }

.halo-tabs { height: 32px; min-height: 32px; padding: 0 6px; gap: 1px; }
.halo-tab { height: 24px; padding: 0 7px; gap: 5px; border: 0; border-radius: 6px; font-size: 10px; color: var(--halo-ink-3); }
.halo-tab:hover { color: var(--halo-ink); background: color-mix(in oklab, var(--halo-ink) 4%, transparent); }
.halo-tab[data-on="true"] {
  color: var(--halo-ink);
  font-weight: 600;
  background: color-mix(in oklab, var(--halo-ink) 5%, transparent);
  border-color: transparent;
  box-shadow: none;
}
.halo-tab[data-on="true"] svg { color: var(--halo-tint); }
.halo-tab svg { opacity: .78; }
.halo-card[data-narrow="true"] .halo-tab { gap: 4px; padding: 0 5px; font-size: 9.25px; }
.halo-card[data-narrow="true"] .halo-tab svg { width: 11px; height: 11px; }

.halo-act:focus-visible,
.halo-tab:focus-visible,
.halo-menu-item:focus-visible,
.halo-seg button:focus-visible,
.halo-menu-check input:focus-visible,
.halo-docs-pick:focus-visible,
.halo-docs-web:focus-visible,
.halo-rail:focus-visible,
.halo-monitor-expand:focus-visible {
  outline: 2px solid color-mix(in oklab, var(--halo-tint) 55%, transparent);
  outline-offset: 1px;
}

/* ── menu ───────────────────────────────────────────────────────────────── */
.halo-menu {
  position: absolute;
  top: 44px;
  right: 7px;
  z-index: 12;
  width: 224px;
  padding: 5px;
  display: flex;
  flex-direction: column;
  gap: 1px;
  border: 1px solid var(--halo-line);
  border-radius: 11px;
  background: color-mix(in oklab, var(--halo-surface) 98%, transparent);
  box-shadow: 0 22px 48px -26px color-mix(in oklab, var(--ui-base, #111) 42%, transparent), 0 4px 12px -8px color-mix(in oklab, var(--ui-base, #111) 25%, transparent);
  animation: halo-menu-in 130ms ease-out both;
}
@keyframes halo-menu-in { from { opacity: 0; transform: translateY(-3px) scale(.99); } to { opacity: 1; transform: none; } }
.halo-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 28px;
  padding: 0 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--halo-ink-2);
  font: inherit;
  font-size: 10.75px;
  text-align: left;
  cursor: pointer;
}
.halo-menu-item:hover { color: var(--halo-ink); background: color-mix(in oklab, var(--halo-ink) 5%, transparent); }
.halo-menu-item svg { flex: none; color: var(--halo-ink-3); }
.halo-menu-sep { height: 1px; margin: 4px 5px; background: var(--halo-line); }
.halo-menu-label { padding: 5px 8px 3px; font-size: 8.5px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: var(--halo-ink-4); }
.halo-seg { display: flex; gap: 2px; padding: 2px; border: 1px solid var(--halo-line); border-radius: 7px; background: color-mix(in oklab, var(--halo-ink) 3%, transparent); }
.halo-seg button { flex: 1; height: 22px; border: 0; border-radius: 5px; background: transparent; color: var(--halo-ink-3); font: inherit; font-size: 9.75px; cursor: pointer; }
.halo-seg button:hover { color: var(--halo-ink); }
.halo-seg button[data-on="true"] { background: color-mix(in oklab, var(--halo-ink) 7%, transparent); color: var(--halo-ink); font-weight: 600; }
.halo-menu-check { display: flex; align-items: center; gap: 7px; height: 26px; padding: 0 8px; color: var(--halo-ink-2); font-size: 10.75px; cursor: pointer; }
.halo-menu-check input { width: 12px; height: 12px; margin: 0; accent-color: var(--halo-tint); }
.halo-menu-stamp { margin-top: 4px; padding: 5px 8px 3px; border-top: 1px solid var(--halo-line); font-family: var(--dt-font-mono, monospace); font-size: 8.5px; color: var(--halo-ink-4); }

/* ── mini computer (collapsed monitor) ──────────────────────────────────── */
.halo-card[data-compact-style="monitor"] { padding: 8px 10px 0; border-radius: 16px; }
.halo-card[data-compact-style="monitor"] .halo-head { height: 100%; min-height: 100%; padding: 0; display: block; cursor: pointer; }
.halo-monitor { height: 100%; display: flex; flex-direction: column; }
.halo-monitor-screen {
  position: relative;
  height: 114px;
  flex: none;
  overflow: hidden;
  border-radius: 8px;
  background: radial-gradient(120% 90% at 50% 0%, #1b1b21, #08080a 74%);
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, .07),
    inset 0 0 28px rgba(0, 0, 0, .65),
    0 1px 0 rgba(255, 255, 255, .05);
}
.halo-monitor-screen[data-busy="true"] { box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--halo-tint) 35%, transparent), inset 0 0 28px rgba(0, 0, 0, .65), 0 0 22px -6px color-mix(in oklab, var(--halo-tint) 25%, transparent); }
.halo-monitor-frame { width: 100%; height: 100%; display: block; object-fit: cover; filter: saturate(.92) contrast(1.03); }
.halo-monitor-boot { display: grid; place-items: center; height: 100%; }
.halo-monitor-glare { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(145deg, rgba(255,255,255,.11), transparent 34%); }
.halo-monitor-badge {
  position: absolute;
  top: 6px;
  left: 6px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 5px;
  border-radius: 99px;
  background: rgba(8, 8, 10, .62);
  color: #f4f4f5;
  font-family: var(--dt-font-mono, monospace);
  font-size: 7.25px;
  font-weight: 600;
  letter-spacing: .08em;
  text-transform: uppercase;
}
.halo-monitor-badge i { width: 4px; height: 4px; border-radius: 50%; }
.halo-monitor-badge i[data-tone="working"] { background: var(--halo-tint); animation: halo-pulse 1.4s ease-in-out infinite; }
.halo-monitor-badge i[data-tone="screen"] { background: #6bd586; }
.halo-monitor-badge i[data-tone="ready"] { background: #9a9aa2; }
.halo-monitor-progress { position: absolute; left: 8px; right: 8px; bottom: 6px; height: 2px; overflow: hidden; border-radius: 2px; background: rgba(255,255,255,.12); }
.halo-monitor-progress::after { content: ""; position: absolute; top: 0; bottom: 0; width: 40%; border-radius: 2px; background: var(--halo-tint); animation: halo-sweep 1.4s ease-in-out infinite; }
.halo-monitor-chin { display: flex; align-items: center; gap: 6px; height: 26px; padding: 0 2px; }
.halo-monitor-cam { width: 3px; height: 3px; flex: none; border-radius: 50%; background: var(--halo-ink-4); }
.halo-monitor-name { flex: none; max-width: 64px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10.5px; font-weight: 600; color: var(--halo-ink); }
.halo-monitor-status { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 9.25px; color: var(--halo-ink-3); }
.halo-monitor-expand {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  flex: none;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--halo-ink-3);
  opacity: 0;
  transform: translateY(2px);
  transition: opacity 120ms ease, transform 120ms ease, background-color 120ms ease;
  cursor: pointer;
}
.halo-card:hover .halo-monitor-expand { opacity: 1; transform: none; }
.halo-monitor-expand:hover { background: color-mix(in oklab, var(--halo-ink) 1%, transparent); color: var(--halo-ink); }
.halo-monitor-neck { width: 7px; height: 5px; margin: auto auto 0; border-radius: 0 0 3px 3px; background: color-mix(in oklab, var(--halo-ink) 12%, transparent); }
.halo-monitor-base { width: 62px; height: 4px; flex: none; margin: 0 auto; border-radius: 99px; background: color-mix(in oklab, var(--halo-ink) 16%, transparent); box-shadow: 0 1px 0 color-mix(in oklab, var(--halo-ink) 5%, transparent); }

/* ── side rail (docked) ──────────────────────────────────────────────────── */
.halo-card[data-compact-style="rail"] { padding: 0; border-right: 0; border-radius: 12px 0 0 12px; }
.halo-card[data-compact-style="rail"] .halo-head { height: 100%; min-height: 100%; padding: 0; display: block; cursor: pointer; }
.halo-rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 100%;
  height: 100%;
  padding: 8px 0 6px;
  border: 0;
  background: transparent;
  color: var(--halo-ink);
  font: inherit;
  cursor: pointer;
}
.halo-rail:hover { background: color-mix(in oklab, var(--halo-tint) 5%, transparent); }
.halo-rail-orb { display: grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; }
.halo-rail-label { writing-mode: vertical-rl; font-family: var(--dt-font-mono, monospace); font-size: 6.5px; font-weight: 600; letter-spacing: .22em; color: var(--halo-ink-3); }
.halo-rail-screen { position: relative; display: grid; place-items: center; width: 30px; height: 20px; overflow: hidden; border-radius: 3px; background: #0b0b0e; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }
.halo-rail-screen img { width: 100%; height: 100%; object-fit: cover; }
.halo-rail-screen i { width: 9px; height: 1px; border-radius: 1px; background: rgba(255,255,255,.18); }
.halo-rail-screen[data-busy="true"] { box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--halo-tint) 42%, transparent), 0 0 12px -4px color-mix(in oklab, var(--halo-tint) 40%, transparent); }
.halo-rail-state { display: flex; align-items: center; gap: 3px; }
.halo-rail-state i { width: 4px; height: 4px; border-radius: 50%; }
.halo-rail-state i[data-tone="busy"] { background: var(--halo-tint); animation: halo-pulse 1.6s ease-in-out infinite; }
.halo-rail-state i[data-tone="idle"] { background: #6bd586; }
.halo-rail-state span { display: none; }
.halo-rail-open { display: grid; place-items: center; margin-top: auto; width: 18px; height: 18px; border-radius: 5px; color: var(--halo-ink-4); }
.halo-rail:hover .halo-rail-open { color: var(--halo-tint); background: color-mix(in oklab, var(--halo-tint) 8%, transparent); }

/* ── docs / local document viewer ────────────────────────────────────────── */
.halo-pane { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.halo-pane[hidden] { display: none !important; }
.halo-pane > .halo-preview, .halo-pane > .halo-docs { flex: 1; min-height: 0; }
.halo-docs { position: relative; display: flex; flex-direction: column; min-height: 0; }
.halo-docs-bar { display: flex; align-items: center; gap: 7px; height: 38px; min-height: 38px; padding: 0 10px; border-bottom: 1px solid var(--halo-line); }
.halo-docs-file { display: flex; align-items: center; gap: 5px; min-width: 0; color: var(--halo-ink-2); font-size: 10px; }
.halo-docs-file svg { flex: none; color: var(--halo-ink-3); }
.halo-docs-file b { max-width: 145px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; color: var(--halo-ink); }
.halo-docs-file span { color: var(--halo-ink-4); font-family: var(--dt-font-mono, monospace); font-size: 8.5px; }
.halo-docs-spacer { flex: 1; }
.halo-docs-seg { display: flex; gap: 1px; padding: 2px; border: 1px solid var(--halo-line); border-radius: 6px; }
.halo-docs-seg button { height: 19px; padding: 0 6px; border: 0; border-radius: 4px; background: transparent; color: var(--halo-ink-3); font: inherit; font-size: 9px; cursor: pointer; }
.halo-docs-seg button[data-on="true"] { background: color-mix(in oklab, var(--halo-ink) 6%, transparent); color: var(--halo-ink); }
.halo-docs-scroll { flex: 1; min-height: 0; overflow: auto; padding: 14px 18px 20px; color: var(--halo-ink-2); font-size: 11.5px; line-height: 1.62; }
.halo-docs-scroll .halo-md { color: var(--halo-ink-2); }
.halo-docs-scroll .halo-md h1, .halo-docs-scroll .halo-md h2, .halo-docs-scroll .halo-md h3, .halo-docs-scroll .halo-md h4 { color: var(--halo-ink); letter-spacing: -.01em; }
.halo-docs-scroll .halo-md h1 { font-size: 1.34em; }
.halo-docs-scroll .halo-md h2 { font-size: 1.14em; }
.halo-docs-scroll .halo-md a { color: var(--halo-tint); text-decoration: none; }
.halo-docs-scroll .halo-md a:hover { text-decoration: underline; }
.halo-docs-source { margin: 0; font-family: var(--dt-font-mono, monospace); font-size: 9.75px; line-height: 1.65; color: var(--halo-ink-2); white-space: pre-wrap; overflow-wrap: anywhere; }
.halo-docs-foot { display: flex; align-items: center; gap: 8px; height: 24px; min-height: 24px; padding: 0 10px; border-top: 1px solid var(--halo-line); color: var(--halo-ink-4); font-size: 8.5px; font-family: var(--dt-font-mono, monospace); }
.halo-docs-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0; max-width: 300px; margin: auto; padding: 20px; text-align: center; }
.halo-docs-empty-icon { display: grid; place-items: center; width: 36px; height: 36px; margin-bottom: 10px; border-radius: 10px; border: 1px solid var(--halo-line); background: color-mix(in oklab, var(--halo-ink) 3%, transparent); color: var(--halo-ink-3); }
.halo-docs-empty b { color: var(--halo-ink); font-size: 12px; font-weight: 600; }
.halo-docs-empty p { margin: 5px 0 12px; color: var(--halo-ink-3); font-size: 10.5px; line-height: 1.55; }
.halo-docs-pick { height: 26px; padding: 0 12px; border: 1px solid color-mix(in oklab, var(--halo-tint) 30%, transparent); border-radius: 7px; background: color-mix(in oklab, var(--halo-tint) 9%, transparent); color: var(--halo-ink); font: inherit; font-size: 10px; font-weight: 600; cursor: pointer; }
.halo-docs-pick:hover { border-color: color-mix(in oklab, var(--halo-tint) 52%, transparent); background: color-mix(in oklab, var(--halo-tint) 13%, transparent); }
.halo-docs-hint { margin-top: 7px; font-family: var(--dt-font-mono, monospace); font-size: 8px; color: var(--halo-ink-4); }
.halo-docs-web { margin-top: 12px; border: 0; background: transparent; color: var(--halo-ink-4); font: inherit; font-size: 9px; text-decoration: underline; text-underline-offset: 2px; cursor: pointer; }
.halo-docs-web:hover { color: var(--halo-ink-2); }
.halo-docs-error { position: absolute; left: 10px; right: 10px; bottom: 28px; padding: 5px 7px; border-radius: 5px; background: color-mix(in oklab, var(--ui-red, #cf2d56) 10%, transparent); color: var(--ui-red, #cf2d56); font-size: 9px; }
.halo-docs-drop { position: absolute; inset: 8px; display: grid; place-items: center; border: 1px dashed color-mix(in oklab, var(--halo-tint) 55%, transparent); border-radius: 10px; background: color-mix(in oklab, var(--halo-surface) 88%, transparent); color: var(--halo-tint); font-size: 10px; font-weight: 600; pointer-events: none; }

/* ── inline video + picture in picture ───────────────────────────────────── */
.halo-video-wrap { position: relative; flex: 1; min-height: 0; display: grid; place-items: center; background: #070709; }
.halo-video { width: 100%; height: 100%; display: block; object-fit: contain; background: #000; }
.halo-video-badge { position: absolute; top: 9px; left: 9px; display: inline-flex; align-items: center; gap: 4px; padding: 3px 6px; border-radius: 4px; background: rgba(6,6,8,.66); color: #f2f2f4; font-family: var(--dt-font-mono, monospace); font-size: 8px; letter-spacing: .08em; text-transform: uppercase; }
.halo-preview-live { display: inline-flex; align-items: center; gap: 4px; color: var(--ui-green, #0f6d4a); font-family: var(--dt-font-mono, monospace); font-size: 8px; }
.halo-preview-live::before { content: ""; width: 4px; height: 4px; border-radius: 50%; background: currentColor; }


/* ── v2.1 polish pass: stand, dock, docs reading surface ─────────────────── */
.halo-monitor-neck {
  width: 14px;
  height: 8px;
  margin: 6px auto 0;
  border-radius: 0 0 4px 4px;
  background: linear-gradient(180deg, color-mix(in oklab, var(--halo-ink) 20%, transparent), color-mix(in oklab, var(--halo-ink) 9%, transparent));
  clip-path: polygon(30% 0, 70% 0, 100% 100%, 0 100%);
}
.halo-monitor-base {
  width: 60px;
  height: 5px;
  margin: 0 auto;
  border-radius: 99px;
  background: linear-gradient(180deg, color-mix(in oklab, var(--halo-ink) 20%, transparent), color-mix(in oklab, var(--halo-ink) 10%, transparent));
  box-shadow: 0 2px 5px -2px color-mix(in oklab, var(--ui-base, #111) 45%, transparent), inset 0 1px 0 color-mix(in oklab, var(--halo-ink) 10%, transparent);
}

.halo-rail { gap: 7px; padding: 10px 5px 8px; align-items: center; }
.halo-rail-orb { width: 26px; height: 26px; }
.halo-rail-name { max-width: 52px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--halo-ink); font-size: 9.25px; font-weight: 650; letter-spacing: -.01em; }
.halo-rail-kicker { margin-top: -4px; font-family: var(--dt-font-mono, monospace); font-size: 6.5px; font-weight: 600; letter-spacing: .18em; text-transform: uppercase; color: var(--halo-ink-4); }
.halo-rail-screen { width: 48px; height: 30px; border-radius: 4px; }
.halo-rail-state { gap: 4px; margin-top: 1px; }
.halo-rail-state span { display: inline; color: var(--halo-ink-3); font-family: var(--dt-font-mono, monospace); font-size: 6.75px; letter-spacing: .05em; text-transform: uppercase; }
.halo-rail-open { width: 20px; height: 20px; border: 1px solid var(--halo-line); border-radius: 6px; background: color-mix(in oklab, var(--halo-ink) 3%, transparent); }

.halo-docs-clear { height: 19px; padding: 0 6px; border: 0; border-radius: 4px; background: transparent; color: var(--halo-ink-4); font: inherit; font-size: 8.5px; cursor: pointer; }
.halo-docs-clear:hover { color: var(--halo-ink); background: color-mix(in oklab, var(--halo-ink) 5%, transparent); }
.halo-docs { isolation: isolate; }
.halo-docs[data-doc="true"]::after { content: ""; position: absolute; left: 0; right: 0; bottom: 24px; height: 20px; background: linear-gradient(180deg, transparent, color-mix(in oklab, var(--halo-surface) 92%, transparent)); pointer-events: none; z-index: 2; }
.halo-docs-scroll { scrollbar-width: thin; scrollbar-color: color-mix(in oklab, var(--halo-ink) 22%, transparent) transparent; }
.halo-docs-scroll::-webkit-scrollbar { width: 7px; }
.halo-docs-scroll::-webkit-scrollbar-track { background: transparent; }
.halo-docs-scroll::-webkit-scrollbar-thumb { border-radius: 99px; background: color-mix(in oklab, var(--halo-ink) 20%, transparent); }
.halo-docs-scroll::-webkit-scrollbar-thumb:hover { background: color-mix(in oklab, var(--halo-ink) 32%, transparent); }
.halo-docs-body { max-width: 70ch; margin: 0 auto; }
.halo-docs-body > .halo-md:first-child { margin-top: 0; }
.halo-doc-table-wrap { width: 100%; margin: 8px 0 12px; overflow-x: auto; border: 1px solid var(--halo-line); border-radius: 8px; }
.halo-doc-table { width: 100%; border-collapse: collapse; font-size: 10px; line-height: 1.45; color: var(--halo-ink-2); }
.halo-doc-table th { padding: 6px 9px; border-bottom: 1px solid var(--halo-line); background: color-mix(in oklab, var(--halo-ink) 3%, transparent); color: var(--halo-ink); font-size: 8.5px; font-weight: 650; letter-spacing: .07em; text-transform: uppercase; text-align: left; white-space: nowrap; }
.halo-doc-table td { padding: 6px 9px; border-bottom: 1px solid color-mix(in oklab, var(--halo-ink) 6%, transparent); vertical-align: top; }
.halo-doc-table tbody tr:last-child td { border-bottom: 0; }
.halo-doc-table tbody tr:hover td { background: color-mix(in oklab, var(--halo-tint) 3%, transparent); }

/* The resize affordance is on hover; at rest the footer stays quiet. */
.halo-grip[data-edge="se"]::after { opacity: 0; transition: opacity 140ms ease; }
.halo-card:hover .halo-grip[data-edge="se"]::after { opacity: .55; }
.halo-menu { width: 232px; }


/* ── v2.1 final contrast + affordances ───────────────────────────────────── */
.halo-card {
  --halo-line: color-mix(in oklab, var(--ui-text-primary, #ededed) 12%, transparent);
  --halo-line-strong: color-mix(in oklab, var(--ui-text-primary, #ededed) 21%, transparent);
  --halo-surface: var(--dt-card, var(--ui-bg-elevated, #1b1b1e));
  background-color: var(--halo-surface);
  border-color: var(--halo-line);
  box-shadow:
    0 36px 84px -30px color-mix(in oklab, var(--ui-base, #111) 42%, transparent),
    0 12px 30px -22px color-mix(in oklab, var(--ui-base, #111) 28%, transparent),
    0 0 0 1px color-mix(in oklab, var(--ui-base, #111) 6%, transparent),
    inset 0 1px 0 color-mix(in oklab, var(--halo-ink) 9%, transparent);
}
.halo-tab { color: var(--halo-ink-2); position: relative; }
.halo-tab[data-on="true"] { background: color-mix(in oklab, var(--halo-ink) 7%, transparent); color: var(--halo-ink); }
.halo-tab[data-on="true"]::after { content: ""; position: absolute; left: 7px; right: 7px; bottom: -4px; height: 2px; border-radius: 2px; background: var(--halo-tint); }
.halo-status, .halo-status-text { color: var(--halo-ink-2); }
.halo-dragpill { opacity: .64; }
.halo-grip[data-edge="se"]::after { opacity: .22; }
.halo-card:hover .halo-grip[data-edge="se"]::after { opacity: .58; }

.halo-monitor-neck { width: 16px; height: 8px; margin: 5px auto 0; background: linear-gradient(180deg, color-mix(in oklab, var(--halo-ink) 26%, transparent), color-mix(in oklab, var(--halo-ink) 12%, transparent)); }
.halo-monitor-base { width: 72px; height: 6px; background: linear-gradient(180deg, color-mix(in oklab, var(--halo-ink) 26%, transparent), color-mix(in oklab, var(--halo-ink) 12%, transparent)); }

.halo-rail { gap: 8px; padding: 10px 6px 8px; }
.halo-rail-name { max-width: 60px; font-size: 9.5px; }
.halo-rail-screen { width: 54px; height: 36px; }
.halo-rail-screen svg { color: var(--halo-ink-3); opacity: .8; }
.halo-rail-state { margin-top: 0; }
.halo-rail-state span { color: var(--halo-ink-2); font-size: 7.25px; letter-spacing: .06em; }
.halo-rail-open { width: 21px; height: 21px; }

.halo-docs-clear { height: 20px; padding: 0 7px; border-radius: 5px; color: var(--halo-ink-3); font: inherit; font-size: 8.75px; cursor: pointer; }
.halo-docs-clear:hover { color: var(--halo-ink); background: color-mix(in oklab, var(--halo-ink) 6%, transparent); }
.halo-docs-more {
  position: absolute;
  right: 12px;
  bottom: 30px;
  z-index: 4;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 22px;
  padding: 0 8px;
  border: 1px solid var(--halo-line);
  border-radius: 99px;
  background: color-mix(in oklab, var(--halo-surface) 92%, transparent);
  box-shadow: 0 4px 12px -6px color-mix(in oklab, var(--ui-base, #111) 35%, transparent);
  color: var(--halo-ink-2);
  font-family: var(--dt-font-mono, monospace);
  font-size: 8.5px;
  cursor: pointer;
}
.halo-docs-more:hover { border-color: color-mix(in oklab, var(--halo-tint) 40%, transparent); color: var(--halo-ink); }


/* Docked rail: just the bot, its state, and a way back. */
.halo-rail { gap: 9px; padding: 12px 6px 8px; }
.halo-rail-name { max-width: 52px; font-size: 10px; }
.halo-rail-state { margin-top: 0; gap: 4px; }
.halo-rail-state span { text-transform: none; font-family: var(--dt-font-sans, inherit); font-size: 8.5px; letter-spacing: .01em; color: var(--halo-ink-2); }
.halo-rail-open { width: 22px; height: 22px; }
.halo-grip[data-edge="se"]::after { opacity: .38; }
.halo-card:hover .halo-grip[data-edge="se"]::after { opacity: .7; }


.halo-preview-pip { width: auto; padding: 0 6px; display: inline-flex; gap: 3px; font-family: var(--dt-font-mono, monospace); font-size: 8.5px; }
.halo-preview-pip[data-on="true"] { color: var(--halo-tint); background: color-mix(in oklab, var(--halo-tint) 10%, transparent); }
.halo-md p, .halo-md li { text-wrap: pretty; }
.halo-docs-scroll { overflow-y: scroll; scrollbar-gutter: stable; }


.halo-card[data-compact-style="rail"] { border-left: 2px solid color-mix(in oklab, var(--halo-tint) 26%, transparent); }
.halo-seg button[data-on="true"] { background: color-mix(in oklab, var(--halo-tint) 10%, transparent); color: var(--halo-ink); }


/* ── edge peek + drag-to-dock ───────────────────────────────────────────── */
.halo-card[data-compact-style="peek"] {
  border-left: 2px solid color-mix(in oklab, var(--halo-tint) 30%, transparent);
  transform: translateX(calc(100% - 22px));
  transition: transform 190ms cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 180ms ease, border-color 180ms ease;
}
.halo-card[data-compact-style="peek"][data-dock-side="left"] {
  border-left: 0;
  border-right: 2px solid color-mix(in oklab, var(--halo-tint) 30%, transparent);
  border-radius: 0 12px 12px 0;
  transform: translateX(calc(-100% + 22px));
}
.halo-card[data-compact-style="peek"]:hover,
.halo-card[data-compact-style="peek"]:focus-within {
  transform: translateX(0);
}
.halo-card[data-compact-style="rail"][data-dock-side="left"] {
  border-left: 1px solid var(--halo-line);
  border-right: 2px solid color-mix(in oklab, var(--halo-tint) 26%, transparent);
  border-radius: 0 12px 12px 0;
}
.halo-peek-grip {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 4;
  width: 22px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  pointer-events: none;
  transition: opacity 120ms ease;
}
.halo-card[data-dock-side="left"] .halo-peek-grip { left: auto; right: 0; }
.halo-peek-grip::before {
  content: "";
  width: 2px;
  height: 8px;
  border-radius: 2px;
  background: color-mix(in oklab, var(--halo-tint) 62%, transparent);
}
.halo-peek-avatar { display: grid; place-items: center; width: 14px; height: 14px; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 1px color-mix(in oklab, var(--halo-ink) 12%, transparent); }
.halo-peek-avatar > * { width: 100%; height: 100%; }
.halo-peek-grip i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
}
.halo-peek-grip i[data-tone="busy"] {
  background: var(--halo-tint);
  box-shadow: 0 0 0 3px color-mix(in oklab, var(--halo-tint) 15%, transparent);
  animation: halo-pulse 1.7s ease-in-out infinite;
}
.halo-peek-grip i[data-tone="idle"] { background: var(--ui-green, #0f6d4a); }
.halo-peek-arrow { color: var(--halo-ink-4); }
.halo-card[data-compact-style="peek"]:hover .halo-peek-grip,
.halo-card[data-compact-style="peek"]:focus-within .halo-peek-grip { opacity: 0; }

.halo-dock-hint {
  position: absolute;
  top: 18%;
  bottom: 18%;
  width: 14px;
  z-index: 20;
  border: 1px solid color-mix(in oklab, var(--halo-tint) 65%, transparent);
  border-radius: 8px;
  background: linear-gradient(180deg, color-mix(in oklab, var(--halo-tint) 78%, transparent), color-mix(in oklab, var(--halo-tint) 48%, transparent));
  box-shadow: 0 0 32px color-mix(in oklab, var(--halo-tint) 50%, transparent), inset 0 1px 0 rgba(255,255,255,.35);
  pointer-events: none;
  animation: halo-dock-pulse 1.15s ease-in-out infinite;
}
.halo-dock-hint::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 5px;
  height: 5px;
  border-top: 2px solid #fff;
  border-right: 2px solid #fff;
  transform: translate(-50%, -50%) rotate(45deg);
}
.halo-dock-hint[data-side="left"]::before { transform: translate(-50%, -50%) rotate(-135deg); }
.halo-dock-hint::after {
  content: "DOCK";
  position: absolute;
  top: -22px;
  left: 50%;
  transform: translateX(-50%);
  padding: 2px 5px;
  border-radius: 4px;
  background: var(--halo-tint);
  color: var(--dt-primary-solid-foreground, #fff);
  font-family: var(--dt-font-mono, monospace);
  font-size: 7px;
  font-weight: 700;
  letter-spacing: .08em;
  white-space: nowrap;
}
.halo-dock-hint[data-side="right"] { right: 0; }
.halo-dock-hint[data-side="left"] { left: 0; }
@keyframes halo-dock-pulse { 0%, 100% { opacity: .45; } 50% { opacity: 1; } }

@media (prefers-reduced-motion: reduce) {
  .halo-card[data-compact-style="peek"] { transition: none !important; }
  .halo-dock-hint { animation: none !important; opacity: 1; }
}








/* Peek at rest shows only the avatar + live dot; sliding out reveals the rail. */
.halo-card[data-compact-style="peek"] .halo-rail-orb,
.halo-card[data-compact-style="peek"] .halo-rail-name,
.halo-card[data-compact-style="peek"] .halo-rail-state,
.halo-card[data-compact-style="peek"] .halo-rail-open {
  opacity: 0;
  transition: opacity 120ms ease;
}
.halo-card[data-compact-style="peek"]:hover .halo-rail-orb,
.halo-card[data-compact-style="peek"]:hover .halo-rail-name,
.halo-card[data-compact-style="peek"]:hover .halo-rail-state,
.halo-card[data-compact-style="peek"]:hover .halo-rail-open,
.halo-card[data-compact-style="peek"]:focus-within .halo-rail-orb,
.halo-card[data-compact-style="peek"]:focus-within .halo-rail-name,
.halo-card[data-compact-style="peek"]:focus-within .halo-rail-state,
.halo-card[data-compact-style="peek"]:focus-within .halo-rail-open {
  opacity: 1;
}
.halo-card[data-compact-style="peek"] .halo-peek-grip { opacity: 1; }
.halo-card[data-compact-style="peek"]:hover .halo-peek-grip,
.halo-card[data-compact-style="peek"]:focus-within .halo-peek-grip { opacity: 0; }
.halo-peek-grip i { width: 6px; height: 6px; box-shadow: 0 0 0 2px var(--halo-surface); }

@media (prefers-reduced-motion: reduce) {

  .halo-card, .halo-msg, .halo-pop-ring, .halo-body[data-tab] > * { animation: none !important; }
  .halo-card[data-anim="true"] { transition: none !important; }
  .halo-orb::after, .halo-dot, .halo-sweep::after, .halo-spin, .halo-thinking .halo-dots i,
  .halo-caret, .halo-wave i, .halo-skeleton i, .halo-empty-orb::after, .halo-screen-img, .halo-screen-spinner, .halo-tab-dot { animation: none !important; }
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
