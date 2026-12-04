/**
 * A key: a tonic plus a mode, with every note spelled and every chord built.
 *
 * Spelling follows the letters: each scale uses A–G once, so F major has Bb (not A#)
 * and F# major has E# (not F). The key signature is the count of sharps or flats in
 * the scale. Keys that share a signature share their notes: C major, A minor and
 * D Dorian are all "no sharps or flats", they just call a different note home.
 */
import { CHORD_INTERVALS, SUFFIX, type MapQuality, type Quality } from './chords'
import { HARMONIC_MINOR, MODES, MODE_INDEX, type Mode, type ModeId } from './modes'
import { MAJOR_SCALE, mod12, namePc, spell, type PC } from './notes'

export interface Chord {
  /** Roman numeral, e.g. 'IV' or 'V7/vi' */
  id: string
  root: PC
  q: MapQuality
  /** The 7th chord on this degree */
  q7: Quality
  ring: 'outer' | 'inner'
  /** Angle position on the map, in 1/7 turns from the top */
  slot: number
  /** For a borrowed dominant: the chord it pulls into */
  target?: string
  rootName: string
  name: string
  tonesPc: PC[]
  tones: string[]
  name7: string
  tones7: string[]
  /** Church mode (0 = Ionian … 6 = Locrian) of the chord's own scale; null for borrowed chords */
  modeIndex: number | null
}

export interface Key {
  root: PC
  mode: ModeId
  /** How the tonic is spelled, e.g. 'Gb' or 'F#' */
  name: string
  /** Spelled name of each scale note, by pitch class */
  scaleNames: Record<PC, string>
  /** Map chords by roman numeral: outer ring first, then inner */
  chords: Record<string, Chord>
  /** The tonic chord */
  home: string
}

/** An explicit spelling for the tonic, so Gb major doesn't turn into F# major */
export interface Alias { name: string; mode: ModeId }

const LABELS = {
  maj: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'],
  min: ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'],
}

/** The usual name of a tonic. Other modes are spelled the way their parent major key spells them (C Dorian → parent Bb major). */
export function keyLabel(m: ModeId, pc: PC): string {
  if (m === 'maj' || m === 'min') return LABELS[m][pc]
  const k = MODE_INDEX[m]
  return spell(LABELS.maj[mod12(pc - MAJOR_SCALE[k])], k, pc)
}

/** Major key for each signature: negative = flats, positive = sharps. All 15, including the enharmonic pairs. */
const SIG_MAJOR: Record<number, string> = { [-7]: 'Cb', [-6]: 'Gb', [-5]: 'Db', [-4]: 'Ab', [-3]: 'Eb', [-2]: 'Bb', [-1]: 'F', 0: 'C', 1: 'G', 2: 'D', 3: 'A', 4: 'E', 5: 'B', 6: 'F#', 7: 'C#' }

/** Tonic of mode m with n sharps (n > 0) or flats (n < 0): the parent major's k-th note */
export function sigKeyName(m: ModeId, n: number): string {
  const parent = SIG_MAJOR[n]
  if (m === 'maj') return parent
  const k = MODE_INDEX[m]
  return spell(parent, k, (namePc(parent) + MAJOR_SCALE[k]) % 12)
}

/** Sharps (+) or flats (−) in the spelled scale */
export function keySig(scaleNames: Record<PC, string>): number {
  const names = Object.values(scaleNames)
  return names.filter(n => n.includes('#')).length - names.filter(n => n.slice(1).includes('b')).length
}

export function buildKey(root: PC, mode: ModeId, alias?: Alias | null): Key {
  const M = MODES[mode]
  const name = alias && alias.mode === mode && namePc(alias.name) === root ? alias.name : keyLabel(mode, root)
  const scaleNames: Record<PC, string> = {}
  M.scale.forEach((iv, k) => { const pc = (root + iv) % 12; scaleNames[pc] = spell(name, k, pc) })
  const chords: Record<string, Chord> = {}
  const mk = (id: string, iv: number, q: MapQuality, ring: Chord['ring'], slot: number, target?: string) => {
    const pc = (root + iv) % 12, rootName = scaleNames[pc]
    // Chord tones are spelled by stacking letters in 3rds: root, 3rd, 5th, 7th
    const sp = (qq: Quality) => CHORD_INTERVALS[qq].map((i, j) => spell(rootName, [0, 2, 4, 6][j], (pc + i) % 12))
    const q7: Quality = target ? 'dom7' : M.sev[id]
    chords[id] = { id, root: pc, q, q7, ring, slot, target, rootName, name: rootName + SUFFIX[q],
      tonesPc: CHORD_INTERVALS[q].map(i => (pc + i) % 12), tones: sp(q),
      name7: rootName + SUFFIX[q7], tones7: sp(q7), modeIndex: target ? null : M.modeOf[id] }
  }
  M.outer.forEach(([id, iv, q], i) => mk(id, iv, q, 'outer', i - M.top))
  M.inner.forEach(([id, iv, t, g]) => mk(id, iv, 'dom7', 'inner', g + 0.5 - M.top, t))
  return { root, mode, name, scaleNames, chords, home: M.outer[M.top][0] }
}

export const modeOf = (key: Key): Mode => MODES[key.mode]

/** Pitch classes of the key's scale, tonic first */
export const keyScale = (key: Key) => MODES[key.mode].scale.map(i => (key.root + i) % 12)

/** Where a chord likes to go next. A borrowed dominant only goes to its target. */
export function movesOf(key: Key, id: string): string[] {
  const c = key.chords[id]
  return c.target ? [c.target] : MODES[key.mode].moves[id] || []
}

/** Scale names, with the chord's own spelling for notes that come from outside the key */
export function nameMap(key: Key, c: Chord): Record<PC, string> {
  const n = { ...key.scaleNames }
  c.tonesPc.forEach((p, i) => (n[p] = c.tones[i]))
  return n
}

/**
 * Major ↔ relative minor (same notes, home on the 6th or the 3rd).
 * Any other mode → its parent major, the major key with the same notes.
 */
export function relativeKey(key: Key): { pc: PC; mode: ModeId; name: string } {
  const mode: ModeId = key.mode === 'maj' ? 'min' : 'maj', name = sigKeyName(mode, keySig(key.scaleNames))
  return { pc: namePc(name), mode, name }
}

/** Parallel key: same root, the other of major/minor (so different notes) */
export function parallelKey(key: Key): { mode: ModeId; name: string } {
  const mode: ModeId = key.mode === 'maj' ? 'min' : 'maj'
  const all = [...Array(15)].map((_, i) => sigKeyName(mode, i - 7))
  return { mode, name: all.includes(key.name) ? key.name : keyLabel(mode, key.root) }
}

/** The blue note: b3 in major-type keys (a minor 3rd over a major chord), b5 in minor-type keys */
export function blueNote(key: Key): { pc: PC; name: string } {
  const maj3 = MODES[key.mode].scale.includes(4), pc = (key.root + (maj3 ? 3 : 6)) % 12
  return { pc, name: spell(key.name, maj3 ? 2 : 4, pc) }
}

/** The scale views on the neck */
export type ScaleView = 'pent' | 'blues' | 'full' | 'harm' | 'arp'

/** Semitones behind a scale view: the full scale, harmonic minor, or (for pent, blues, arp) the pentatonic */
export const viewIntervals = (M: Mode, view: ScaleView) => (view === 'full' ? M.scale : view === 'harm' ? HARMONIC_MINOR : M.pent)

/**
 * The notes to play over chord c.
 * Chord tones from outside the key are added, and the scale notes right next to them
 * (a half step away) are dropped, since they would clash. A neighbor is kept if it
 * belongs to the chord itself or to the chord a borrowed dominant resolves into.
 */
export function scaleFor(key: Key, c: Chord, view: ScaleView): { notes: PC[]; foreign: PC[]; removed: PC[] } {
  const full = keyScale(key), base = viewIntervals(MODES[key.mode], view).map(i => (key.root + i) % 12)
  const foreign = c.tonesPc.filter(p => !full.includes(p)), t = c.target ? key.chords[c.target] : null, removed: PC[] = []
  foreign.forEach(f => [(f + 11) % 12, (f + 1) % 12].forEach(nb => {
    if (full.includes(nb) && !c.tonesPc.includes(nb) && !(t && t.tonesPc.includes(nb)) && !removed.includes(nb)) removed.push(nb)
  }))
  const notes = [...new Set(base.filter(p => !removed.includes(p)).concat(foreign))]
  return { notes, foreign, removed }
}
