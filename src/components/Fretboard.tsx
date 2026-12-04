/**
 * The guitar neck, drawn from props only: which notes to show, what role each one has,
 * which label to print, shaded regions (boxes, shapes) and rings (picked voicing, pivots).
 * Strings are indexed 0 = lowest; fret 0 is the open string, left of the nut.
 */
import { Fragment } from 'react'
import type { MapQuality } from '../theory/chords'
import { FRETS, type Tuning } from '../theory/tunings'
import { useT } from '../i18n'

export type NoteRole =
  | 'scale'      // plain scale note
  | 'chordSoft'  // chord tone, outlined in the chord's colour
  | 'chord'      // chord tone, filled
  | 'root'       // chord root, filled with a strong outline
  | 'tension'    // a colour note outside the chord, e.g. the blue note
  | 'focus'      // the note being explored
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
}

const ROLE_CLASS: Record<NoteRole, (q?: MapQuality) => string> = {
  scale: () => 'fs', chordSoft: q => `fs fc q-${q}`, chord: q => `ft q-${q}`, root: q => `ft q-${q} root`,
  tension: () => 'fb', focus: () => 'fn', question: () => 'fq', correct: () => 'fok', wrong: () => 'fbad',
}

const LABEL_KEY = { name: 'name', degree: 'degree', interval: 'interval' } as const

export function Fretboard({ tuning, notes, labelMode, regions = [], rings = [], onNoteClick, lastFret = FRETS }: Props) {
  const t = useT()
  const N = tuning.midi.length, L = N - 1, fw = 44, x0 = 40, top = 34, gap = 26, W = x0 + lastFret * fw + 12, H = top + L * gap + 30
  const fx = (f: number) => (f === 0 ? 20 : x0 + (f - 0.5) * fw), sy = (s: number) => top + (L - s) * gap
  const frets = [...Array(lastFret)].map((_, i) => i + 1)
  return (
    <svg className="neck" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.neck.aria}
      onClick={e => {
        const d = (e.target as Element).closest('[data-s]') as SVGElement | null
        if (d && onNoteClick) onNoteClick(+d.dataset.s!, +d.dataset.f!)
      }}>
      <rect className="fwood" x={x0} y={top - 8} width={lastFret * fw} height={L * gap + 16} rx={3} />
      {[3, 5, 7, 9, 15, 17].filter(f => f <= lastFret).map(f => <circle key={f} className="finlay" cx={x0 + (f - 0.5) * fw} cy={top + L / 2 * gap} r={5} />)}
      {lastFret >= 12 && <>
        <circle className="finlay" cx={x0 + 11.5 * fw} cy={top + (L / 2 - 1) * gap} r={5} />
        <circle className="finlay" cx={x0 + 11.5 * fw} cy={top + (L / 2 + 1) * gap} r={5} />
      </>}
      {regions.map((r, i) => {
        const a = r.lo === 0 ? x0 - 30 : x0 + (r.lo - 1) * fw + 3, b = x0 + r.hi * fw - 3, y0 = sy(r.s1) - 14, y1 = sy(r.s0) + 14
        return <Fragment key={'r' + i}>
          <rect className={'rg' + (r.alt ? ' alt' : '')} x={a} y={y0} width={b - a} height={y1 - y0} rx={8} />
          {r.label && <text className="rgl" x={(a + b) / 2} y={y0 - 5}>{r.label}</text>}
        </Fragment>
      })}
      {frets.map(f => <Fragment key={'f' + f}>
        <line className="fwire" x1={x0 + f * fw} x2={x0 + f * fw} y1={top - 8} y2={top + L * gap + 8} />
        <text className="fnum" x={fx(f)} y={H - 6}>{f}</text>
      </Fragment>)}
      <line className="fnut" x1={x0} x2={x0} y1={top - 8} y2={top + L * gap + 8} />
      {tuning.midi.map((_, s) => <Fragment key={'s' + s}>
        <line className="fstr" x1={x0} x2={W - 12} y1={sy(s)} y2={sy(s)} strokeWidth={(0.85 + (L - s) * 0.32).toFixed(2)} />
        <text className="fsn" x={6} y={sy(s)}>{tuning.names[s]}</text>
      </Fragment>)}
      {notes.map(n => {
        const cls = ROLE_CLASS[n.role](n.quality) + (n.signature ? ' fx' : '') + (n.keyRoot ? ' fkey' : '')
        const txt = n.text ?? (labelMode === 'hidden' ? '' : n.labels[LABEL_KEY[labelMode]])
        return <g key={n.string + ':' + n.fret} className={'fd ' + cls} data-s={n.string} data-f={n.fret}>
          <circle cx={fx(n.fret)} cy={sy(n.string)} r={10.5} />
          <text x={fx(n.fret)} y={sy(n.string)}>{txt}</text>
        </g>
      })}
      {rings.map((r, i) => <circle key={'ring' + i} className={r.dashed ? 'shring' : 'vring'} cx={fx(r.fret)} cy={sy(r.string)} r={r.dashed ? 14.5 : 14} />)}
    </svg>
  )
}

/** Collects notes keyed by position; a later note at the same string and fret replaces the earlier one */
export function noteMap() {
  const m = new Map<string, FretNote>()
  return { set: (n: FretNote) => m.set(n.string + ':' + n.fret, n), list: () => [...m.values()] }
}
