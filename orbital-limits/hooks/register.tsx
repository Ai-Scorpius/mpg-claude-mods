import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionRateLimit } from 'claude-code'

import type { Reading, Readings } from '../types'
import { describe, drawPanel, gauge, PANEL_HEIGHT, PANEL_WIDTH } from './panel'

const EMPTY: Readings = { five: null, week: null, at: 0 }
const STORE_KEY = 'readings'
const SYNC_MS = 20_000

const readings = atom({ plugin: 'orbital-limits', key: 'readings' } as const, EMPTY)
const now = atom({ plugin: 'orbital-limits', key: 'now' } as const, 0)

function pick(limits: readonly SessionRateLimit[], kind: string): Reading | null {
  const found = limits.find(limit => limit.kind === kind)

  if (found === undefined) return null
  const resetsAt = found.resetsAt === undefined ? NaN : Date.parse(found.resetsAt)

  return { percent: found.percentUsed, resetsAt: Number.isNaN(resetsAt) ? null : resetsAt }
}

/** Takes this session's reading, and shares it with every other thread. */
async function record($: EngineInterface, limits: readonly SessionRateLimit[], at: number) {
  const five = pick(limits, 'five_hour')
  const week = pick(limits, 'seven_day')

  if (five === null && week === null) return
  const held = await read($, readings)
  const latest: Readings = { five: five ?? held.five, week: week ?? held.week, at }

  await update($, readings, () => latest)
  await $.store.set(STORE_KEY, latest)
}

/** Moves the countdown on, and takes a newer reading another thread left. */
async function sync($: EngineInterface) {
  const time = await $.clock.now()
  const shared = (await $.store.get(STORE_KEY)) as Readings | undefined
  const held = await read($, readings)

  if (shared !== undefined && shared.at > held.at) {
    await update($, readings, () => shared)
  }
  // Redraw once a minute, not on every sync.
  const minute = Math.floor(time / 60_000) * 60_000

  if ((await read($, now)) !== minute) {
    await update($, now, () => minute)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await sync($)

    if ((await read($, readings)).at === 0) {
      const { rateLimits } = await $.session.usage()
      await record($, rateLimits, 1)
    }
    $.clock.every(SYNC_MS, () => sync($))

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    // A prompt-cache change alone brings no new reading of the limits.
    if (e.changed.some(unit => unit !== 'promptCache')) {
      await record($, e.rateLimits, await $.clock.now())
    }

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e) => {
    const latest = await read($, readings)
    const time = await read($, now)
    const five = gauge('five', latest.five, time)
    const week = gauge('week', latest.week, time)

    if (e.surface === 'desktop' && e.props.bodyColumns >= 60) {
      const { Box, Svg } = $.ui.resolve(e)

      return (
        <Box justifyContent="center" width="100%">
          <Svg
            source={drawPanel(five, week)}
            alt={`${describe(five)}. ${describe(week)}.`}
            width={PANEL_WIDTH}
            height={PANEL_HEIGHT}
          />
        </Box>
      )
    }
    const { Box, Text } = $.ui.resolve(e)
    const isTerminal = e.surface === 'terminal'

    return (
      <Box flexDirection="row" gap={3} width="100%">
        {[five, week].map(g => (
          <Box flexDirection="column" flexGrow={1} width="50%">
            <Text wrap="truncate-end">
              <Text color={g.color}>◉ </Text>
              {g.label} <Text bold>{g.percent === null ? '--' : g.percent}%</Text>
              <Text dimColor> {g.reset}</Text>
            </Text>
            <Box
              width="100%"
              height={isTerminal ? 1 : 0.3}
              backgroundColor={isTerminal ? 'userMessageBackground' : 'promptBorder'}
            >
              <Box
                width={`${Math.min(100, g.percent ?? 0)}%`}
                height={isTerminal ? 1 : 0.3}
                backgroundColor={g.color}
              />
            </Box>
          </Box>
        ))}
      </Box>
    )
  })
}
