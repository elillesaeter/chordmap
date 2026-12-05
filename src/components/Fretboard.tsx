/**
 * The guitar neck, drawn from props only: which notes to show, what role each one has,
 * which label to print, shaded regions (boxes, shapes) and rings (picked voicing, pivots).
 * Strings are indexed 0 = lowest; fret 0 is the open string, beside the nut.
 * Horizontal: nut on the left, high e on top. Vertical (phones): nut on top, low string on the left.
 */
import { Fragment } from 'react'
import type { MapQuality } from '../theory/chords'
import { FRETS, type Tuning } from '../theory/tunings'
import { useT } from '../i18n'

export type NoteRole =
  | 'scale'      // plain scale note
  | 'chordSoft'  // chord tone, outlined in the chord's colour
  | 'chord'      // chord tone, filled
  | 'root'       // chord root, filled with a white ring
  | 'tension'    // a colour note outside the chord, e.g. the blue note
  | 'focus'      // the note being explored
  | 'landmark'   // a note on a fret dot, the anchors for learning the neck
  | 'question' | 'correct' | 'wrong'

export type LabelMode = 'name' | 'degree' | 'interval' | 'hidden'

export interface FretNote {
  string: number
  fret: number
  role: NoteRole
  /** Colour of chord roles */
  quality?: MapQuality
  labels: { name: string; degree: string; interval: string }
  /** Fixed text that ignores labelMode, e.g. '?' in the quiz */
  text?: string
  /** Signature note of the mode (purple ring) */
  signature?: boolean
  /** Root of the key (underlined) */
  keyRoot?: boolean
}

export interface Region { lo: number; hi: number; s0: number; s1: number; label?: string; alt?: boolean }
export interface Ring { string: number; fret: number; dashed?: boolean }

interface Props {
  tuning: Tuning
  notes: FretNote[]
  labelMode: LabelMode
  regions?: Region[]
  rings?: Ring[]
  onNoteClick?: (string: number, fret: number) => void
  /** Draw the neck up to this fret (default: all) */
  lastFret?: number
  /** Strings drawn at full strength; the others are dimmed (default: all) */
  activeStrings?: number[]
  orientation?: 'horizontal' | 'vertical'
  /** Tighter frets and strings, for small screens */
  compact?: boolean
}

const ROLE_CLASS: Record<NoteRole, (q?: MapQuality) => string> = {
  scale: () => 'fs', chordSoft: q => `fs fc q-${q}`, chord: q => `ft q-${q}`, root: q => `ft q-${q} root`,
  tension: () => 'fb', focus: () => 'fn', landmark: () => 'flm', question: () => 'fq', correct: () => 'fok', wrong: () => 'fbad',
}
const INLAYS = [3, 5, 7, 9, 12, 15, 17]

export function Fretboard({ tuning, notes, labelMode, regions = [], rings = [], onNoteClick, lastFret = FRETS, activeStrings, orientation = 'horizontal', compact = false }: Props) {
  const t = useT()
  const N = tuning.midi.length, L = N - 1, H = orientation === 'horizontal'
  // Positions: "along" runs from the nut up the neck, "across" from string to string
  const fw = compact ? 29 : H ? 44 : 46, gap = compact ? 19 : H ? 26 : 44
  const along = (f: number) => (f === 0 ? (compact ? -13 : -20) : (f - 0.5) * fw)
  const across = (s: number) => (H ? (L - s) * gap : s * gap)
  const nut = compact ? 34 : 58, side = H ? (compact ? 16 : 34) : 44
  const len = lastFret * fw, width = L * gap
  const xy = (a: number, c: number) => (H ? { x: nut + a, y: side + c } : { x: side + c, y: nut + a })
  const pt = (s: number, f: number) => xy(along(f), across(s))
  const W = H ? nut + len + 12 : side + width + 26, Ht = H ? side + width + 44 : nut + len + 12
  const off = (s: number) => (activeStrings && !activeStrings.includes(s) ? ' off' : '')
  const seg = (cls: string, a0: number, c0: number, a1: number, c1: number, key: string, sw?: string) => {
    const p = xy(a0, c0), q = xy(a1, c1)
    return <line key={key} className={cls} x1={p.x} y1={p.y} x2={q.x} y2={q.y} strokeWidth={sw} />
  }
  const frets = [...Array(lastFret)].map((_, i) => i + 1)
  // Fret numbers sit beside the neck, the inlay dots next to them
  const numAt = (f: number) => (H ? { x: nut + along(f), y: side + width + 22 } : { x: side - 30, y: nut + along(f) })
  const dotAt = (f: number, k: number) => (H ? { x: nut + along(f) + k * 7, y: side + width + 34 } : { x: side - 18, y: nut + along(f) + k * 7 })

  return (
    <svg className={'neck' + (H ? '' : ' vertical')} viewBox={`0 0 ${W} ${Ht}`} role="img" aria-label={t.neck.aria}
      onClick={e => {
        const d = (e.target as Element).closest('[data-s]') as SVGElement | null
        if (d && onNoteClick) onNoteClick(+d.dataset.s!, +d.dataset.f!)
      }}>
      {H ? <rect className="fwood" x={nut} y={side - 12} width={len} height={width + 24} rx={3} />
        : <rect className="fwood" x={side - 14} y={nut} width={width + 28} height={len} rx={3} />}
      {regions.map((r, i) => {
        const a = r.lo === 0 ? -30 : (r.lo - 1) * fw + 3, b = r.hi * fw - 3
        const c0 = Math.min(across(r.s0), across(r.s1)) - 14, c1 = Math.max(across(r.s0), across(r.s1)) + 14
        const p = xy(a, c0), q = xy(b, c1)
        return <Fragment key={'r' + i}>
          <rect className={'rg' + (r.alt ? ' alt' : '')} x={p.x} y={p.y} width={q.x - p.x} height={q.y - p.y} rx={8} />
          {r.label && (H ? <text className="rgl" x={(p.x + q.x) / 2} y={p.y - 5}>{r.label}</text>
            : <text className="rgl" x={q.x + 4} y={(p.y + q.y) / 2} textAnchor="start">{r.label}</text>)}
        </Fragment>
      })}
      {frets.map(f => seg('fwire', f * fw, -12, f * fw, width + 12, 'w' + f))}
      {frets.map(f => { const p = numAt(f); return <text key={'n' + f} className="fnum" x={p.x} y={p.y} dominantBaseline="central">{f}</text> })}
      {frets.filter(f => INLAYS.includes(f)).flatMap(f => (f === 12 ? [-1, 1] : [0]).map(k => {
        const p = dotAt(f, k)
        return <circle key={`i${f}${k}`} className="finlay" cx={p.x} cy={p.y} r={2.5} />
      }))}
      {seg('fnut', 0, -12, 0, width + 12, 'nut')}
      {tuning.midi.map((_, s) => {
        const p = pt(s, 0)
        return <Fragment key={'s' + s}>
          {seg('fstr' + off(s), 0, across(s), len, across(s), 'l', (0.85 + (L - s) * 0.32).toFixed(2))}
          <text className={'fsn' + off(s)} x={H ? (compact ? 8 : 12) : p.x} y={H ? p.y : 12}>{tuning.names[s]}</text>
        </Fragment>
      })}
      {notes.map(n => {
        const cls = ROLE_CLASS[n.role](n.quality) + (n.signature ? ' fx' : '') + (n.keyRoot ? ' fkey' : '')
        const txt = n.text ?? (labelMode === 'hidden' ? '' : n.labels[labelMode])
        const p = pt(n.string, n.fret)
        return <g key={n.string + ':' + n.fret} className={'fd ' + cls} data-s={n.string} data-f={n.fret}>
          {n.role === 'root' && <circle className="ring" cx={p.x} cy={p.y} r={14} />}
          <circle cx={p.x} cy={p.y} r={10.5} />
          <text x={p.x} y={p.y}>{txt}</text>
        </g>
      })}
      {rings.map((r, i) => { const p = pt(r.string, r.fret); return <circle key={'ring' + i} className={r.dashed ? 'shring' : 'vring'} cx={p.x} cy={p.y} r={r.dashed ? 14.5 : 16.5} /> })}
    </svg>
  )
}

/** Collects notes keyed by position; a later note at the same string and fret replaces the earlier one */
export function noteMap() {
  const m = new Map<string, FretNote>()
  return { set: (n: FretNote) => m.set(n.string + ':' + n.fret, n), list: () => [...m.values()] }
}
