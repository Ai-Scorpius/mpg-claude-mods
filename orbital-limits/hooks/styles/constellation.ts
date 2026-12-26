import { colorOf, FONT, PANEL_HEIGHT, PANEL_WIDTH } from '../gauge'
import type { Gauge, Style } from '../gauge'

const palette = { five: '#8df0cf', week: '#f2a7d0', high: '#ffc266', critical: '#ff7b7b' }

// Eleven stars a figure: the first at 0%, then one for each 10%.
const FIGURES = {
  five: [[214, 38], [227, 24], [241, 15], [254, 27], [265, 41], [279, 33], [289, 17], [303, 12], [315, 26], [328, 40], [342, 30]],
  week: [[214, 16], [226, 21], [238, 17], [251, 24], [263, 34], [276, 43], [291, 40], [297, 25], [312, 17], [328, 21], [342, 13]],
} as const

function drawGauge(g: Gauge, x: number): string {
  const color = colorOf(g, palette)
  const percent = Math.min(100, g.percent ?? 0)
  const stars = FIGURES[g.kind]
  let lit = ''
  let dots = ''

  stars.forEach(([sx, sy], i) => {
    const next = stars[i + 1]
    const share = Math.min(1, Math.max(0, percent / 10 - i))

    if (next !== undefined && share > 0) {
      const ex = (sx + (next[0] - sx) * share).toFixed(1)
      const ey = (sy + (next[1] - sy) * share).toFixed(1)
      lit += `<path d="M${sx} ${sy}L${ex} ${ey}"/>`
    }
    const isLit = percent > 0 && percent >= i * 10
    dots += isLit
      ? `<circle cx="${sx}" cy="${sy}" r="5" fill="${color}" opacity="0.2"/><circle cx="${sx}" cy="${sy}" r="${i % 3 === 0 ? 2.8 : 2.1}" fill="#fffdf6"/>`
      : `<circle cx="${sx}" cy="${sy}" r="${i % 3 === 0 ? 2 : 1.5}" fill="#8a7bb0"/>`
  })

  return `<g transform="translate(${x} 0)">
<text x="20" y="37" class="value" fill="${color}">${g.percent === null ? '--' : g.percent}<tspan class="unit" dx="2">%</tspan></text>
<text x="90" y="24" class="label">${g.label}</text>
<text x="90" y="41" class="reset">${g.reset}</text>
<polyline points="${stars.map(star => star.join(',')).join(' ')}" fill="none" stroke="#54467c" stroke-width="1" stroke-dasharray="2 3"/>
<g stroke="${color}" stroke-width="1.5" stroke-linecap="round">${lit}</g>
${dots}
</g>`
}

// A faint field, thicker along the band that crosses the panel.
const FIELD = Array.from({ length: 70 }, (_, i) => {
  const x = (i * 197.3) % 728
  const spread = ((i * 61.7) % 40) - 20
  const y = Math.min(53, Math.max(3, 48 - x * 0.055 + spread * (i % 3 === 0 ? 1.4 : 0.5)))

  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 7 === 0 ? 0.9 : 0.5}" opacity="${(0.15 + ((i * 7) % 10) / 28).toFixed(2)}"/>`
}).join('')

function draw(five: Gauge, week: Gauge): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${PANEL_WIDTH}" height="${PANEL_HEIGHT}" viewBox="0 0 ${PANEL_WIDTH} ${PANEL_HEIGHT}">
<defs>
<linearGradient id="night" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#1a1238"/><stop offset="0.55" stop-color="#2a1a4a"/><stop offset="1" stop-color="#3a1b4c"/></linearGradient>
</defs>
<style>
text { ${FONT} }
.value { font-size: 27px; font-weight: 400; }
.unit { font-size: 14px; }
.label { font-size: 13px; font-weight: 600; fill: #f3edff; }
.reset { font-size: 12px; fill: #c1b3e0; }
</style>
<rect x="0.5" y="0.5" width="${PANEL_WIDTH - 1}" height="${PANEL_HEIGHT - 1}" rx="18" fill="url(#night)" stroke="#5b4688"/>
<g fill="#efe6ff">${FIELD}</g>
${drawGauge(five, 4)}
${drawGauge(week, 368)}
</svg>`
}

export const constellation: Style = { id: 'constellation', name: 'Constellation', palette, draw }
