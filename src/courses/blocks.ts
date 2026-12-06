/**
 * Interactive blocks in lessons: a fenced code block whose language names the block
 * and whose body is JSON, for example
 *   ```fretboard
 *   { "strings": ["E"], "frets": [0, 12], "notes": "naturals", "highlight": ["C"] }
 *   ```
 * Strings are named as on a standard six-string (E A D G B e), so lessons work on any tuning.
 *
 * Types:
 *   fretboard  notes on the neck. "landmarks": true colours the landmark notes and adds an
 *              "All naturals / Landmarks only" switch; the other strings are dimmed.
 *   quiz       name the highlighted note (strings, frets, notes)
 *   rule       the natural notes from a letter to its octave with the frets between them: { "from": "E" }
 *   landmarks  the landmark notes of one string as tiles: { "string": "E" }
 *   intervals  a root on one string and fret, with the intervals above it everywhere they can be
 *              played on the chosen strings; click one to hear root then note:
 *              { "string": "E", "fret": 5, "intervals": ["3", "5", "8"], "strings": ["E", "A", "D"] }
 *   interval-quiz  name the interval: a root and a note on the neck (strings, frets, intervals),
 *              or with "ear": true only the sound
 */
import { INTERVALS } from '../theory/intervals'
import { NATURALS, namePc, type PC } from '../theory/notes'
import type { Tuning } from '../theory/tunings'

export const BLOCK_TYPES = ['fretboard', 'quiz', 'rule', 'landmarks', 'intervals', 'interval-quiz'] as const
export type BlockType = (typeof BLOCK_TYPES)[number]
/** Blocks that count towards a lesson's Test step */
export const QUIZ_TYPES: BlockType[] = ['quiz', 'interval-quiz']

export interface BlockSpec {
  /** Which strings, by six-string name; default all six */
  strings?: string[]
  /** Lowest and highest fret; default 0–12 */
  frets?: [number, number]
  /** "naturals", "all" or a list of note names; default naturals */
  notes?: 'naturals' | 'all' | string[]
  /** fretboard: notes drawn filled */
  highlight?: string[]
  /** fretboard: show note names or hide them; default name */
  labels?: 'name' | 'hidden'
  /** fretboard: colour landmarks and offer a "landmarks only" switch */
  landmarks?: boolean
  /** rule: the letter to start from */
  from?: string
  /** landmarks, intervals: the string (of the root) */
  string?: string
  /** intervals: the fret of the root */
  fret?: number
  /** intervals, interval-quiz: which intervals, by short name (b3, 3, 5, 8 …) */
  intervals?: string[]
  /** interval-quiz: sound only, nothing shown */
  ear?: boolean
}

const SIX = ['E', 'A', 'D', 'G', 'B', 'e']
const NOTE = /^[A-G](#|b)?$/

/** Parse and check a block; throws with a readable message so content mistakes show up in tests */
export function parseBlock(type: string, body: string): BlockSpec {
  if (!BLOCK_TYPES.includes(type as BlockType)) throw new Error(`unknown block type "${type}"`)
  const spec = JSON.parse(body) as BlockSpec
  const known = ['strings', 'frets', 'notes', 'highlight', 'labels', 'landmarks', 'from', 'string', 'fret', 'intervals', 'ear']
  for (const k of Object.keys(spec)) if (!known.includes(k)) throw new Error(`unknown field "${k}"`)
  for (const s of spec.strings ?? []) if (!SIX.includes(s)) throw new Error(`unknown string "${s}"`)
  if (spec.frets && !(spec.frets.length === 2 && spec.frets[0] >= 0 && spec.frets[0] <= spec.frets[1] && spec.frets[1] <= 17)) throw new Error('frets must be [lo, hi] within 0–17')
  if (Array.isArray(spec.notes)) {
    for (const n of spec.notes) if (!NOTE.test(n)) throw new Error(`bad note "${n}"`)
  } else if (spec.notes && !['naturals', 'all'].includes(spec.notes)) throw new Error(`bad notes "${spec.notes}"`)
  for (const n of spec.highlight ?? []) if (!NOTE.test(n)) throw new Error(`bad highlight "${n}"`)
  if (spec.labels && !['name', 'hidden'].includes(spec.labels)) throw new Error(`bad labels "${spec.labels}"`)
  if (spec.from != null && !/^[A-G]$/.test(spec.from)) throw new Error(`bad from "${spec.from}"`)
  if (spec.string != null && !SIX.includes(spec.string)) throw new Error(`unknown string "${spec.string}"`)
  if (type === 'landmarks' && !spec.string) throw new Error('landmarks needs a string')
  for (const i of spec.intervals ?? []) if (!(INTERVALS as readonly string[]).includes(i)) throw new Error(`bad interval "${i}"`)
  if (type === 'intervals' && !(spec.string && spec.fret != null && spec.intervals?.length)) throw new Error('intervals needs string, fret and intervals')
  if (type === 'interval-quiz' && (spec.intervals?.length ?? 0) < 2) throw new Error('interval-quiz needs at least two intervals')
  if (spec.fret != null && !(Number.isInteger(spec.fret) && spec.fret >= 0 && spec.fret <= 17)) throw new Error('fret must be within 0–17')
  return spec
}

/** String indexes on this tuning, low to high */
export const stringsOf = (t: Tuning, spec: BlockSpec) => (spec.strings ?? SIX).map(s => t.extra + SIX.indexOf(s)).sort((a, b) => a - b)
export const fretsOf = (spec: BlockSpec): [number, number] => spec.frets ?? [0, 12]
export const notesOf = (spec: BlockSpec): PC[] =>
  spec.notes === 'all' ? [...Array(12).keys()] : Array.isArray(spec.notes) ? spec.notes.map(namePc) : NATURALS

/** Open pitch class of a string named as on a standard six-string */
export const openPcOf = (name: string) => [4, 9, 2, 7, 11, 4][SIX.indexOf(name)]
