/**
 * Interactive blocks in lessons: a fenced code block whose language names the block
 * and whose body is JSON, for example
 *   ```fretboard
 *   { "strings": ["E"], "frets": [0, 12], "notes": "naturals", "highlight": ["C"] }
 *   ```
 * Strings are named as on a standard six-string (E A D G B e), so lessons work on any tuning.
 */
import { NATURALS, namePc, type PC } from '../theory/notes'
import type { Tuning } from '../theory/tunings'

export const BLOCK_TYPES = ['fretboard', 'quiz'] as const
export type BlockType = (typeof BLOCK_TYPES)[number]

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
}

const SIX = ['E', 'A', 'D', 'G', 'B', 'e']
const NOTE = /^[A-G](#|b)?$/

/** Parse and check a block; throws with a readable message so content mistakes show up in tests */
export function parseBlock(type: string, body: string): BlockSpec {
  if (!BLOCK_TYPES.includes(type as BlockType)) throw new Error(`unknown block type "${type}"`)
  const spec = JSON.parse(body) as BlockSpec
  const known = ['strings', 'frets', 'notes', 'highlight', 'labels']
  for (const k of Object.keys(spec)) if (!known.includes(k)) throw new Error(`unknown field "${k}"`)
  for (const s of spec.strings ?? []) if (!SIX.includes(s)) throw new Error(`unknown string "${s}"`)
  if (spec.frets && !(spec.frets.length === 2 && spec.frets[0] >= 0 && spec.frets[0] <= spec.frets[1] && spec.frets[1] <= 17)) throw new Error('frets must be [lo, hi] within 0–17')
  if (Array.isArray(spec.notes)) {
    for (const n of spec.notes) if (!NOTE.test(n)) throw new Error(`bad note "${n}"`)
  } else if (spec.notes && !['naturals', 'all'].includes(spec.notes)) throw new Error(`bad notes "${spec.notes}"`)
  for (const n of spec.highlight ?? []) if (!NOTE.test(n)) throw new Error(`bad highlight "${n}"`)
  if (spec.labels && !['name', 'hidden'].includes(spec.labels)) throw new Error(`bad labels "${spec.labels}"`)
  return spec
}

/** String indexes on this tuning, low to high */
export const stringsOf = (t: Tuning, spec: BlockSpec) => (spec.strings ?? SIX).map(s => t.extra + SIX.indexOf(s)).sort((a, b) => a - b)
export const fretsOf = (spec: BlockSpec): [number, number] => spec.frets ?? [0, 12]
export const notesOf = (spec: BlockSpec): PC[] =>
  spec.notes === 'all' ? [...Array(12).keys()] : Array.isArray(spec.notes) ? spec.notes.map(namePc) : NATURALS
