import { expect, mock, test } from 'claude-code/testing'

const NOW = Date.parse('2026-12-24T12:00:00Z')
const BAND = {
  plugin: 'orbital-limits',
  component: 'AbovePrompt',
  requestId: 'band',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

const LIMITS = [
  { kind: 'five_hour', percentUsed: 41.6, resetsAt: '2026-12-24T14:14:00Z' },
  { kind: 'seven_day', percentUsed: 92, resetsAt: '2026-12-27T17:00:00Z' },
]

test('a new thread shows what another thread last recorded', async ($, on) => {
  mock.clock(on, { now: NOW })
  mock.store(on, {
    readings: {
      five: { percent: 12, resetsAt: NOW + 3_600_000 },
      week: { percent: 34, resetsAt: NOW - 1 },
      at: NOW - 60_000,
    },
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const svg = await ui.find({ type: 'Svg' })
  expect(JSON.stringify(svg)).toContain('5-hour limit: 12% used, resets in 1h 0m')
  // Its reset time has passed, so the old 34% no longer holds.
  expect(JSON.stringify(svg)).toContain('Weekly limit: 0% used, window reset')
  await ui.unmount()
})

test('a measurement is drawn on every surface', async ($, on) => {
  mock.clock(on, { now: NOW })
  mock.store(on)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.usage', () => ({
    value: { startedAt: NOW, context: { window: 200000 }, rateLimits: LIMITS },
  }) as never)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const desktop = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const drawn = JSON.stringify(await desktop.find({ type: 'Svg' }))
  expect(drawn).toContain('5-hour limit: 42% used, resets in 2h 14m')
  expect(drawn).toContain('Weekly limit: 92% used, resets in 3d 5h')
  await desktop.unmount()

  for (const surface of ['terminal', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Text', text: /42%/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /92%/ })).toBeDefined()
    await ui.unmount()
  }
})

test('with no reading it still draws, and claims no number', async $ => {
  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  expect(JSON.stringify(await ui.find({ type: 'Svg' }))).toContain('5-hour limit: no reading yet')
  await ui.unmount()
})
