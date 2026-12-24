import type { Reading } from '../types'

export type Gauge = {
  label: string
  /** Null until the account has reported this window. */
  percent: number | null
  reset: string
  color: string
}

const ICE = '#8ecbff'
const CHAMPAGNE = '#e6c68c'
const AMBER = '#ffad4d'
const CORAL = '#ff7468'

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
  const base = kind === 'five' ? ICE : CHAMPAGNE

  if (reading === null) {
    return { label, percent: null, reset: 'awaiting first reading', color: base }
  }
  // The window has rolled over since the last reading, so nothing is used yet.
  if (reading.resetsAt !== null && now > 0 && reading.resetsAt <= now) {
    return { label, percent: 0, reset: 'window reset', color: base }
  }
  const percent = Math.max(0, Math.round(reading.percent))
  const color = percent >= 90 ? CORAL : percent >= 75 ? AMBER : base
  const reset =
    reading.resetsAt === null || now === 0 ? '' : `resets in ${countdown(reading.resetsAt - now)}`

  return { label, percent, reset, color }
}

export function describe(g: Gauge): string {
  const used = g.percent === null ? 'no reading yet' : `${g.percent}% used`

  return `${g.label} limit: ${used}${g.percent !== null && g.reset ? `, ${g.reset}` : ''}`
}

const RING = 15
const SCALE_X = 128
const SCALE_WIDTH = 212
const TICKS = 40

function drawGauge(g: Gauge, x: number): string {
  const fill = Math.min(100, g.percent ?? 0) / 100
  const around = 2 * Math.PI * RING
  const angle = fill * 2 * Math.PI - Math.PI / 2
  const moonX = (32 + RING * Math.cos(angle)).toFixed(2)
  const moonY = (28 + RING * Math.sin(angle)).toFixed(2)
  const lit = fill === 0 ? 0 : Math.max(1, Math.round(fill * TICKS))
  let ticks = ''

  for (let i = 0; i < TICKS; i += 1) {
    const isMajor = i % 10 === 0
    const tx = (SCALE_X + (i * SCALE_WIDTH) / (TICKS - 1)).toFixed(1)
    const on = i < lit
    ticks += `<line x1="${tx}" x2="${tx}" y1="${isMajor ? 29 : 32}" y2="41" stroke="${on ? g.color : '#36435f'}" stroke-width="2" stroke-linecap="round" opacity="${on ? (0.45 + (0.55 * (i + 1)) / lit).toFixed(2) : 1}"/>`
  }
  const alert = (g.percent ?? 0) >= 90 ? ' class="alert"' : ''

  return `<g transform="translate(${x} 0)">
<circle cx="32" cy="28" r="${RING}" fill="none" stroke="#2b3752" stroke-width="1.5"/>
<circle cx="32" cy="28" r="${RING}" fill="none" stroke="${g.color}" stroke-width="2" stroke-linecap="round" stroke-dasharray="${(fill * around).toFixed(2)} ${(around + 5).toFixed(2)}" transform="rotate(-90 32 28)" opacity="${fill === 0 ? 0 : 0.85}"/>
<circle cx="32" cy="28" r="5.5" fill="url(#world)"/>
<circle${alert} cx="${moonX}" cy="${moonY}" r="6" fill="${g.color}" opacity="0.25"/>
<circle cx="${moonX}" cy="${moonY}" r="2.8" fill="#f4f8ff"/>
<text x="60" y="36" class="value">${g.percent === null ? '--' : g.percent}<tspan class="unit" dx="2">%</tspan></text>
<text x="${SCALE_X - 1}" y="20" class="label">${g.label}</text>
<text x="${SCALE_X + SCALE_WIDTH + 1}" y="20" class="reset" text-anchor="end">${g.reset}</text>
${ticks}</g>`
}

const STARS = [
  [14, 9, 0.5], [118, 48, 0.35], [203, 6, 0.4], [351, 11, 0.6], [372, 46, 0.4], [466, 49, 0.3], [590, 7, 0.5], [712, 44, 0.55],
]
  .map(([x, y, o]) => `<circle cx="${x}" cy="${y}" r="0.8" fill="#dbe7ff" opacity="${o}"/>`)
  .join('')

export const PANEL_WIDTH = 728
export const PANEL_HEIGHT = 56

export function drawPanel(five: Gauge, week: Gauge): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${PANEL_WIDTH}" height="${PANEL_HEIGHT}" viewBox="0 0 ${PANEL_WIDTH} ${PANEL_HEIGHT}">
<defs>
<linearGradient id="hull" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#131b30"/><stop offset="1" stop-color="#090e1b"/></linearGradient>
<linearGradient id="rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4b6b96"/><stop offset="0.5" stop-color="#26314a"/><stop offset="1" stop-color="#7d6d4f"/></linearGradient>
<radialGradient id="world" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#a9b9d6"/><stop offset="1" stop-color="#26324c"/></radialGradient>
</defs>
<style>
text { font-family: 'Segoe UI Variable Display', 'Segoe UI', system-ui, sans-serif; font-variant-numeric: tabular-nums; }
.value { font-size: 25px; font-weight: 300; fill: #f1f5fd; }
.unit { font-size: 13px; fill: #a3b1cb; }
.label { font-size: 12px; font-weight: 600; fill: #dce5f5; }
.reset { font-size: 12px; fill: #a3b1cb; }
.alert { animation: beacon 2.8s ease-in-out infinite; }
@keyframes beacon { 50% { opacity: 0.6; } }
@media (prefers-reduced-motion: reduce) { .alert { animation: none; } }
</style>
<rect x="0.5" y="0.5" width="${PANEL_WIDTH - 1}" height="${PANEL_HEIGHT - 1}" rx="12" fill="url(#hull)" stroke="url(#rim)"/>
${STARS}
<line x1="364" x2="364" y1="14" y2="42" stroke="#2b3752"/>
${drawGauge(five, 4)}
${drawGauge(week, 368)}
</svg>`
}
