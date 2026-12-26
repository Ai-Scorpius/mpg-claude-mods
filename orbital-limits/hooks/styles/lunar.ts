import { colorOf, FONT, PANEL_HEIGHT, PANEL_WIDTH } from '../gauge'
import type { Gauge, Style } from '../gauge'

const palette = { five: '#3a64a8', week: '#8b6b2a', high: '#c06a10', critical: '#c4352b' }

const MOON_X = 36
const MOON_Y = 28
const RADIUS = 19
const TRACK_X = 146
const TRACK_WIDTH = 194

/** The lit part of the moon: new at 0, half at 0.5, full at 1. */
function phase(share: number): string {
  const top = `${MOON_X} ${MOON_Y - RADIUS}`
  const bottom = `${MOON_X} ${MOON_Y + RADIUS}`
  const bulge = (RADIUS * Math.abs(1 - 2 * share)).toFixed(2)

  return `M${top} A${RADIUS} ${RADIUS} 0 0 1 ${bottom} A${bulge} ${RADIUS} 0 0 ${share < 0.5 ? 0 : 1} ${top}Z`
}

const CRATERS = [
  [30, 21, 4], [42, 32, 5], [31, 36, 2.6], [43, 19, 2.2], [24, 29, 2], [37, 42, 1.8],
]
  .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`)
  .join('')

function drawGauge(g: Gauge, x: number): string {
  const share = Math.min(100, g.percent ?? 0) / 100
  const color = colorOf(g, palette)
  const end = (TRACK_X + share * TRACK_WIDTH).toFixed(1)

  return `<g transform="translate(${x} 0)">
<circle cx="${MOON_X}" cy="${MOON_Y}" r="${RADIUS}" fill="#3d4456"/>
${share > 0 ? `<path d="${phase(share)}" fill="url(#moonlight)"/>` : ''}
<g fill="#1d2436" opacity="0.13">${CRATERS}</g>
<circle cx="${MOON_X}" cy="${MOON_Y}" r="${RADIUS}" fill="none" stroke="#8d93a3" stroke-width="0.8"/>
<text x="70" y="37" class="value">${g.percent === null ? '--' : g.percent}<tspan class="unit" dx="2">%</tspan></text>
<text x="${TRACK_X}" y="24" class="label">${g.label}</text>
<text x="${TRACK_X + TRACK_WIDTH}" y="24" class="reset" text-anchor="end">${g.reset}</text>
<path d="M${TRACK_X} 38H${TRACK_X + TRACK_WIDTH}" stroke="#c3c7d1" stroke-width="2" stroke-linecap="round"/>
${share > 0 ? `<path d="M${TRACK_X} 38H${end}" stroke="${color}" stroke-width="2" stroke-linecap="round"/>` : ''}
<circle cx="${end}" cy="38" r="4" fill="#fbfbfa" stroke="${color}" stroke-width="2"/>
</g>`
}

function draw(five: Gauge, week: Gauge): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${PANEL_WIDTH}" height="${PANEL_HEIGHT}" viewBox="0 0 ${PANEL_WIDTH} ${PANEL_HEIGHT}">
<defs>
<linearGradient id="porcelain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f8fa"/><stop offset="1" stop-color="#e3e6ec"/></linearGradient>
<radialGradient id="moonlight" gradientUnits="userSpaceOnUse" cx="42" cy="22" r="26"><stop offset="0" stop-color="#fffbee"/><stop offset="1" stop-color="#ded3b6"/></radialGradient>
</defs>
<style>
text { ${FONT} }
.value { font-size: 26px; font-weight: 300; fill: #1c2333; }
.unit { font-size: 13px; fill: #525b70; }
.label { font-size: 13px; font-weight: 600; fill: #1c2333; }
.reset { font-size: 12px; fill: #525b70; }
</style>
<rect x="0.5" y="0.5" width="${PANEL_WIDTH - 1}" height="${PANEL_HEIGHT - 1}" rx="27.5" fill="url(#porcelain)" stroke="#c0c5d0"/>
${drawGauge(five, 4)}
${drawGauge(week, 364)}
</svg>`
}

export const lunar: Style = { id: 'lunar', name: 'Lunar', palette, draw }
