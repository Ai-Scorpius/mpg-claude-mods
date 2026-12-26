/** One usage window: percent used, and when it resets (ms since the epoch). */
export type Reading = { percent: number; resetsAt: number | null }

/** The latest reading of each window, and when it was taken. */
export type Readings = { five: Reading | null; week: Reading | null; at: number }

/** The looks the band can take. */
export type StyleId = 'orbital' | 'apollo' | 'constellation' | 'lunar'

declare module 'claude-code' {
  interface PluginState {
    'orbital-limits': {
      readings: Readings
      now: number
      style: StyleId
      isChoosing: boolean
    }
  }
}
