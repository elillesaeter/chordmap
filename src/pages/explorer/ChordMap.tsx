/**
 * The chord map: the key's chords on an outer ring in circle-of-fifths order (tonic on top),
 * borrowed dominant 7ths on an inner ring beside the chord they pull into.
 * Arrows show where the selected chord usually goes; the rest fade.
 */
import type { KeyboardEvent } from 'react'
import { useT } from '../../i18n'
import { movesOf, type Chord, type Key } from '../../theory/keys'
import { useApp } from './app'

const CX = 200, CY = 200, R_OUTER = 158, R_INNER = 88, STEP = 2 * Math.PI / 7
const pos = (key: Key, c: Chord) => {
  const slot = c.target ? key.chords[c.target].slot : c.slot, a = -Math.PI / 2 + slot * STEP, r = c.ring === 'outer' ? R_OUTER : R_INNER
  return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a), r: c.ring === 'outer' ? 30 : 22 }
}

export function ChordMap() {
  const t = useT(), { s, key, c: selC, pickChord } = useApp()
  const sel = selC.id, out = movesOf(key, sel), chords = Object.values(key.chords)
  const playingId = s.playing && s.cur >= 0 ? s.prog[s.cur] : null
  const A = pos(key, selC)
  const pick = (e: { target: EventTarget }) => { const n = (e.target as Element).closest('[data-id]') as SVGElement | null; if (n) { pickChord(n.dataset.id!); return true } return false }
  const onKey = (e: KeyboardEvent) => { if ((e.key === 'Enter' || e.key === ' ') && pick(e)) e.preventDefault() }
  return (
    <div id="graph" className="map" onClick={pick} onKeyDown={onKey}>
      <svg viewBox="0 0 400 400" role="img" aria-label={t.map.aria(key.name)}>
        <defs><marker id="ah" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" /></marker></defs>
        <circle className="ringline" cx={CX} cy={CY} r={R_OUTER} />
        <circle className="ringline" cx={CX} cy={CY} r={R_INNER} />
        {out.map(b => {
          const B = pos(key, key.chords[b]), dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d
          return <line key={b} className="edge" x1={A.x + ux * (A.r + 4)} y1={A.y + uy * (A.r + 4)} x2={B.x - ux * (B.r + 6)} y2={B.y - uy * (B.r + 6)} markerEnd="url(#ah)" />
        })}
        {chords.map(c => {
          const { x, y, r } = pos(key, c), o = c.ring === 'outer', cls = c.id === sel ? 'sel' : out.includes(c.id) ? 'next' : 'fade'
          return (
            <g key={c.id} className={`node ${c.q} ${cls}${c.id === playingId ? ' playing' : ''}`} data-id={c.id} tabIndex={0} role="button" aria-label={`${c.name}, ${c.id}`} aria-pressed={c.id === sel}>
              <circle cx={x} cy={y} r={r} />
              <text className="nn" x={x} y={y - (o ? 4 : 3)} fontSize={o ? (c.name.length > 3 ? 15 : 19) : 12}>{c.name}</text>
              <text className="nr" x={x} y={y + (o ? 13 : 10)}>{c.id}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
