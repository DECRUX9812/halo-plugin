/** Realistic states for the offline preview/render harness. */

const now = () => Date.now()

const user = (key, text) => ({ key, role: 'user', text, local: false })

const assistant = (key, text, extra = {}) => ({ key, role: 'assistant', text, seeded: true, ...extra })

const tool = (key, name, summary, status = 'done', args = null) => ({
  key,
  role: 'tool',
  name,
  summary,
  context: summary,
  status,
  args,
  toolId: key
})

const BASE = {
  __fixture: true,
  screen: null,
  console: null,
  profile: 'spark',
  name: 'Spark',
  connectionId: 'local',
  storedId: 'stored-demo',
  runtimeId: 'runtime-demo',
  busy: false,
  model: 'claude-sonnet-4.5',
  usage: { calls: 6, total: 18240, context_used: 68200, context_percent: 34, cost_usd: 0.084 },
  messages: [],
  activity: null,
  statusText: '',
  todos: [],
  loading: false,
  historyError: '',
  error: '',
  sending: false,
  turnStartedAt: null,
  trimmed: false,
  send: async () => true,
  stop: () => {},
  clear: () => {},
  openInWorkspace: () => {}
}

export function makeFixture(state) {
  if (state === 'empty') {
    return { ...BASE, messages: [], usage: { calls: 0, total: 0, context_percent: 0 } }
  }

  if (state === 'loading') {
    return { ...BASE, loading: true }
  }

  if (state === 'error') {
    return {
      ...BASE,
      error: 'This chat is not open in the workspace yet. Open it there once, then try again.',
      messages: [user('u1', 'Try that again?'), { ...user('u2', 'Still not sending'), failed: true }],
      usage: { calls: 2, total: 2000, context_percent: 12 }
    }
  }

  if (state === 'working') {
    return {
      ...BASE,
      busy: true,
      activity: { kind: 'tool', text: 'Desktop', since: now() - 42_000 },
      turnStartedAt: now() - 47_000,
      screen: {
        phase: 'live',
        frames: ['/screen/frame-02.jpg', '/screen/frame-04.jpg', '/screen/frame-06.jpg', '/screen/frame-08.jpg', '/screen/frame-10.jpg', '/screen/frame-12.jpg'],
        size: { w: 960, h: 600 },
        since: now() - 18_000
      },
      console: {
        lines: [
          {
            key: 'shell-1',
            proc: 'shoot',
            text: '$ node tests/harness/shoot.mjs\n▸ working-dark    448×632   overflow 0\n▸ screen-live     760×620   overflow 0\n▸ console-dark    620×540   overflow 0\n'
          },
          {
            key: 'shell-2',
            proc: 'gates',
            text: '[gate] pass 1  ok\n[gate] pass 2  ok\n[gate] pass 3  ok\n[gate] pass 4  ok\n'
          }
        ]
      },
      usage: { calls: 9, total: 26400, context_used: 74800, context_percent: 38, cost_usd: 0.11 },
      todos: [
        { content: 'Register the floating pane', status: 'completed' },
        { content: 'Build the resize layer', status: 'completed' },
        { content: 'Wire the live transcript', status: 'completed' },
        { content: 'Run the visual gates', status: 'in_progress' },
        { content: 'Deploy to the app root', status: 'pending' }
      ],
      messages: [
        user('w1', 'Ship the floating bot window. Keep it out of the layout tree, and let me resize it when I need to focus.'),
        assistant('w2', 'On it — the pane goes in first, then the resize layer.', { interim: true }),
        tool('w3', 'read_file', 'pane-shell/tree/renderer/floating-panes.tsx'),
        tool('w4', 'patch', 'styles.css · 14 lines changed'),
        tool('w5', 'terminal', 'npm run build --workspace=apps/desktop'),
        assistant('w6', 'The card is registered as `floating`, so it takes no width from any zone. I’m testing the resize path now — the transcript stays pinned to the bottom while the window grows.'),
        tool('w7', 'terminal', 'node tests/harness/shoot.mjs', 'running', { command: 'node tests/harness/shoot.mjs' })
      ]
    }
  }

  if (state === 'long') {
    return {
      ...BASE,
      usage: { calls: 12, total: 41200, context_used: 128000, context_percent: 64, cost_usd: 0.19 },
      messages: [
        user('l1', 'Explain the whole thing.'),
        assistant(
          'l2',
          `## What changed

The bot used to live in a docked column, so it was always either **taking width from the work** or hidden entirely. Halo flips that: the conversation floats above the layout, and you decide how much of it to see.

- **One surface, three sizes** — compact, normal, and focus.
- **No layout tax** — \`placement: 'floating'\` takes zero width from any zone.
- **Real geometry** — drag by the header, resize from any edge.

The whole card is built from the app's own tokens, so it follows the active skin instead of carrying a palette of its own.

\`\`\`js
ctx.register({
  id: 'window',
  area: 'panes',
  data: { placement: 'floating' },
  render: () => jsx(HaloWindow, {})
})
\`\`\`

Ask me to change any of it — the window is just a view of this chat.`
        )
      ]
    }
  }

  if (state === 'idle') {
    return {
      ...BASE,
      usage: { calls: 4, total: 12400, context_used: 42000, context_percent: 24, cost_usd: 0.05 },
      messages: [
        user('i1', 'Why does the card feel heavy?'),
        assistant('i2', 'Three things make a floating card feel heavy, and none of them are the blur.'),
        tool('i3', 'search', 'backdrop-filter · 6 hits'),
        assistant(
          'i4',
          `A surface feels heavy when the **contrast is uneven**:

1. The border is louder than the content.
2. Secondary text drops below comfortable contrast.
3. Every control has the same weight.

Fix those and the glass reads as air. The shadow is doing one job: separating the card from the work behind it.`
        )
      ]
    }
  }

  return BASE
}
