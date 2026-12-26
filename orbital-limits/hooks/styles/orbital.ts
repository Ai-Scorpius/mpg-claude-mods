import { colorOf, FONT, PANEL_HEIGHT, PANEL_WIDTH } from '../gauge'
import type { Gauge, Style } from '../gauge'

const palette = { five: '#8ecbff', week: '#e6c68c', high: '#ffad4d', critical: '#ff7468' }

const RING = 15
const SCALE_X = 128
const SCALE_WIDTH = 212
const TICKS = 40

function drawGauge(g: Gauge, x: number): string {
  const color = colorOf(g, palette)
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
    ticks += `<line x1="${tx}" x2="${tx}" y1="${isMajor ? 29 : 32}" y2="41" stroke="${on ? color : '#36435f'}" stroke-width="2" stroke-linecap="round" opacity="${on ? (0.45 + (0.55 * (i + 1)) / lit).toFixed(2) : 1}"/>`
  }
  const alert = (g.percent ?? 0) >= 90 ? ' class="alert"' : ''

  return `<g transform="translate(${x} 0)">
<circle cx="32" cy="28" r="${RING}" fill="none" stroke="#2b3752" stroke-width="1.5"/>
<circle cx="32" cy="28" r="${RING}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-dasharray="${(fill * around).toFixed(2)} ${(around + 5).toFixed(2)}" transform="rotate(-90 32 28)" opacity="${fill === 0 ? 0 : 0.85}"/>
<circle cx="32" cy="28" r="5.5" fill="url(#world)"/>
<circle${alert} cx="${moonX}" cy="${moonY}" r="6" fill="${color}" opacity="0.25"/>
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

function draw(five: Gauge, week: Gauge): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${PANEL_WIDTH}" height="${PANEL_HEIGHT}" viewBox="0 0 ${PANEL_WIDTH} ${PANEL_HEIGHT}">
<defs>
<linearGradient id="hull" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#131b30"/><stop offset="1" stop-color="#090e1b"/></linearGradient>
<linearGradient id="rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4b6b96"/><stop offset="0.5" stop-color="#26314a"/><stop offset="1" stop-color="#7d6d4f"/></linearGradient>
<radialGradient id="world" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#a9b9d6"/><stop offset="1" stop-color="#26324c"/></radialGradient>
</defs>
<style>
text { ${FONT} }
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

export const orbital: Style = { id: 'orbital', name: 'Orbital', palette, draw }
