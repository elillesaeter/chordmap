/**
 * Notes and how to spell them.
 *
 * A pitch class (PC) is a note without octave: C = 0, C#/Db = 1 … B = 11.
 * A MIDI number is a note with octave: middle C = 60, low E on a guitar = 40.
 * The same pitch class can have several names (F# = Gb). Which one is right
 * depends on the key: every scale uses each letter A–G exactly once.
 */
export type PC = number

export const mod12 = (n: number) => ((n % 12) + 12) % 12

export const LETTERS = 'CDEFGAB'
/** Pitch class of each natural note, C D E F G A B */
export const NATURALS = [0, 2, 4, 5, 7, 9, 11]
/** The major scale as semitones from the root: W W H W W W H */
export const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11]

/** -2 → 'bb', 1 → '#' */
export const accidentals = (d: number, flat = 'b', sharp = '#') => (d < 0 ? flat.repeat(-d) : sharp.repeat(d))

/**
 * Spell `pc` using the letter `steps` letters above the root's letter.
 * spell('F', 3, 10) = 'Bb': the 4th letter from F is B, and pitch class 10 on B is B flat.
 */
export function spell(rootName: string, steps: number, pc: PC): string {
  const li = (LETTERS.indexOf(rootName[0]) + steps) % 7
  const d = mod12(pc - NATURALS[li])
  return LETTERS[li] + (({ 0: '', 1: '#', 2: '##', 11: 'b', 10: 'bb' } as Record<number, string>)[d] ?? '')
}

/** 'Bb' → 10, 'C#' → 1, 'Cb' → 11 */
export const namePc = (name: string): PC =>
  mod12(NATURALS[LETTERS.indexOf(name[0])] + [...name.slice(1)].reduce((a, ch) => a + (ch === '#' ? 1 : ch === 'b' ? -1 : 0), 0))

/** A name for a note outside the key: flats in flat keys (and F), sharps otherwise. */
export function plainName(pc: PC, keyName: string): string {
  const flat = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
  const sharp = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
  return (keyName.includes('b') || keyName === 'F' ? flat : sharp)[pc]
}

/**
 * Scale degree of a note relative to the tonic, measured against the major scale:
 * in C, Eb is 'b3' and F# is '#4'. The letter decides the number, so D# would be '#2'.
 */
export function degreeLabel(pc: PC, name: string, tonic: PC, tonicName: string): string {
  const st = (LETTERS.indexOf(name[0]) - LETTERS.indexOf(tonicName[0]) + 7) % 7
  const d = mod12(pc - tonic - MAJOR_SCALE[st] + 6) - 6
  return accidentals(d) + (st + 1)
}

/** Interval names in semitones from a chord root */
export const INTERVAL_NAMES: Record<number, string> = { 0: 'R', 1: 'b9', 2: '9', 3: 'b3', 4: '3', 5: '4', 6: 'b5', 7: '5', 8: '#5', 9: '6', 10: 'b7', 11: '7' }
export const intervalName = (pc: PC, root: PC) => INTERVAL_NAMES[mod12(pc - root)]

/** Both names of every pitch class, for answering "which note is this?" */
export const BOTH_NAMES = ['C', 'C#/Db', 'D', 'D#/Eb', 'E', 'F', 'F#/Gb', 'G', 'G#/Ab', 'A', 'A#/Bb', 'B']
