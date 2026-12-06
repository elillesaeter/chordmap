/**
 * English UI text. Every other language is a file with the same shape (type Messages),
 * so TypeScript points out anything that is missing.
 * Music symbols (note names, roman numerals, R b3 5) are not translated.
 */
import type { MapQuality } from '../theory/chords'
import type { ModeId } from '../theory/modes'
import type { TuningId } from '../theory/tunings'
import type { CagedLetter } from '../theory/voicings'

const list = (a: string[]) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1])
/** "a minor 3rd", "an octave" */
const an = (w: string) => (/^[aeio]/.test(w) ? 'an ' : 'a ') + w
const cap = (w: string) => w[0].toUpperCase() + w.slice(1)
const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th']

const modeTitle: Record<ModeId, string> = { maj: 'major', min: 'minor', dor: 'Dorian', phr: 'Phrygian', lyd: 'Lydian', mix: 'Mixolydian', loc: 'Locrian' }
const modeNames = ['Ionian', 'Dorian', 'Phrygian', 'Lydian', 'Mixolydian', 'Aeolian', 'Locrian']

export const en = {
  lang: 'en',
  langName: 'English',
  language: 'Language',
  list,
  brand: {
    title: 'Chord Map',
  },

  landing: {
    tagline: 'Guitar theory you can see, hear and play.',
    explorerTitle: 'Explorer',
    explorerText: 'Pick any key and mode. See its chords on a map, how to play them, and where the scales sit on the neck.',
    learnTitle: 'Learn',
    learnText: 'Step-by-step courses, from the notes on the fretboard to following the chords. Every lesson: see it, test yourself, play it.',
  },
  learn: {
    lesson: (n: string) => `Lesson ${n}`,
    lessonOf: (i: number, n: number) => `Lesson ${i} of ${n}`,
    chapter: (n: number) => `Chapter ${n}`,
    lessonsDone: (x: number, n: number) => `${x} of ${n} lessons done`,
    parts: 'Lesson parts',
    oneRule: 'The one rule',
    ruleCaption: 'Numbers are frets between the notes. The two short steps are marked in yellow.',
    ruleAria: (steps: string) => `Natural notes with the frets between them: ${steps}`,
    allNaturals: 'All naturals',
    landmarksOnly: 'Landmarks only',
    legendLandmark: 'Landmark: on a fret dot',
    legendStep: 'One step from a landmark',
    strings: (names: string[]) => (names.length === 1 ? (names[0] === 'E' ? 'Low E string' : names[0] === 'e' ? 'High e string' : `${names[0]} string`) : `${names.join(' and ')} strings`),
    figTitle: (strings: string, lo: number, hi: number) => `${strings}, frets ${lo}–${hi}`,
    fret: (f: number) => `fret ${f}`,
    /** With several strings in play the string is named by number too (a 7-string has two B strings) */
    quizQ: (fret: number, string: { no: number; name: string } | null) => `Which note is on ${string ? `string ${string.no} (${string.name}), ` : ''}fret ${fret === 0 ? '0 (open)' : fret}?`,
    correct: 'Right.',
    notQuite: 'Not quite.',
    itIs: (n: string) => `It is ${n}.`,
    intervalNames: ['unison', 'minor 2nd', 'major 2nd', 'minor 3rd', 'major 3rd', 'perfect 4th', 'tritone', 'perfect 5th', 'minor 6th', 'major 6th', 'minor 7th', 'major 7th', 'octave'],
    ivQSee: 'Which interval is it, from R up to the marked note?',
    ivQEar: 'Which interval do you hear?',
    playIt: 'Play',
    ivIs: (name: string, semis: number) => `It is ${an(name)}: ${semis} half ${semis === 1 ? 'step' : 'steps'}, ${semis === 1 ? 'one fret' : `${semis} frets`} on one string.`,
    ivPicked: (name: string, semis: number) => `${cap(an(name))} would be ${semis} half ${semis === 1 ? 'step' : 'steps'}.`,
    ivHintSee: 'Hint: think of the shape, or count frets on one string.',
    ivHintEar: 'Hint: sing the two notes, or think of a song that starts with them.',
    clickToHear: 'Click a note to hear it after the root.',
    isLandmark: (f: number, n: string) => `Fret ${f} is a landmark: ${n}.`,
    near: (steps: number, at: number, n: string) => {
      const a = Math.abs(steps), w = ['', 'One', 'Two', 'Three', 'Four'][a] + (a > 1 ? ' frets ' : ' fret ') + (steps > 0 ? 'above ' : 'below ')
      return at === 0 ? `${w}the open ${n}.` : `${w}${n} at fret ${at}.`
    },
    nextQuestion: 'Next',
    hint: 'Hint: find the nearest dot first.',
    streak: 'Streak',
    scoreBest: (score: string, best: number) => `Score ${score} · Best ${best}`,
    nextLesson: (n: string) => `Next · Lesson ${n}`,
    nextChapter: 'Next chapter',
    backToIntro: '← Back to the chapter intro',
    contents: 'Contents',
    menu: 'Menu',
    home: 'Home',
    previous: 'Previous',
    next: 'Next',
    notFound: 'This page does not exist.',
  },

  /* ---------- Key ---------- */
  key: {
    major: 'Major',
    minor: 'Minor',
    otherModes: 'Other modes',
    modesPlaceholder: 'Modes…',
    modeOptions: { lyd: 'Lydian · major ♯4', mix: 'Mixolydian · major ♭7', dor: 'Dorian · minor, natural 6', phr: 'Phrygian · minor ♭2', loc: 'Locrian · dim ♭5' } as Record<'lyd' | 'mix' | 'dor' | 'phr' | 'loc', string>,
    title: (name: string, m: ModeId) => name + ' ' + modeTitle[m],
    rootChip: (name: string, m: ModeId) => name + (m === 'min' ? 'm' : ''),
    oneMoreFlat: 'One more flat',
    oneMoreSharp: 'One more sharp',
    staffLabel: (n: number) => `Key signature with ${Math.abs(n)} ${n > 0 ? 'sharps' : 'flats'}`,
    signature: (n: number, accs: string, rel: string) =>
      n ? `${Math.abs(n)} ${n > 0 ? 'sharp' : 'flat'}${Math.abs(n) > 1 ? 's' : ''}: ${accs}. Same signature as ${rel}.` : `No sharps or flats. Same signature as ${rel}.`,
    signatureNote: (acc: '♭' | '♯' | 'natural ', degree: number) => ` The ${acc}${degree} is its signature note.`,
    sameNotesText: (key: string, rel: string, k: number) => `${key} uses the notes of ${rel}, starting on its ${ORD[k]} degree. Only the home note is different.`,
    relativeText: (major: boolean, relName: string) => `Same notes and same chords. Only home moves: to the ${major ? '6th' : '3rd'} degree (${relName}) instead of the 1st.`,
    parallelTitle: 'Parallel key: same root, different notes',
    signatureNoteTitle: 'Signature note of the mode',
    startsHere: 'starts here',
    whole: 'W',
    half: 'H',
    stripNote: 'Reading sheet music? Step ♭ or ♯ until the staff matches the signature after the clef. The signature gives the notes, and the last chord of the piece tells you if it is major or its relative minor. W is a whole step (two frets), H is a half step (one fret). The second button in the box is the parallel key: same root, different notes.',
  },

  /* ---------- Modes: what they sound like and what each chord does ---------- */
  modeNames,
  /** Major and minor name the modes of their chords with a hint */
  modeNamesExplained: { 0: 'Ionian (the major scale)', 5: 'Aeolian (natural minor)' } as Record<number, string>,
  modes: {
    maj: { feel: 'The standard major sound.',
      desc: { I: 'Home. The song rests here, and everything else wants to come back.', ii: 'The setup. Almost always heads to V.', iii: 'Soft and a little vague. Slides nicely into vi.', IV: 'A step away from home, bright and open.', V: 'Tension. It wants to resolve home to I.', vi: 'The sad sibling of I. Same notes, a completely different mood.', 'vii°': 'Unstable and tense. Mostly used as a passing chord.' } },
    min: { feel: 'The standard minor sound, also called natural minor.',
      desc: { i: 'Home, in minor. Everything else pulls back here.', 'ii°': 'Unstable passing chord. Points straight at V7.', III: 'The bright side. The relative major of i.', iv: 'Heavier and darker, a step away from home.', v: 'A soft minor version of V. Only pulls home a little.', VI: 'Big and open. Used a lot in rock and pop.', VII: 'A major chord that lifts. A rock classic.' } },
    lyd: { feel: 'Major with a raised 4th. Dreamy and floating, a film-score favorite.',
      desc: { I: 'Home in Lydian. A major chord that never quite settles, thanks to the raised 4th.', II: 'The Lydian signature. A major II chord, which holds the raised 4th. Rocking between I and II is the classic Lydian sound.' } },
    mix: { feel: 'Major with a flat 7th. Bluesy and relaxed, all over classic rock.',
      desc: { I: 'Home in Mixolydian. Major, but loose and bluesy because of the flat 7th.', bVII: 'The Mixolydian signature. A major chord a whole step below home. bVII to I is everywhere in rock.', v: 'A minor v instead of a major V. It pulls home much more gently.' } },
    dor: { feel: 'Minor with a natural 6th. Brighter than plain minor. Funk, soul and jam bands.',
      desc: { i: 'Home in Dorian. A minor chord, but brighter than plain minor because of the natural 6th.', IV: 'The Dorian signature. A major IV in a minor key, made possible by the natural 6th. i to IV is the classic Dorian vamp.' } },
    phr: { feel: 'Minor with a flat 2nd. Dark and tense. Flamenco and metal.',
      desc: { i: 'Home in Phrygian. Minor and dark, with a half step sitting right above the root.', bII: 'The Phrygian signature. A major chord a half step above home. bII to i is that Spanish, metal-flavored resolution.' } },
    loc: { feel: 'Diminished home with a flat 5th. So unstable it is rarely used, except in metal.',
      desc: { 'i°': 'Home in Locrian. A diminished chord, so unstable it barely feels like home. That is why Locrian is rare.', bII: 'The strongest chord against a Locrian home. bII to i° is the typical move.', bV: 'A major chord on the flat 5th, the note that makes Locrian so unstable.' } },
  } as Record<ModeId, { feel: string; desc: Record<string, string> }>,
  /** Description of a chord in a generated mode that has no text of its own */
  genericChordDesc: (q: MapQuality, sigChord: string, m: ModeId) =>
    q === 'dim' ? 'Unstable and tense. Mostly a passing chord.' : `Part of the mode and safe to use, but the ${sigChord} chord is what really gives ${modeTitle[m]} its sound.`,
  progressions: {
    popClassic: 'Pop classic', fifties: 'Fifties', jazzTwoFiveOne: 'Jazz ii–V–I', bluesy: 'Bluesy', borrowedTension: 'Borrowed tension', circle: 'Circle',
    epicMinor: 'Epic minor', andalusian: 'Andalusian', minorBlues: 'Minor blues', mellow: 'Mellow', drama: 'Drama',
    lydianVamp: 'Lydian vamp', floating: 'Floating', filmScore: 'Film score', lift: 'Lift',
    rockVamp: 'Rock vamp', classicRock: 'Classic rock', backdoor: 'Backdoor', mixoGroove: 'Mixo groove',
    dorianVamp: 'Dorian vamp', minorWithALift: 'Minor with a lift', climb: 'Climb', funkGroove: 'Funk groove',
    phrygianVamp: 'Phrygian vamp', spanish: 'Spanish', darkDescent: 'Dark descent', metal: 'Metal',
    locrianVamp: 'Locrian vamp', unsettled: 'Unsettled', shadow: 'Shadow',
  } as Record<string, string>,

  explorer: {
    tools: { neck: 'Neck', map: 'Map', chords: 'Chords', jam: 'Jam' },
    toolsLabel: 'Tools',
    key: 'Key',
    changeKey: 'Change key',
    chooseKey: 'Choose key',
    root: 'Root',
    done: 'Done',
    close: 'Close',
    signature: 'Signature',
    scale: 'Scale',
    sigShort: (n: number) => (n ? `${Math.abs(n)} ${n > 0 ? 'sharp' : 'flat'}${Math.abs(n) > 1 ? 's' : ''}` : 'No sharps or flats'),
    relative: (name: string) => `Relative · ${name}`,
    parallel: (name: string) => `Parallel · ${name}`,
    settings: 'Settings',
    home: 'Home',
    chordsIn: (key: string) => `Chords in ${key}`,
    chordsHint: 'Tap a chord. The ones marked',
    chordsHint2: 'are where it usually goes.',
    next: '→ next',
    inKey: (chord: string, key: string) => `${chord} in ${key}`,
    legend: { tone: 'Chord tone', root: 'Root of the chord', scale: 'Scale note' },
    chordDetails: 'Chord details',
    nextShort: (names: string) => `Next: ${names}`,
    allVoicings: 'All voicings',
    selected: 'Selected',
    tryNext: 'Try next',
    mapHint: (chord: string) => `Arrows show where ${chord} usually goes next. Pick any chord to follow the path.`,
    seeOnNeck: 'See it on the neck',
    add: (chord: string) => `+ Add ${chord}`,
    now: 'Now',
    nextChord: 'Next',
    landOn: 'Land on',
    filled: 'Filled = chord tones',
    pentatonicOf: (key: string) => `${key} pentatonic`,
    jumpTo: (chord: string) => `Jump to ${chord}`,
    play: 'Play',
    pause: 'Pause',
    degrees: 'Degrees',
  },

  /* ---------- Map ---------- */
  map: {
    label: 'The map',
    aria: (key: string) => `Chord map for ${key}`,
    legend: { maj: 'Major', min: 'Minor', dom7: 'Dominant 7th (borrowed)', dim: 'Diminished' } as Record<MapQuality, string>,
    hint: 'Outer ring: the chords in the key. Inner ring: borrowed dominant 7th chords that pull toward their neighbor.',
  },

  /* ---------- Chord card ---------- */
  card: {
    label: 'Chord',
    quality: { maj: 'major', min: 'minor', dim: 'diminished', dom7: 'dominant 7th' } as Record<MapQuality, string>,
    borrowed: (target: string) => `Borrowed tension. Pulls hard toward ${target}.`,
    mode: 'Mode',
    borrowedMode: (root: string) => `${root} Mixolydian, borrowed from outside the key`,
    movesTo: 'Often moves to',
    playOver: 'Play over it',
    wholeScale: (scale: string, tones: string[]) => `The whole ${scale} works here. For a safe landing, aim for ${list(tones)} when the chord hits.`,
    swap: (scale: string, removed: string[], foreign: string[], chord: string, target: string) =>
      `Play the ${scale} as usual, but swap ${list(removed)} for ${list(foreign)} while ${chord} is playing. ${foreign.length > 1 ? 'Those notes create' : 'That note creates'} the pull toward ${target}.`,
    scaleName: (keyTitle: string) => keyTitle + ' scale',
    playChord: 'Play chord',
    addToProgression: 'Add to progression',
  },

  /* ---------- Voicings ---------- */
  voicings: {
    title: (chord: string) => `Voicings for ${chord}`,
    cats: { base: 'Full chord', sev: (name7: string) => `7th (${name7})`, pow: 'Power', tri: 'Triads' },
    noPower: "Power chords have no third, so they don't work for diminished chords. Try the triads instead.",
    notes: {
      base: 'Open chords and movable barre chords. The E-shape has its root on the low E string, the A-shape on the A string. Slide the shape up or down to change chord. R is the root, the other numbers are intervals from it.',
      sev: 'The 7th chord that belongs to this degree of the key. It adds one more note on top for a fuller, slightly jazzy color.',
      pow: 'Just root and fifth, no third. It is neither major nor minor, and sounds best with plenty of gain.',
      tri: 'Three notes on three strings. Small shapes that are easy to move around, and great when someone else is playing full chords. An inversion means a different chord tone is in the bass. See the Triads tab on the neck for every position.',
    },
    tapHint: ' Tap a voicing to hear it and see it on the neck.',
    openTitle: 'Open chord',
    openSub: 'Uses open strings',
    shapeTitle: (shape: string) => `${shape}-shape`,
    shapeSub: (string: string, fret: number) => `Root on the ${string} string, fret ${fret}`,
    lowTitle: (shape: string, string: string) => `${shape}-shape + low ${string}`,
    lowSub: (tone: 'root' | '5th', string: string) => `Adds the ${tone} on the ${string} string`,
    powerTitle: (string: string) => `Root on ${string} string`,
    powerSub: (fret: number, oneFinger: boolean) => `Fret ${fret}${oneFinger ? ' · one finger' : ''}`,
    inversions: ['Root position', '1st inversion', '2nd inversion'],
    triadStrings: (lower: boolean): string => (lower ? 'D, G and B strings' : 'G, B and high e strings'),
  },

  /* ---------- Neck ---------- */
  neck: {
    title: 'The neck',
    titleFor: (chord: string) => `The neck · ${chord}`,
    aria: 'Guitar neck',
    tabs: { scales: 'Scales', caged: 'CAGED', triads: 'Triads', notes: 'Notes' },
    tuning: 'Tuning',
    tunings: { e6: '6-string · Standard', d6: '6-string · Drop D', b7: '7-string · Standard B', a7: '7-string · Drop A', f8: '8-string · Standard F#', e8: '8-string · Drop E', c9: '9-string · Standard C#' } as Record<TuningId, string>,
    labels: { name: 'Names', deg: 'Degrees', int: 'Intervals' },
    voicingCircled: ' The voicing you picked is circled.',
    // Scales
    scale: 'Scale',
    views: { pent: 'Pentatonic', blues: 'Blues', full: 'Full scale', harm: 'Harmonic', arp: 'Chord tones' },
    positions: 'Positions',
    all: 'All',
    posLabel: (k: number, several: boolean) => (several ? `Pos ${k}` : `Position ${k}`),
    showing: { pent: 'the pentatonic scale', blues: 'the blues scale (pentatonic plus the dashed blue note)', full: 'the full scale', harm: 'the harmonic minor scale (natural minor with a raised 7th, the note that makes V a major chord)', arp: 'only the chord tones, in other words an arpeggio' },
    scalesNote: (what: string, chord: string, charName: string | null, charMode: string, key: string, posTxt: string) =>
      `Showing ${what} over ${chord}.${charName != null ? ` The purple ring marks ${charName}, the signature note of ${charMode}.` : ''} Filled notes are chord tones, the ringed one is the root. The underlined note is ${key}, the root of the key.${posTxt}`,
    harmonicMinor: 'harmonic minor',
    onePosition3nps: (k: number, start: string, fret: number) => ` Position ${k} uses three notes per string and starts on ${start}, fret ${fret} on the low E string.`,
    onePositionBox: (k: number, start: string, fret: number) => ` Position ${k} is one of the five classic boxes. It starts on ${start}, fret ${fret} on the low E string. Tap more positions to see how the boxes connect.`,
    manyPositions: (ks: number[], lo: number, hi: number) => ` Positions ${ks.join(' → ')} (in neck order) cover frets ${lo}–${hi}. Notes with a dashed ring belong to two boxes. Those are your pivot points: slide or shift on one of them to move into the next position.`,
    // CAGED
    shape: 'Shape',
    aroundIt: 'Around it',
    overlays: { none: 'Chord only', pent: 'Pentatonic', scale: 'Key scale' },
    cagedDim: (chord: string) => `CAGED is built from major, minor and dominant 7th chords. Diminished chords like ${chord} are easiest to learn as triads, so try the Triads tab. Here are all the ${chord} chord tones on the neck.`,
    cagedAll: (chord: string, order: string, overlay: boolean) =>
      `Every major or minor chord can be played in five shapes, named after the open chords C, A, G, E and D. Up the neck from the nut, ${chord} goes ${order}, then repeats. Pick one shape to study it, and look at how each shape shares notes with its neighbors.${overlay ? ' Ringed notes outside the shapes are the other chord tones.' : ''}`,
    cagedOne: (L: CagedLetter, chord: string, lo: number, hi: number, suffix: string, root: string, extra: string) =>
      `The ${L}-shape of ${chord}, frets ${lo}–${hi}. It is the open ${L}${suffix} chord moved up so its root lands on ${root}.${extra}`,
    cagedInBox: (L: CagedLetter, root: string, minor: boolean, k: number) =>
      ` The ${L}-shape sits inside box ${k} of ${root} ${minor ? 'minor' : 'major'} pentatonic (the same box numbering as the Scales tab uses for this chord's pentatonic).`,
    cagedKeyScale: (keyTitle: string) => ` The ${keyTitle} scale is shown one fret either side of the shape.`,
    cagedExtra: (several: boolean) => ` The shapes are the six-string ones. On the extra low string${several ? 's' : ''}, chord tones inside each shape are ringed, so you can add them for a heavier bass.`,
    // Triads
    strings: 'Strings',
    triadLabels: ['Root', '1st', '2nd'],
    triadsNote: (triad: string, strings: string, dom7: boolean) =>
      `Every ${triad} triad on the ${strings} strings. The three inversions climb the neck in order (root position, 1st, 2nd) and repeat every 12 frets. Learn them on one string set first, then move to the next.${dom7 ? ' The 7th is left out, so these are plain major triads.' : ''}`,
    // Notes
    mode: 'Mode',
    noteViews: { explore: 'Explore', quiz: 'Quiz' },
    note: 'Note',
    allNaturals: 'All naturals',
    naturalsNote: 'All natural notes (no sharps or flats). Two landmarks make the rest easy: there is no sharp between B and C or between E and F. Every other neighbor pair has one fret between them.',
    noteCount: (note: string, count: number, frets: number) =>
      `${note} shows up ${count} times between the nut and fret ${frets}. Octave shortcut: go two strings up and two frets right. If that jump crosses the B string (starting on D or G), it is three frets, because the B string is tuned a half step lower than the pattern. Fret 12 is always the open string again.`,
    range: 'Range',
    ranges: (max: number) => [[5, 'Frets 0–5'], [12, '0–12'], [max, `0–${max}`]] as [number, string][],
    quizNote: 'Name the note on the highlighted fret. Start with frets 0–5, and say the note out loud as you answer. That is what makes it stick.',
  },

  /* ---------- Progression ---------- */
  progression: {
    label: 'Progression',
    empty: 'Empty. Add chords from the map, or pick a ready-made progression below.',
    remove: 'Remove',
    bpm: 'BPM',
    timeSignature: 'Time signature',
    metronome: 'Metronome',
    slower: 'Slower',
    faster: 'Faster',
    tempo: 'Tempo',
    play: 'Play loop',
    stop: 'Stop',
    clear: 'Clear',
  },
}
