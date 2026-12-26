import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionRateLimit } from 'claude-code'

import type { Reading, Readings, StyleId } from '../types'
import { colorOf, describe, gauge, PANEL_HEIGHT, PANEL_WIDTH } from './gauge'
import { findStyle, STYLES } from './styles/index'

const EMPTY: Readings = { five: null, week: null, at: 0 }
const STORE_KEY = 'readings'
const STYLE_KEY = 'style'
const COMMAND = 'limits-style'
const SYNC_MS = 20_000
/** The size of a style's preview, as a share of the panel. */
const PREVIEW = 0.47

const readings = atom({ plugin: 'orbital-limits', key: 'readings' } as const, EMPTY)
const now = atom({ plugin: 'orbital-limits', key: 'now' } as const, 0)
const style = atom({ plugin: 'orbital-limits', key: 'style' } as const, 'orbital')
const isChoosing = atom({ plugin: 'orbital-limits', key: 'isChoosing' } as const, false)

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

/** Wears a style here now, and in every other thread at its next sync. */
async function choose($: EngineInterface, id: StyleId) {
  await $.store.set(STYLE_KEY, id)
  await update($, style, () => id)
  await update($, isChoosing, () => false)
}

/** Moves the countdown on, and takes what another thread left: reading, style. */
async function sync($: EngineInterface) {
  const time = await $.clock.now()
  const shared = (await $.store.get(STORE_KEY)) as Readings | undefined
  const held = await read($, readings)

  if (shared !== undefined && shared.at > held.at) {
    await update($, readings, () => shared)
  }
  const worn = findStyle(await $.store.get(STYLE_KEY))

  if (worn !== undefined && worn.id !== (await read($, style))) {
    await update($, style, () => worn.id)
  }
  // Redraw once a minute, not on every sync.
  const minute = Math.floor(time / 60_000) * 60_000

  if ((await read($, now)) !== minute) {
    await update($, now, () => minute)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: COMMAND,
      description: 'Choose how the usage limits above the prompt look',
      argumentHint: `[${STYLES.map(one => one.id).join('|')}]`,
    })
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

  on('command.run', { command: COMMAND }, async ($, e) => {
    if (e.args.trim() === '') {
      await update($, isChoosing, () => true)

      return { text: `Pick a style above the prompt, or type /${COMMAND} and its name.` }
    }
    const wanted = findStyle(e.args)

    if (wanted === undefined) {
      return { text: `No such style. There are: ${STYLES.map(one => one.name).join(', ')}.` }
    }
    await choose($, wanted.id)

    return { text: `Usage limits now use the ${wanted.name} style.` }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e) => {
    const latest = await read($, readings)
    const time = await read($, now)
    const five = gauge('five', latest.five, time)
    const week = gauge('week', latest.week, time)
    const wornId = await read($, style)
    const worn = findStyle(wornId) ?? STYLES[0]!
    const isOpen = await read($, isChoosing)

    if (e.surface === 'desktop' && e.props.bodyColumns >= 60) {
      const { Box, Button, Svg, Text } = $.ui.resolve(e)

      return (
        <Box flexDirection="column" alignItems="center" gap="sm" width="100%">
          {isOpen && (
            <Box flexDirection="row" flexWrap="wrap" justifyContent="center" gap="sm">
              {STYLES.map(one => (
                <Button key={`style-${one.id}`} plain label={`${one.name} style`} onPress={() => choose($, one.id)}>
                  <Box flexDirection="column" alignItems="center">
                    <Svg
                      source={one.draw(five, week)}
                      alt=""
                      width={PANEL_WIDTH * PREVIEW}
                      height={PANEL_HEIGHT * PREVIEW}
                    />
                    <Text bold={one.id === worn.id} dimColor={one.id !== worn.id}>
                      {one.id === worn.id ? `${one.name} (current)` : one.name}
                    </Text>
                  </Box>
                </Button>
              ))}
            </Box>
          )}
          <Button
            key="panel"
            plain
            label={`${describe(five)}. ${describe(week)}. ${isOpen ? 'Close the styles' : 'Choose a style'}`}
            onPress={() => update($, isChoosing, open => !open)}
          >
            <Svg
              source={worn.draw(five, week)}
              alt={`${describe(five)}. ${describe(week)}.`}
              width={PANEL_WIDTH}
              height={PANEL_HEIGHT}
            />
          </Button>
        </Box>
      )
    }
    const { Box, Button, Text } = $.ui.resolve(e)
    const isTerminal = e.surface === 'terminal'

    return (
      <Box flexDirection="column" width="100%">
        {isOpen && (
          <Box flexDirection="row" flexWrap="wrap" gap="sm">
            {STYLES.map(one => (
              <Button
                key={`style-${one.id}`}
                label={one.name}
                variant={one.id === worn.id ? 'primary' : 'secondary'}
                onPress={() => choose($, one.id)}
              />
            ))}
          </Box>
        )}
        <Box flexDirection="row" gap={3} width="100%">
          {[five, week].map(g => (
            <Box flexDirection="column" flexGrow={1} width="50%">
              <Text wrap="truncate-end">
                <Text color={colorOf(g, worn.palette)}>◉ </Text>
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
                  backgroundColor={colorOf(g, worn.palette)}
                />
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    )
  })
}
