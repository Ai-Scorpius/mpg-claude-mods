import { colorOf, FONT, PANEL_HEIGHT, PANEL_WIDTH } from '../gauge'
import type { Gauge, Style } from '../gauge'

const palette = { five: '#3f7f86', week: '#8a7a3c', high: '#d98a1f', critical: '#d2452f' }

const PIVOT_X = 62
const PIVOT_Y = 54
const SWEEP = 100

/** A point on the dial: `at` runs 0 to 1 across the sweep. */
function onDial(at: number, radius: number): string {
  const angle = ((at * SWEEP - SWEEP / 2 - 90) * Math.PI) / 180

  return `${(PIVOT_X + radius * Math.cos(angle)).toFixed(2)} ${(PIVOT_Y + radius * Math.sin(angle)).toFixed(2)}`
}

function arc(from: number, to: number, color: string): string {
  return `<path d="M${onDial(from, 37)} A37 37 0 0 1 ${onDial(to, 37)}" fill="none" stroke="${color}" stroke-width="3"/>`
}

const DIAL_TICKS = Array.from({ length: 11 }, (_, i) => {
  const isMajor = i % 5 === 0

  return `<path d="M${onDial(i / 10, isMajor ? 28 : 31)} L${onDial(i / 10, 35)}" stroke="#2a2c28" stroke-width="${isMajor ? 1.4 : 0.8}"/>`
}).join('')

/** Three number drums, like a mechanical counter. */
function drums(percent: number | null): string {
  const digits = percent === null ? '---' : String(Math.min(999, percent)).padStart(3, '0')
  const used = percent === null ? 3 : 3 - String(Math.min(999, percent)).length

  return [...digits]
    .map((digit, i) => {
      const x = 124 + i * 21

      return `<rect x="${x}" y="12" width="19" height="32" rx="2" fill="url(#drum)"/><text x="${x + 9.5}" y="35.5" text-anchor="middle" class="digit" opacity="${i < used ? 0.38 : 1}">${digit}</text>`
    })
    .join('')
}

function drawGauge(g: Gauge, x: number): string {
  const at = Math.min(100, g.percent ?? 0) / 100
  const lamp = g.percent === null ? '#5c665f' : colorOf(g, palette)

  return `<g transform="translate(${x} 0)">
<rect x="14" y="6" width="96" height="44" rx="5" fill="url(#dial)" stroke="#3a413c" stroke-width="1.5"/>
<g clip-path="url(#window)">${arc(0, 0.75, palette[g.kind])}${arc(0.75, 0.9, palette.high)}${arc(0.9, 1, palette.critical)}${DIAL_TICKS}
<path d="M${onDial(at, 0)} L${onDial(at, 36)}" stroke="#b3261a" stroke-width="1.8" stroke-linecap="round"/>
<circle cx="${PIVOT_X}" cy="${PIVOT_Y}" r="8" fill="#232623"/></g>
<rect x="121" y="9" width="67" height="38" rx="4" fill="#232825"/>
${drums(g.percent)}
<text x="193" y="35" class="unit">%</text>
<circle cx="221" cy="20" r="4" fill="${lamp}" stroke="#2f3631" stroke-width="1.2"/>
<text x="231" y="24" class="label">${g.label}</text>
<text x="217" y="41" class="reset">${g.reset}</text>
</g>`
}

const SCREWS = [
  [8, 8, 35], [720, 8, 80], [8, 48, 120], [720, 48, 10],
]
  .map(
    ([x, y, turn]) =>
      `<g transform="translate(${x} ${y}) rotate(${turn})"><circle r="2.6" fill="#7b857e" stroke="#59625c" stroke-width="0.6"/><path d="M-1.8 0H1.8" stroke="#434b46" stroke-width="0.8"/></g>`,
  )
  .join('')

function draw(five: Gauge, week: Gauge): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${PANEL_WIDTH}" height="${PANEL_HEIGHT}" viewBox="0 0 ${PANEL_WIDTH} ${PANEL_HEIGHT}">
<defs>
<linearGradient id="plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3bdb5"/><stop offset="1" stop-color="#9ba69e"/></linearGradient>
<linearGradient id="dial" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3ecd8"/><stop offset="1" stop-color="#ddd3b8"/></linearGradient>
<linearGradient id="drum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0e0d"/><stop offset="0.5" stop-color="#3b423d"/><stop offset="1" stop-color="#0c0e0d"/></linearGradient>
<clipPath id="window"><rect x="15" y="7" width="94" height="42" rx="4"/></clipPath>
</defs>
<style>
text { ${FONT} }
.digit { font-size: 22px; font-weight: 600; fill: #f7f0dc; }
.unit { font-size: 15px; font-weight: 600; fill: #1d2420; }
.label { font-size: 13px; font-weight: 700; fill: #1d2420; }
.reset { font-size: 12px; fill: #2b342e; }
</style>
<rect x="0.5" y="0.5" width="${PANEL_WIDTH - 1}" height="${PANEL_HEIGHT - 1}" rx="7" fill="url(#plate)" stroke="#6d7770"/>
<path d="M364 9V47" stroke="#7f8a82"/><path d="M365 9V47" stroke="#c6cfc8"/>
${SCREWS}
${drawGauge(five, 6)}
${drawGauge(week, 368)}
</svg>`
}

export const apollo: Style = { id: 'apollo', name: 'Apollo', palette, draw }
