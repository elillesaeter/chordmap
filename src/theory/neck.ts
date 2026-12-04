/**
 * Scale positions ("boxes") on the neck.
 *
 * A box is the scale played in one hand position across all strings. Deal the scale's
 * pitches in order, low string to high, a fixed number per string: 2 for a pentatonic
 * (the five classic boxes), 3 for a seven-note scale (three-notes-per-string positions).
 * Starting on each scale note gives the next box up the neck. Because this works on
 * pitches, not on memorised shapes, it works for any tuning.
 */
import type { Chord, Key, ScaleView } from './keys'
import { viewIntervals } from './keys'
import { MODES } from './modes'
import type { PC } from './notes'
import { FRETS, type Tuning } from './tunings'
import type { CagedShape } from './voicings'

export interface Box {
  /** [lowest, highest] fret on each string */
  win: [number, number][]
  /** Starting fret on the lowest string */
  f0: number
}

/** The box that starts on startPc on the lowest string, n notes per string, at the lowest fret where it fits */
export function box(t: Tuning, pcs: PC[], startPc: PC, n: number): Box | null {
  const N = t.midi.length
  let f0 = (((startPc - t.midi[0]) % 12) + 12) % 12
  for (let tries = 0; tries < 3; tries++) {
    const seq: number[] = []
    for (let p = t.midi[0] + f0; seq.length < N * n; p++) if (pcs.includes(p % 12)) seq.push(p)
    const win: [number, number][] = []
    let neg = false
    for (let s = 0; s < N; s++) {
      const fs = seq.slice(s * n, s * n + n).map(p => p - t.midi[s])
      if (Math.min(...fs) < 0) neg = true
      win.push([Math.min(...fs), Math.max(...fs)])
    }
    if (neg) { f0 += 12; continue }
    return { win, f0 }
  }
  return null
}

/** The five boxes of a minor pentatonic, box 1 starting on the root */
export function pentBoxes(t: Tuning, minorRoot: PC) {
  const pent = [0, 3, 5, 7, 10].map(i => (minorRoot + i) % 12)
  return pent.map(p => box(t, pent, p, 2))
}

/**
 * The scale positions for a key, numbered 1–5 (pentatonic) or 1–7 (seven-note scales).
 * Major pentatonic boxes are numbered from the relative minor, so box 1 is the same
 * shape in C major and A minor, the way guitar lessons teach it.
 */
export function positions(t: Tuning, key: Key, view: ScaleView): (Box | null)[] {
  const M = MODES[key.mode]
  if (view === 'full' || view === 'harm') {
    const pcs = viewIntervals(M, view).map(i => (key.root + i) % 12)
    return pcs.map(p => box(t, pcs, p, 3))
  }
  const pent = M.pent.map(i => (key.root + i) % 12), start = M.pent.includes(4) ? (key.root + 9) % 12 : key.root
  return [...pent].sort((a, b) => (a - start + 12) % 12 - (b - start + 12) % 12).map(p => box(t, pent, p, 2))
}

export interface PlacedBox { k: number; f0: number; win: [number, number][] }

/**
 * Place the chosen boxes (1-based numbers in ks) in whichever octave keeps them closest
 * together, so e.g. 5-1-2 shows as one connected run. Result is sorted by fret.
 */
export function placeBoxes(ks: number[], all: (Box | null)[]): PlacedBox[] {
  const bs = ks.map(k => ({ k, b: all[k - 1] })).filter((x): x is { k: number; b: Box } => !!x.b)
  if (!bs.length) return []
  let best: { span: number; lo: number; offs: number[] } | null = null
  const acc: number[] = []
  const rec = (i: number) => {
    if (i === bs.length) {
      const wins = bs.map((x, j) => x.b.win.map(([lo, hi]) => [lo + acc[j], hi + acc[j]]))
      const lo = Math.min(...wins.flat().map(w => w[0])), hi = Math.max(...wins.flat().map(w => w[1]))
      if (lo < 0 || hi > FRETS) return
      if (!best || hi - lo < best.span || (hi - lo === best.span && lo < best.lo)) best = { span: hi - lo, lo, offs: [...acc] }
      return
    }
    for (const o of [-12, 0, 12]) { acc.push(o); rec(i + 1); acc.pop() }
  }
  rec(0)
  const offs = best ? (best as { offs: number[] }).offs : bs.map(() => 0)
  return bs
    .map((x, j) => ({ k: x.k, f0: x.b.f0 + offs[j], win: x.b.win.map(([lo, hi]) => [lo + offs[j], hi + offs[j]] as [number, number]) }))
    .sort((a, b) => Math.min(...a.win.map(w => w[0])) - Math.min(...b.win.map(w => w[0])))
}

/** The chord's own pentatonic: minor pentatonic for minor chords, major for the rest */
export const chordPent = (c: Chord) => (c.q === 'min' ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]).map(i => (c.root + i) % 12)

/** The box of the chord's own pentatonic that holds most of a CAGED shape */
export function boxForShape(t: Tuning, c: Chord, sh: CagedShape) {
  const mr = c.q === 'min' ? c.root : (c.root + 9) % 12
  let best: { win: [number, number][]; k: number; score: number } | null = null
  pentBoxes(t, mr).forEach((b, k) => {
    if (!b) return
    ;[-12, 0, 12].forEach(o => {
      const win = b.win.map(([lo, hi]) => [lo + o, hi + o] as [number, number])
      if (win.some(([lo, hi]) => lo < 0 || hi > FRETS)) return
      const score = sh.frets.reduce((n: number, f, s) => n + (f != null && f >= win[s][0] && f <= win[s][1] ? 1 : 0), 0)
      if (!best || score > best.score) best = { win, k: k + 1, score }
    })
  })
  return best as { win: [number, number][]; k: number; score: number } | null
}
