/**
 * Tunings, as MIDI numbers from the lowest string to the highest.
 * Strings are indexed 0 = lowest. The top six strings of every tuning here are
 * standard E A D G B e, so every six-string chord shape still works on them;
 * extended-range guitars add strings below (or drop the lowest one).
 */
export const STANDARD = [40, 45, 50, 55, 59, 64]
/** Frets shown on the neck */
export const FRETS = 17

export type TuningId = 'e6' | 'd6' | 'b7' | 'a7' | 'f8' | 'e8' | 'c9'

export const TUNINGS: Record<TuningId, { midi: number[]; names: string[] }> = {
  e6: { midi: [40, 45, 50, 55, 59, 64], names: ['E', 'A', 'D', 'G', 'B', 'e'] },
  d6: { midi: [38, 45, 50, 55, 59, 64], names: ['D', 'A', 'D', 'G', 'B', 'e'] },
  b7: { midi: [35, 40, 45, 50, 55, 59, 64], names: ['B', 'E', 'A', 'D', 'G', 'B', 'e'] },
  a7: { midi: [33, 40, 45, 50, 55, 59, 64], names: ['A', 'E', 'A', 'D', 'G', 'B', 'e'] },
  f8: { midi: [30, 35, 40, 45, 50, 55, 59, 64], names: ['F#', 'B', 'E', 'A', 'D', 'G', 'B', 'e'] },
  e8: { midi: [28, 35, 40, 45, 50, 55, 59, 64], names: ['E', 'B', 'E', 'A', 'D', 'G', 'B', 'e'] },
  c9: { midi: [25, 30, 35, 40, 45, 50, 55, 59, 64], names: ['C#', 'F#', 'B', 'E', 'A', 'D', 'G', 'B', 'e'] },
}

export interface Tuning {
  id: TuningId
  midi: number[]
  names: string[]
  /** Strings beyond six (7-string = 1) */
  extra: number
  /** Every set of three adjacent strings, starting from the 3rd lowest string, for triads */
  triadSets: number[][]
}

export function getTuning(id: string): Tuning {
  const tid = (Object.hasOwn(TUNINGS, id) ? id : 'e6') as TuningId, t = TUNINGS[tid]
  return { id: tid, ...t, extra: t.midi.length - 6, triadSets: t.midi.slice(2).map((_, i) => [i, i + 1, i + 2]) }
}

export type Frets = (number | null)[]

/**
 * Put a six-string shape (written for standard tuning, low E to high e) on this tuning:
 * the same pitches on the top six strings, extra low strings muted.
 * A dropped low string gets the fret that keeps the pitch (Drop D: low string +2).
 */
export const mapShape = (t: Tuning, fr: Frets): Frets => [
  ...Array(t.extra).fill(null),
  ...fr.map((f, s) => { if (f == null) return null; const x = STANDARD[s] + f - t.midi[s + t.extra]; return x < 0 ? null : x }),
]

/** Pitch class at a string and fret */
export const pcAt = (t: Tuning, s: number, f: number) => (t.midi[s] + f) % 12
