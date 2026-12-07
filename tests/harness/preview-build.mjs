/** Build one self-contained HTML preview (bundle + fonts + avatar sheet). */

import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(dir, '../..')
const assets = path.join(dir, 'assets')
const b64 = async file => (await readFile(file)).toString('base64')

const fonts = {
  'OpenMono-Regular.woff2': await b64(path.join(assets, 'OpenMono-Regular.woff2')),
  'OpenMono-Medium.woff2': await b64(path.join(assets, 'OpenMono-Medium.woff2')),
  'OpenMono-SemiBold.woff2': await b64(path.join(assets, 'OpenMono-SemiBold.woff2')),
  'OpenMono-Bold.woff2': await b64(path.join(assets, 'OpenMono-Bold.woff2'))
}
const sheet = await b64(path.join(assets, 'agent-avatars-sheet.avif'))

let bundle = await readFile(path.join(dir, 'bundle.js'), 'utf8')
bundle = bundle.replace('url(./assets/agent-avatars-sheet.avif)', `url(data:image/avif;base64,${sheet})`)

// The screen tab's fixture points at /screen/frame-NN.jpg; inline them so the
// one-file preview shows the real captures instead of broken image icons.
for (let index = 1; index <= 12; index += 1) {
  const name = `frame-${String(index).padStart(2, '0')}.jpg`
  const key = `/screen/${name}`

  if (bundle.includes(key)) {
    const data = await b64(path.join(dir, 'screen', name))
    bundle = bundle.split(key).join(`data:image/jpeg;base64,${data}`)
  }
}

const fontCss = Object.entries(fonts)
  .map(
    ([file, data], index) => `@font-face{font-family:'OpenMono';font-style:normal;font-weight:${[400, 500, 600, 700][index]};font-display:swap;src:url(data:font/woff2;base64,${data}) format('woff2');}`
  )
  .join('\n')

const html = `<!doctype html>
<html data-theme="dark" lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Halo — floating bot station</title>
<style>
${fontCss}
:root {
  --titlebar-band-height: 0px;
  --dt-font-sans: 'OpenMono', 'Inter', system-ui, sans-serif;
  --dt-font-mono: 'OpenMono', ui-monospace, monospace;
  --dt-primary-solid: #5b8aff;
  --dt-primary-solid-foreground: #fcfcfc;
  --ui-accent: #5b8aff;
  --ui-text-primary: #ededed;
  --ui-text-secondary: #b7b7bc;
  --ui-text-tertiary: #8a8a90;
  --ui-text-quaternary: #6d6d74;
  --ui-chat-bubble-background: #1b1b1e;
  --ui-surface-background: #1c1c1f;
  --ui-bg-elevated: #202024;
  --ui-bg-input: #232327;
  --ui-base: #161616;
  --ui-green: #6bd586;
  --ui-red: #f17471;
  --ui-warn: #f9b13f;
}
:root[data-theme='light'] {
  --dt-primary-solid: #3b6fe0;
  --dt-primary-solid-foreground: #fbfcff;
  --ui-accent: #3b6fe0;
  --ui-text-primary: #1b1b1e;
  --ui-text-secondary: #55555d;
  --ui-text-tertiary: #77777f;
  --ui-text-quaternary: #9a9aa2;
  --ui-chat-bubble-background: #ffffff;
  --ui-surface-background: #fdfdfc;
  --ui-bg-elevated: #ffffff;
  --ui-bg-input: #f1f1ee;
  --ui-base: #e9e9e5;
  --ui-green: #2f9e5a;
  --ui-red: #cf4a48;
  --ui-warn: #b7791f;
}
* { box-sizing: border-box; }
html, body { height: 100%; margin: 0; }
body {
  overflow: hidden;
  background: var(--ui-base);
  color: var(--ui-text-primary);
  font-family: var(--dt-font-sans);
  -webkit-font-smoothing: antialiased;
}
.pv {
  position: fixed; inset: 0;
  display: flex; flex-direction: column;
  background:
    radial-gradient(120% 80% at 0% 0%, color-mix(in oklab, var(--ui-accent) 7%, transparent), transparent 56%),
    var(--ui-base);
}
.pv-side {
  position: absolute; left: 0; top: 0; bottom: 0; width: 232px;
  background: color-mix(in oklab, var(--ui-base) 82%, black);
  border-right: 1px solid color-mix(in oklab, var(--ui-text-primary) 8%, transparent);
  padding: 16px 12px;
}
.pv-brand { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 600; margin-bottom: 18px; }
.pv-brand i { width: 16px; height: 16px; border-radius: 50%; background: radial-gradient(circle at 32% 28%, #cfd8ff, #5b8aff 48%, #2a3f80); box-shadow: 0 0 10px -2px rgba(91,138,255,.7); }
.pv-sec { margin: 16px 6px 6px; font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--ui-text-tertiary); }
.pv-row { display: flex; align-items: center; gap: 8px; height: 34px; padding: 0 8px; border-radius: 7px; font-size: 11.5px; color: var(--ui-text-secondary); }
.pv-row i { width: 18px; height: 18px; border-radius: 50%; background: radial-gradient(circle at 32% 28%, #e8ddff, #8b7cf6 55%, #3d326b); flex: none; }
.pv-row.active { background: color-mix(in oklab, var(--ui-text-primary) 5%, transparent); color: var(--ui-text-primary); }
.pv-row.active i { background: radial-gradient(circle at 32% 28%, #d7e2ff, #5b8aff 52%, #243b78); }
.pv-main { margin-left: 232px; flex: 1; display: flex; flex-direction: column; min-width: 0; }
.pv-top { height: 40px; display: flex; align-items: center; padding: 0 22px; font-size: 11px; color: var(--ui-text-tertiary); border-bottom: 1px solid color-mix(in oklab, var(--ui-text-primary) 6%, transparent); }
.pv-top b { color: var(--ui-text-primary); font-weight: 550; margin-left: 7px; }
.pv-thread { flex: 1; width: min(620px, 100%); margin: 0 auto; padding: 26px 26px 0; display: flex; flex-direction: column; gap: 18px; }
.pv-day { text-align: center; font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--ui-text-tertiary); }
.pv-u { align-self: flex-end; max-width: 78%; padding: 9px 12px; border-radius: 12px 12px 5px 12px; background: color-mix(in oklab, var(--ui-text-primary) 4%, transparent); border: 1px solid color-mix(in oklab, var(--ui-text-primary) 8%, transparent); color: var(--ui-text-secondary); font-size: 12px; line-height: 1.6; }
.pv-a { display: flex; gap: 9px; font-size: 12.5px; line-height: 1.65; color: var(--ui-text-secondary); }
.pv-a i { width: 22px; height: 22px; border-radius: 50%; background: radial-gradient(circle at 32% 28%, #e8ddff, #8b7cf6 55%, #3d326b); flex: none; }
.pv-a b { display: block; font-size: 9px; letter-spacing: .08em; text-transform: uppercase; color: var(--ui-text-tertiary); margin-bottom: 3px; }
.pv-a p { margin: 0; }
.pv-composer { width: min(620px, 100%); margin: 0 auto; padding: 12px 26px 18px; }
.pv-box { height: 42px; display: flex; align-items: center; padding: 0 12px; border: 1px solid color-mix(in oklab, var(--ui-text-primary) 10%, transparent); border-radius: 11px; color: var(--ui-text-tertiary); font-size: 12px; }
.pv-meta { display: flex; justify-content: space-between; padding: 7px 3px 0; font-size: 9px; color: var(--ui-text-tertiary); }
@media (max-width: 760px) { .pv-side { display: none; } .pv-main { margin-left: 0; } }
</style>
</head>
<body>
<div class="pv">
  <aside class="pv-side">
    <div class="pv-brand"><i></i>Hermes</div>
    <div class="pv-sec">Bots</div>
    <div class="pv-row active"><i></i>Spark</div>
    <div class="pv-row"><i></i>Atlas</div>
    <div class="pv-row"><i></i>Muse</div>
    <div class="pv-sec">Sessions</div>
    <div class="pv-row"><i style="background:color-mix(in oklab, var(--ui-text-primary) 14%, transparent)"></i>Floating window geometry</div>
    <div class="pv-row"><i style="background:color-mix(in oklab, var(--ui-text-primary) 14%, transparent)"></i>Plugin loader cache</div>
    <div class="pv-row"><i style="background:color-mix(in oklab, var(--ui-text-primary) 14%, transparent)"></i>Rune skin pass</div>
  </aside>
  <main class="pv-main">
    <div class="pv-top">Bots <b>Spark</b></div>
    <div class="pv-thread">
      <div class="pv-day">Today</div>
      <div class="pv-u">Can we make the bot float instead of docking it to the side?</div>
      <div class="pv-a">
        <i></i>
        <div><b>Spark</b><p>Yes — a floating window that takes no layout width. Drag it, resize it, and collapse it to a pill when you want the canvas back.</p></div>
      </div>
    </div>
    <div class="pv-composer"><div class="pv-box">Message Spark…</div><div class="pv-meta"><span>Spark · floating window</span><span>⏎ send</span></div></div>
  </main>
</div>
<div id="halo-root"></div>
<script type="module">
${bundle}
</script>
</body>
</html>
`

await writeFile(path.join(root, 'dist/halo-preview.html'), html)
console.log('halo preview: dist/halo-preview.html', `${Math.round(html.length / 1024)} KB`)
