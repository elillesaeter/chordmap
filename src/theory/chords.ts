/**
 * Chord types as semitone stacks above the root.
 * A triad is root + 3rd + 5th. A 7th chord adds a 7th on top.
 * The 3rd decides major (4 semitones) or minor (3); the 5th is usually 7, but 6 in diminished chords.
 */
export type Quality = 'maj' | 'min' | 'dim' | 'dom7' | 'maj7' | 'm7' | 'm7b5' | 'pow'
/** The qualities a chord on the map can have */
export type MapQuality = 'maj' | 'min' | 'dim' | 'dom7'

export const CHORD_INTERVALS: Record<Quality, number[]> = {
  maj: [0, 4, 7], min: [0, 3, 7], dim: [0, 3, 6],
  dom7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], m7b5: [0, 3, 6, 10],
  pow: [0, 7], // power chord: root and 5th, no 3rd
}

export const SUFFIX: Record<Quality, string> = { maj: '', min: 'm', dim: '°', dom7: '7', maj7: 'maj7', m7: 'm7', m7b5: 'm7b5', pow: '5' }

/** A dominant 7th without its 7th is a plain major triad */
export const triadQuality = (q: MapQuality): 'maj' | 'min' | 'dim' => (q === 'dom7' ? 'maj' : q)

/** The colour family of any chord type, used for styling: maj7 looks major, m7 minor, m7b5 diminished */
export const family = (q: Quality): MapQuality =>
  q === 'maj' || q === 'maj7' ? 'maj' : q === 'min' || q === 'm7' ? 'min' : q === 'dom7' ? 'dom7' : 'dim'
