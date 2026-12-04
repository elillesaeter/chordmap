/**
 * Chord voicings: concrete ways to finger a chord.
 *
 * - Open chords use open strings (only some roots have one).
 * - Movable "barre" shapes: the E-shape has its root on the low E string, the A-shape
 *   on the A string. Slide the shape to change chord.
 * - Power chords: root, 5th and octave, no 3rd.
 * - Triads: three chord tones on three adjacent strings. An inversion says which
 *   chord tone is lowest: root position (root), 1st inversion (3rd), 2nd inversion (5th).
 * - CAGED: the five open shapes C, A, G, E and D, moved up the neck. Together they
 *   cover the whole neck for one chord.
 *
 * Frets are listed low string to high; null = string not played.
 */
import { CHORD_INTERVALS, SUFFIX, triadQuality, type Quality } from './chords'
import type { Chord } from './keys'
import type { PC } from './notes'
import { FRETS, mapShape, type Frets, type Tuning } from './tunings'

/** Movable shapes for standard six-string, relative to the root fret */
const TEMPLATES: Record<Quality, { E: Frets; A: Frets }> = {
  maj: { E: [0, 2, 2, 1, 0, 0], A: [null, 0, 2, 2, 2, 0] }, min: { E: [0, 2, 2, 0, 0, 0], A: [null, 0, 2, 2, 1, 0] },
  dim: { E: [0, 1, 2, 0, null, null], A: [null, 0, 1, 2, 1, null] }, dom7: { E: [0, 2, 0, 1, 0, 0], A: [null, 0, 2, 0, 2, 0] },
  maj7: { E: [0, null, 1, 1, 0, null], A: [null, 0, 2, 1, 2, 0] }, m7: { E: [0, 2, 0, 0, 0, 0], A: [null, 0, 2, 0, 1, 0] },
  m7b5: { E: [0, null, 0, 0, -1, null], A: [null, 0, 1, 0, 1, null] }, pow: { E: [0, 2, 2, null, null, null], A: [null, 0, 2, 2, null, null] },
}

/** Open chords by quality and root pitch class */
const OPEN: Partial<Record<Quality, Record<number, Frets>>> = {
  maj: { 0: [null, 3, 2, 0, 1, 0], 9: [null, 0, 2, 2, 2, 0], 7: [3, 2, 0, 0, 0, 3], 4: [0, 2, 2, 1, 0, 0], 2: [null, null, 0, 2, 3, 2] },
  min: { 9: [null, 0, 2, 2, 1, 0], 4: [0, 2, 2, 0, 0, 0], 2: [null, null, 0, 2, 3, 1] },
  dom7: { 0: [null, 3, 2, 3, 1, 0], 9: [null, 0, 2, 0, 2, 0], 7: [3, 2, 0, 0, 0, 1], 4: [0, 2, 0, 1, 0, 0], 2: [null, null, 0, 2, 1, 2], 11: [null, 2, 1, 2, 0, 2] },
  maj7: { 0: [null, 3, 2, 0, 0, 0], 9: [null, 0, 2, 1, 2, 0], 2: [null, null, 0, 2, 2, 2], 5: [null, null, 3, 2, 1, 0], 7: [3, 2, 0, 0, 0, 2], 4: [0, 2, 1, 1, 0, 0] },
  m7: { 9: [null, 0, 2, 0, 1, 0], 4: [0, 2, 0, 0, 0, 0], 2: [null, null, 0, 2, 1, 1] },
}

/** CAGED: the five open forms [frets, root pitch class of the open form] */
const CAGED: Partial<Record<Quality, Record<CagedLetter, [Frets, number]>>> = {
  maj: { C: [[null, 3, 2, 0, 1, 0], 0], A: [[null, 0, 2, 2, 2, 0], 9], G: [[3, 2, 0, 0, 0, 3], 7], E: [[0, 2, 2, 1, 0, 0], 4], D: [[null, null, 0, 2, 3, 2], 2] },
  min: { C: [[null, 3, 1, 0, 1, 3], 0], A: [[null, 0, 2, 2, 1, 0], 9], G: [[3, 1, 0, 0, 3, 3], 7], E: [[0, 2, 2, 0, 0, 0], 4], D: [[null, null, 0, 2, 3, 1], 2] },
  dom7: { C: [[null, 3, 2, 3, 1, 0], 0], A: [[null, 0, 2, 0, 2, 0], 9], G: [[3, 2, 0, 0, 0, 1], 7], E: [[0, 2, 0, 1, 0, 0], 4], D: [[null, null, 0, 2, 1, 2], 2] },
}
export type CagedLetter = 'C' | 'A' | 'G' | 'E' | 'D'
export const CAGED_ORDER: CagedLetter[] = ['C', 'A', 'G', 'E', 'D']

/** What a voicing is, so the UI can describe it in any language */
export type VoicingKind =
  | { kind: 'open' }
  | { kind: 'shape'; shape: 'E' | 'A'; string: number; fret: number }
  | { kind: 'lowString'; shape: 'E'; string: number; tone: 'root' | '5th' }
  | { kind: 'power'; string: number; fret: number; oneFinger: boolean }
  | { kind: 'triad'; inversion: number; lower: boolean }

export interface Voicing {
  frets: Frets
  name: string
  q: Quality
  label: VoicingKind
  /** Draw a barre across the root fret */
  bar?: boolean
  /** String with the shape's root */
  rs?: number
}

export type VoicingCategory = 'base' | 'sev' | 'pow' | 'tri'

/** The E- or A-shape for this root, at the lowest fret that fits */
function shapeAt(t: Tuning, rootPc: PC, q: Quality, str: 'E' | 'A') {
  const tpl = TEMPLATES[q][str]
  let r = (rootPc - (str === 'E' ? 4 : 9) + 12) % 12
  if (tpl.some(x => x != null && x + r < 0)) r += 12
  const frets = mapShape(t, tpl.map(x => (x == null ? null : x + r))), rs = t.extra + (str === 'E' ? 0 : 1)
  return { frets, r: frets[rs] as number, rs, t: r }
}

/** Power chord (root, 5th, octave) with its root on string s, for any tuning */
function powerAt(t: Tuning, rootPc: PC, s: number) {
  if (s + 2 >= t.midi.length) return null
  const f0 = (((rootPc - t.midi[s]) % 12) + 12) % 12
  for (const b of [f0, f0 + 12]) {
    const m = t.midi[s] + b, fr = [b, m + 7 - t.midi[s + 1], m + 12 - t.midi[s + 2]]
    if (fr.some(x => x < 0 || x > FRETS) || Math.max(...fr) - Math.min(...fr) > 3) continue
    const frets: Frets = Array(t.midi.length).fill(null)
    fr.forEach((x, j) => (frets[s + j] = x))
    return { frets, r: b, one: fr.every(x => x === b) }
  }
  return null
}

/** Extended range: add the root (or else the 5th) on the string below an E-shape, if it falls inside the shape */
function withLowString(t: Tuning, v: Voicing, c: Chord) {
  const s = (v.rs as number) - 1
  if (s < 0) return null
  const fs = v.frets.filter((x): x is number => x != null), lo = Math.min(...fs) - 1, hi = Math.max(...fs) + 1
  for (const [iv, nm] of [[0, 'root'], [CHORD_INTERVALS[v.q][2], '5th']] as const)
    for (let f = Math.max(0, lo); f <= hi; f++)
      if ((t.midi[s] + f) % 12 === (c.root + iv) % 12) { const frets = v.frets.slice(); frets[s] = f; return { frets, nm } }
  return null
}

export interface TriadPlace { fr: number[]; mn: number; mx: number; inv: number }

/** Every close-voiced triad of chord c on three adjacent strings, from the nut up to maxFret, lowest first */
export function triadRun(t: Tuning, c: Chord, set: number[], maxFret: number, maxSpan: number): TriadPlace[] {
  const tp = CHORD_INTERVALS[triadQuality(c.q)].map(i => (c.root + i) % 12), res: TriadPlace[] = []
  for (let a = 0; a <= maxFret; a++) for (let b = 0; b <= maxFret; b++) for (let d = 0; d <= maxFret; d++) {
    const fr = [a, b, d], pcs = fr.map((f, j) => (t.midi[set[j]] + f) % 12)
    if (new Set(pcs).size < 3 || !pcs.every(p => tp.includes(p))) continue
    const mx = Math.max(...fr), mn = Math.min(...fr)
    if (mx - mn > maxSpan) continue
    res.push({ fr, mn, mx, inv: tp.indexOf(pcs[0]) })
  }
  return res.sort((x, y) => x.mn - y.mn || x.mx - y.mx)
}

/** The lowest triad of each inversion on the top three strings, then on the three below */
function triadVoicings(t: Tuning, c: Chord): Voicing[] {
  const tq = triadQuality(c.q), res: Voicing[] = [], N = t.midi.length
  ;[[N - 3, N - 2, N - 1], [N - 4, N - 3, N - 2]].forEach((set, si) => {
    const best: Record<number, TriadPlace> = {}
    triadRun(t, c, set, 15, 3).forEach(p => { if (!best[p.inv]) best[p.inv] = p })
    Object.values(best).sort((x, y) => x.mn - y.mn).forEach(p => {
      const frets: Frets = Array(N).fill(null)
      set.forEach((s, j) => (frets[s] = p.fr[j]))
      res.push({ frets, name: c.rootName + SUFFIX[tq], label: { kind: 'triad', inversion: p.inv, lower: si === 1 }, q: tq })
    })
  })
  return res
}

/** All voicings of chord c in one category, without duplicates */
export function voicings(t: Tuning, c: Chord, cat: VoicingCategory): Voicing[] {
  const out: Voicing[] = [], add = (v: Voicing) => { if (!out.some(o => o.frets.join() === v.frets.join())) out.push(v) }
  if (cat === 'base' || cat === 'sev') {
    const q = cat === 'base' ? c.q : c.q7, name = cat === 'base' ? c.name : c.name7
    const open = OPEN[q]?.[c.root]
    if (open) add({ frets: mapShape(t, open), name, label: { kind: 'open' }, q })
    ;(['E', 'A'] as const).forEach(s => {
      const { frets, r, rs, t: shift } = shapeAt(t, c.root, q, s)
      const v: Voicing = { frets, name, label: shift === 0 ? { kind: 'open' } : { kind: 'shape', shape: s, string: rs, fret: r }, q,
        bar: shift > 0 && !['dim', 'm7b5'].includes(q), rs }
      add(v)
      if (s === 'E' && t.extra > 0) {
        const x = withLowString(t, v, c)
        if (x) add({ ...v, frets: x.frets, label: { kind: 'lowString', shape: 'E', string: rs - 1, tone: x.nm } })
      }
    })
  } else if (cat === 'pow') {
    if (c.q !== 'dim') for (let s = 0; s <= t.extra + 1; s++) {
      const p = powerAt(t, c.root, s)
      if (p) add({ frets: p.frets, name: c.rootName + '5', label: { kind: 'power', string: s, fret: p.r, oneFinger: p.one }, q: 'pow' })
    }
  } else triadVoicings(t, c).forEach(add)
  return out
}

export interface CagedShape { L: CagedLetter; frets: Frets; lo: number; hi: number }

/** Every CAGED shape of chord c that fits on the neck, lowest first. null for chords CAGED doesn't cover (diminished). */
export function cagedShapes(t: Tuning, c: Chord): CagedShape[] | null {
  const set = CAGED[c.q]
  if (!set) return null
  const out: CagedShape[] = []
  for (const L of CAGED_ORDER) {
    const [tpl, base] = set[L], r0 = (c.root - base + 12) % 12
    for (const r of [r0, r0 + 12]) {
      const frets = mapShape(t, tpl.map(x => (x == null ? null : x + r))), fs = frets.filter((x): x is number => x != null)
      if (Math.max(...fs) > FRETS) continue
      out.push({ L, frets, lo: Math.min(...fs), hi: Math.max(...fs) })
    }
  }
  return out.sort((a, b) => a.lo - b.lo)
}
