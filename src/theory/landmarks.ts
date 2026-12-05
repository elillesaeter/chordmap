/**
 * Landmarks: the open string, fret 12, and the natural notes that sit on a fret dot (frets 3, 5, 7, 9).
 * Learning these first means every other note is a fret or two from one you already know,
 * so you never have to count from the nut. On the low E string they are E G A B E (0 3 5 7 12),
 * on the A string A C D E A (0 3 5 7 12).
 */
import { NATURALS, mod12, type PC } from './notes'

export const DOT_FRETS = [3, 5, 7, 9, 12]

/**
 * Frets on a string (by its open pitch class) that are landmarks, up to fret 12. The open string and
 * fret 12 always count (you know them even on a low F# string), plus the natural notes on the dots.
 */
export const landmarkFrets = (openPc: PC) => [0, ...DOT_FRETS.filter(f => f === 12 || NATURALS.includes(mod12(openPc + f)))]

/**
 * How to find a fret from the nearest landmark on the same string:
 * fret 8 on the low E string is one fret above the B at fret 7.
 * Ties go to the landmark below, since you usually move up the neck.
 */
export function fromLandmark(openPc: PC, fret: number): { at: number; steps: number } {
  const lms = landmarkFrets(openPc).flatMap(f => [f, f + 12])
  const at = lms.reduce((best, f) => (Math.abs(fret - f) < Math.abs(fret - best) || (Math.abs(fret - f) === Math.abs(fret - best) && f < best) ? f : best), lms[0])
  return { at, steps: fret - at }
}

/** The natural notes from a letter up to its octave, with the frets between neighbours (2, or 1 for B–C and E–F) */
export function naturalSteps(from: string): { letter: string; gap: number }[] {
  const letters = 'CDEFGAB', start = letters.indexOf(from)
  return [...Array(8)].map((_, i) => {
    const l = letters[(start + i) % 7], next = letters[(start + i + 1) % 7]
    return { letter: l, gap: i === 7 ? 0 : (l === 'B' && next === 'C') || (l === 'E' && next === 'F') ? 1 : 2 }
  })
}
