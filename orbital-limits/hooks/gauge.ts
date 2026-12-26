import type { Reading, StyleId } from '../types'

export type Gauge = {
  label: string
  /** Null until the account has reported this window. */
  percent: number | null
  reset: string
  kind: 'five' | 'week'
  level: 'normal' | 'high' | 'critical'
}

/** What a style paints each window in, and each level past 75% and 90%. */
export type Palette = { five: string; week: string; high: string; critical: string }

export type Style = {
  id: StyleId
  name: string
  /** For surfaces too small for the drawing, which show plain bars. */
  palette: Palette
  /** The whole panel as SVG, PANEL_WIDTH by PANEL_HEIGHT. */
  draw: (five: Gauge, week: Gauge) => string
}

export const PANEL_WIDTH = 728
export const PANEL_HEIGHT = 56
export const FONT = `font-family: 'Segoe UI Variable Display', 'Segoe UI', system-ui, sans-serif; font-variant-numeric: tabular-nums;`

export function colorOf(g: Gauge, palette: Palette): string {
  return g.level === 'normal' ? palette[g.kind] : palette[g.level]
}

function countdown(ms: number): string {
  const minutes = Math.max(1, Math.ceil(ms / 60_000))
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)

  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${minutes % 60}m`
  return `${minutes}m`
}

export function gauge(kind: 'five' | 'week', reading: Reading | null, now: number): Gauge {
  const label = kind === 'five' ? '5-hour' : 'Weekly'

  if (reading === null) {
    return { label, percent: null, reset: 'awaiting first reading', kind, level: 'normal' }
  }
  // The window has rolled over since the last reading, so nothing is used yet.
  if (reading.resetsAt !== null && now > 0 && reading.resetsAt <= now) {
    return { label, percent: 0, reset: 'window reset', kind, level: 'normal' }
  }
  const percent = Math.max(0, Math.round(reading.percent))
  const level = percent >= 90 ? 'critical' : percent >= 75 ? 'high' : 'normal'
  const reset =
    reading.resetsAt === null || now === 0 ? '' : `resets in ${countdown(reading.resetsAt - now)}`

  return { label, percent, reset, kind, level }
}

export function describe(g: Gauge): string {
  const used = g.percent === null ? 'no reading yet' : `${g.percent}% used`

  return `${g.label} limit: ${used}${g.percent !== null && g.reset ? `, ${g.reset}` : ''}`
}
