/**
 * Intervals: the distance between two notes, counted in half steps (one fret = one half step).
 * Named by the major-scale degree they land on: 3 is the major 3rd (4 half steps),
 * b3 the minor 3rd (3), 5 the perfect 5th (7), 8 the octave (12).
 *
 * On the neck an interval has a shape. Along one string it is simply that many frets.
 * Across strings it depends on the tuning: in standard tuning the next string up is a 4th higher
 * (5 half steps), so a 5th (7) sits one string up and two frets up. The G to B pair is a major 3rd
 * apart (4), so every shape that crosses it moves one fret higher. placesOf() works on exact pitches,
 * so this falls out of the tuning by itself and holds for every tuning.
 */
import type { Tuning } from './tunings'

/** Short names, indexed by half steps from 0 (unison) to 12 (octave) */
export const INTERVALS = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7', '8'] as const
export type IntervalName = (typeof INTERVALS)[number]

export const semisOf = (name: string) => INTERVALS.indexOf(name as IntervalName)

/** Every place an exact pitch (MIDI number) is played on the given strings, between two frets */
export function placesOf(t: Tuning, midi: number, strings: number[], lo: number, hi: number): { s: number; f: number }[] {
  return strings.flatMap(s => {
    const f = midi - t.midi[s]
    return f >= lo && f <= hi ? [{ s, f }] : []
  })
}
