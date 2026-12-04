import type { KeyboardEvent } from 'react'
import { useT } from '../../i18n'
import { movesOf, type Chord } from '../../theory/keys'
import { useApp } from './app'

const CX = 200, CY = 200, R_OUTER = 158, R_INNER = 92, STEP = 2 * Math.PI / 7
const pos = (c: Chord) => {
  const a = -Math.PI / 2 + c.slot * STEP, r = c.ring === 'outer' ? R_OUTER : R_INNER
  return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) }
}

export function ChordMap() {
  const t = useT(), { key, c: selC, pickChord } = useApp()
  const sel = selC.id, out = new Set(movesOf(key, sel)), chords = Object.values(key.chords)
  const P = Object.fromEntries(chords.map(c => [c.id, pos(c)]))
  // Every move as an arrow; the selected chord's arrows last, so they are drawn on top
  const all: [string, string][] = []
  chords.forEach(c => movesOf(key, c.id).forEach(b => all.push([c.id, b])))
  all.sort((p, q) => Number(p[0] === sel) - Number(q[0] === sel))
  const pick = (e: { target: EventTarget }) => { const n = (e.target as Element).closest('[data-id]') as SVGElement | null; if (n) { pickChord(n.dataset.id!); return true } return false }
  const onKey = (e: KeyboardEvent) => { if ((e.key === 'Enter' || e.key === ' ') && pick(e)) e.preventDefault() }
  return (
    <section className="panel">
      <p className="label">{t.map.label}</p>
      <div id="graph" onClick={pick} onKeyDown={onKey}>
        <svg viewBox="0 0 400 400" role="img" aria-label={t.map.aria(key.name)}>
          <defs>
            {['ah-dim', 'ah-hi'].map(id => <marker key={id} id={id} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" /></marker>)}
          </defs>
          {all.map(([a, b]) => {
            const A = P[a], B = P[b], ra = key.chords[a].ring === 'outer' ? 25 : 20, rb = key.chords[b].ring === 'outer' ? 25 : 20
            const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d
            const mx = (A.x + B.x) / 2 - uy * d * 0.13, my = (A.y + B.y) / 2 + ux * d * 0.13
            const sx = A.x + ux * ra, sy = A.y + uy * ra, L = Math.hypot(B.x - mx, B.y - my)
            const ex = B.x - (B.x - mx) / L * (rb + 3), ey = B.y - (B.y - my) / L * (rb + 3), hi = a === sel
            return <path key={a + '>' + b} className={'edge' + (hi ? ' out' : '')} markerEnd={`url(#${hi ? 'ah-hi' : 'ah-dim'})`}
              d={`M${sx.toFixed(1)},${sy.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`} />
          })}
          {chords.map(c => {
            const { x, y } = P[c.id], o = c.ring === 'outer', cls = c.id === sel ? 'sel' : out.has(c.id) ? 'next' : 'fade'
            return (
              <g key={c.id} className={`node q-${c.q} ${cls}`} data-id={c.id} tabIndex={0} role="button" aria-label={c.name}>
                <circle cx={x.toFixed(1)} cy={y.toFixed(1)} r={o ? 25 : 20} />
                <text x={x.toFixed(1)} y={(y - (o ? 3 : 2)).toFixed(1)} fontSize={c.name.length > 3 ? 13 : o ? 16 : 14}>{c.name}</text>
                <text className="roman" x={x.toFixed(1)} y={(y + (o ? 12 : 10)).toFixed(1)}>{c.id}</text>
              </g>
            )
          })}
        </svg>
      </div>
      <div className="legend">
        {(['maj', 'min', 'dom7', 'dim'] as const).map(q => <span key={q}><i className={'bg-' + q}></i>{t.map.legend[q]}</span>)}
      </div>
      <p className="hint">{t.map.hint}</p>
    </section>
  )
}
