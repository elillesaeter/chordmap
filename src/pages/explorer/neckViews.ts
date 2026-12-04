/**
 * What each neck tab shows: notes with roles, shaded regions, rings and the explanation below.
 * Pure functions of the explorer state; NeckPanel draws the result with <Fretboard>.
 */
import { noteMap, type FretNote, type NoteRole, type Region, type Ring } from '../../components/Fretboard'
import type { Messages } from '../../i18n'
import { SUFFIX, triadQuality } from '../../theory/chords'
import { blueNote, keyScale, nameMap, scaleFor, viewIntervals, type Chord, type Key } from '../../theory/keys'
import { MODES, MODE_INDEX } from '../../theory/modes'
import { boxForShape, chordPent, placeBoxes, positions } from '../../theory/neck'
import { NATURALS, degreeLabel, intervalName, plainName, spell, type PC } from '../../theory/notes'
import { FRETS, type Tuning } from '../../theory/tunings'
import { cagedShapes, triadRun } from '../../theory/voicings'
import type { State } from './app'

export interface Ctx { s: State; key: Key; c: Chord; tuning: Tuning; t: Messages }
export interface NeckView { notes: FretNote[]; regions: Region[]; rings: Ring[]; note: string }

/** Name, scale degree (from the key) and interval (from the chord root) of a note */
export function labels({ key, c }: Ctx, pc: PC, names: Record<PC, string>) {
  const nm = names[pc] || plainName(pc, key.name)
  return { name: nm, degree: degreeLabel(pc, nm, key.root, key.name), interval: intervalName(pc, c.root) }
}

/** Chord tones get the chord's colour: filled when strong, outlined otherwise */
export function chordRole(c: Chord, pc: PC, strong: boolean): { role: NoteRole; quality?: Chord['q'] } {
  if (!c.tonesPc.includes(pc)) return { role: 'scale' }
  return { role: strong ? (pc === c.root ? 'root' : 'chord') : 'chordSoft', quality: c.q }
}

const forEachFret = (t: Tuning, fn: (s: number, f: number, pc: PC) => void) =>
  t.midi.forEach((m, s) => { for (let f = 0; f <= FRETS; f++) fn(s, f, (m + f) % 12) })

export function scalesView(ctx: Ctx): NeckView {
  const { s, key, c, tuning, t } = ctx, view = s.view
  const sc = scaleFor(key, c, view), M = MODES[s.mode], bl = blueNote(key), names = nameMap(key, c)
  const harm = view === 'harm', lt = (key.root + 11) % 12 // the raised 7th of harmonic minor
  const baseSet = viewIntervals(M, view).map(i => (key.root + i) % 12)
  const notes = view === 'arp' ? c.tonesPc.slice() : sc.notes.slice()
  if (view === 'blues' && !notes.includes(bl.pc)) notes.push(bl.pc)
  if (view === 'blues') names[bl.pc] = bl.name
  if (harm) names[lt] = spell(key.name, 6, lt)
  const n = view === 'full' || harm ? 7 : 5
  const bxs = placeBoxes(s.pos.filter(k => k <= n), positions(tuning, key, view))
  const charPc = harm ? lt : M.char != null && view === 'full' ? (key.root + M.scale[M.char]) % 12 : null
  const cm = noteMap(), rings: Ring[] = []
  forEachFret(tuning, (si, f, pc) => {
    if (!notes.includes(pc)) return
    let hits = 0
    if (bxs.length) {
      // Notes from outside the scale may sit one fret outside a box
      const inBase = baseSet.includes(pc)
      bxs.forEach(b => { const [lo, hi] = b.win[si]; if (inBase ? f >= lo && f <= hi : f >= lo - 1 && f <= hi + 1) hits++ })
      if (!hits) return
    }
    const isBlue = view === 'blues' && pc === bl.pc && !c.tonesPc.includes(pc), isChar = charPc === pc && !c.tonesPc.includes(pc)
    cm.set({ string: si, fret: f, ...(isBlue ? { role: 'tension' as const } : chordRole(c, pc, true)), labels: labels(ctx, pc, names),
      signature: isChar, keyRoot: pc === key.root })
    if (hits > 1) rings.push({ string: si, fret: f, dashed: true })
  })
  const regions = bxs.map((b, i) => ({ lo: Math.min(...b.win.map(w => w[0])), hi: Math.max(...b.win.map(w => w[1])), s0: 0, s1: tuning.midi.length - 1,
    label: t.neck.posLabel(b.k, bxs.length > 1), alt: i % 2 === 1 }))
  let posTxt = ''
  if (bxs.length === 1) {
    const b = bxs[0], sp = (tuning.midi[0] + b.f0) % 12, start = names[sp] || plainName(sp, key.name)
    posTxt = view === 'full' || harm ? t.neck.onePosition3nps(b.k, start, b.f0) : t.neck.onePositionBox(b.k, start, b.f0)
  } else if (bxs.length > 1) {
    posTxt = t.neck.manyPositions(bxs.map(b => b.k), Math.min(...regions.map(r => r.lo)), Math.max(...regions.map(r => r.hi)))
  }
  const charName = charPc != null ? names[charPc] || plainName(charPc, key.name) : null
  return { notes: cm.list(), regions, rings, note: t.neck.scalesNote(t.neck.showing[view], c.name, charName, harm ? t.neck.harmonicMinor : t.modeNames[MODE_INDEX[s.mode]], key.name, posTxt) }
}

export function cagedView(ctx: Ctx): NeckView {
  const { s, key, c, tuning, t } = ctx, names = nameMap(key, c), shapes = cagedShapes(tuning, c), cm = noteMap(), regions: Region[] = []
  const put = (si: number, f: number, pc: PC, strong: boolean) => cm.set({ string: si, fret: f, ...chordRole(c, pc, strong), labels: labels(ctx, pc, names) })
  if (!shapes) {
    forEachFret(tuning, (si, f, pc) => { if (c.tonesPc.includes(pc)) put(si, f, pc, true) })
    return { notes: cm.list(), regions, rings: [], note: t.neck.cagedDim(c.name) }
  }
  const sel = s.shape === 'all' ? shapes : [shapes.find(x => x.L === s.shape)!]
  let extra = ''
  if (s.overlay !== 'none') {
    const pcs = s.overlay === 'pent' ? chordPent(c) : keyScale(key)
    if (s.shape === 'all') forEachFret(tuning, (si, f, pc) => { if (pcs.includes(pc)) put(si, f, pc, false) })
    else {
      const sh = sel[0]
      if (s.overlay === 'pent') {
        const b = boxForShape(tuning, c, sh)
        if (b) {
          b.win.forEach(([lo, hi], si) => { for (let f = lo; f <= hi; f++) { const pc = (tuning.midi[si] + f) % 12; if (pcs.includes(pc)) put(si, f, pc, false) } })
          extra = t.neck.cagedInBox(sh.L, c.rootName, c.q === 'min', b.k)
        }
      } else {
        for (let si = 0; si < tuning.midi.length; si++) for (let f = Math.max(0, sh.lo - 1); f <= Math.min(FRETS, sh.hi + 1); f++) {
          const pc = (tuning.midi[si] + f) % 12
          if (pcs.includes(pc)) put(si, f, pc, false)
        }
        extra = t.neck.cagedKeyScale(t.key.title(key.name, s.mode))
      }
    }
  }
  sel.forEach((sh, i) => {
    // Extra low strings: ring the chord tones that fall inside the shape
    for (let si = 0; si < tuning.extra; si++) for (let f = sh.lo; f <= sh.hi; f++) { const pc = (tuning.midi[si] + f) % 12; if (c.tonesPc.includes(pc)) put(si, f, pc, false) }
    sh.frets.forEach((f, si) => {
      if (f == null) return
      const pc = (tuning.midi[si] + f) % 12
      cm.set({ string: si, fret: f, role: pc === c.root ? 'root' : 'chord', quality: c.q, labels: labels(ctx, pc, names) })
    })
    regions.push({ lo: sh.lo, hi: sh.hi, s0: 0, s1: tuning.midi.length - 1, label: sh.L, alt: i % 2 === 1 })
  })
  const order = shapes.filter((x, i, a) => a.findIndex(y => y.L === x.L) === i).map(x => x.L).join(' → ')
  const note = s.shape === 'all'
    ? t.neck.cagedAll(c.name, order, s.overlay !== 'none')
    : t.neck.cagedOne(sel[0].L, c.name, sel[0].lo, sel[0].hi, c.q === 'min' ? 'm' : c.q === 'dom7' ? '7' : '', c.rootName, extra)
  return { notes: cm.list(), regions, rings: [], note: note + (tuning.extra > 0 ? t.neck.cagedExtra(tuning.extra > 1) : '') }
}

export function triadsView(ctx: Ctx): NeckView {
  const { s, key, c, tuning, t } = ctx, names = nameMap(key, c), cm = noteMap(), regions: Region[] = []
  const set = tuning.triadSets[s.tset], tq = triadQuality(c.q)
  triadRun(tuning, c, set, FRETS, 4).forEach((p, i) => {
    p.fr.forEach((f, j) => {
      const pc = (tuning.midi[set[j]] + f) % 12
      cm.set({ string: set[j], fret: f, role: pc === c.root ? 'root' : 'chord', quality: tq, labels: labels(ctx, pc, names) })
    })
    regions.push({ lo: p.mn, hi: p.mx, s0: set[0], s1: set[2], label: t.neck.triadLabels[p.inv], alt: i % 2 === 1 })
  })
  return { notes: cm.list(), regions, rings: [], note: t.neck.triadsNote(c.rootName + SUFFIX[tq], set.map(x => tuning.names[x]).join(', '), c.q === 'dom7') }
}

/** Name of a note in the current key, or a plain sharp/flat name */
export const noteName = (key: Key, pc: PC) => key.scaleNames[pc] || plainName(pc, key.name)

export function notesView(ctx: Ctx): NeckView {
  const { s, key, tuning, t } = ctx, cm = noteMap()
  const names = (pc: PC) => { const n = noteName(key, pc); return { name: n, degree: n, interval: n } }
  if (s.nview === 'explore') {
    const set = s.note === 'nat' ? NATURALS : [s.note]
    let count = 0
    forEachFret(tuning, (si, f, pc) => {
      if (!set.includes(pc)) return
      count++
      cm.set({ string: si, fret: f, role: s.note === 'nat' && pc !== 0 ? 'scale' : 'focus', labels: names(pc) })
    })
    const note = s.note === 'nat' ? t.neck.naturalsNote : t.neck.noteCount(noteName(key, s.note), count, FRETS)
    return { notes: cm.list(), regions: [], rings: [], note }
  }
  const q = s.quiz
  if (q.target) {
    const { s: si, f } = q.target, pc = (tuning.midi[si] + f) % 12
    if (q.answer == null) cm.set({ string: si, fret: f, role: 'question', labels: names(pc), text: '?' })
    else cm.set({ string: si, fret: f, role: q.answer === pc ? 'correct' : 'wrong', labels: names(pc) })
  }
  return { notes: cm.list(), regions: [], rings: [], note: t.neck.quizNote }
}
