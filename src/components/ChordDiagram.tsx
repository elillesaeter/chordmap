/** A chord box: strings vertical, frets horizontal, dots labelled with their interval from the root */
import type { KeyboardEvent } from 'react'
import { family, type MapQuality } from '../theory/chords'
import { intervalName, type PC } from '../theory/notes'
import type { Tuning } from '../theory/tunings'
import type { Voicing } from '../theory/voicings'

interface Props {
  v: Voicing
  tuning: Tuning
  /** Root of the chord the intervals are measured from */
  root: PC
  /** Colour for power chords, which have no quality of their own */
  chordQ: MapQuality
  title: string
  sub: string
  on: boolean
  onPick: () => void
}

export function ChordDiagram({ v, tuning, root, chordQ, title, sub, on, onPick }: Props) {
  const fr = v.frets, fretted = fr.filter((f): f is number => f != null && f > 0)
  const mx = fretted.length ? Math.max(...fretted) : 1, mn = fretted.length ? Math.min(...fretted) : 1
  const N = fr.length, start = mx <= 4 ? 1 : mn, rows = Math.max(4, mx - start + 1)
  const x = (s: number) => 34 + s * 17, top = 30, fh = 20, W = 34 + (N - 1) * 17 + 14, H = top + rows * fh + 6
  let bar = null
  if (v.bar && v.rs != null) {
    const r = fr[v.rs] as number
    let last = v.rs
    fr.forEach((f, s) => { if (f === r && s > last) last = s })
    if (fr.filter(f => f === r).length >= 3) bar = <rect className="dg-bar" x={x(v.rs) - 8} y={top + (r - start) * fh + 3} width={x(last) - x(v.rs) + 16} height={fh - 6} rx={7} />
  }
  const qc = v.q === 'pow' ? chordQ : family(v.q)
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick() } }
  return (
    <div className={`vd c-${qc}${on ? ' on' : ''}`} tabIndex={0} role="button" aria-pressed={on} onClick={onPick} onKeyDown={key}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-label={`${v.name} ${title}`}>
        {[...Array(rows + 1)].map((_, j) => {
          const nut = j === 0 && start === 1
          return <line key={'f' + j} className={nut ? 'dg-nut' : 'dg-fret'} x1={x(0)} x2={x(N - 1)} y1={top + j * fh} y2={top + j * fh} strokeWidth={nut ? 4 : 1.2} />
        })}
        {fr.map((_, s) => <line key={'s' + s} className="dg-str" x1={x(s)} x2={x(s)} y1={top} y2={top + rows * fh} strokeWidth={1} />)}
        {start > 1 && <text className="dg-pos" x={x(0) - 13} y={top + fh / 2}>{start}fr</text>}
        {bar}
        {fr.map((f, s) => {
          if (f == null || f === 0) return <text key={'d' + s} className="dg-top" x={x(s)} y={top - 9}>{f == null ? '×' : '○'}</text>
          const lab = intervalName((tuning.midi[s] + f) % 12, root), cy = top + (f - start + 0.5) * fh
          return <g key={'d' + s} className="dg-dot">
            {lab === 'R' && <circle className="ring" cx={x(s)} cy={cy} r={9.5} />}
            <circle cx={x(s)} cy={cy} r={7.5} /><text x={x(s)} y={cy}>{lab}</text>
          </g>
        })}
      </svg>
      <b>{v.name}</b>
      <small>{title}<br />{sub}</small>
    </div>
  )
}
