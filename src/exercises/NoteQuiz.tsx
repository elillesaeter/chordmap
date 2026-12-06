/**
 * Name the note: one highlighted fret at a time. After an answer it says why, counting from the
 * nearest landmark, and waits for "Next". A streak of 10 counts as done (see courses/progress.ts).
 */
import { useEffect, useState } from 'react'
import { playMidis } from '../audio/guitar'
import { Fretboard } from '../components/Fretboard'
import { useT } from '../i18n'
import { fromLandmark } from '../theory/landmarks'
import { BOTH_NAMES, plainName, type PC } from '../theory/notes'
import type { Tuning } from '../theory/tunings'
import { QuizFrame, useScore } from './QuizFrame'

interface Props {
  tuning: Tuning
  strings: number[]
  frets: [number, number]
  notes: PC[]
  /** Called with the best streak whenever it improves */
  onBest?: (best: number) => void
}
type Spot = { s: number; f: number }

export function NoteQuiz({ tuning, strings, frets, notes, onBest }: Props) {
  const L = useT().learn
  const spots: Spot[] = strings.flatMap(s => [...Array(frets[1] - frets[0] + 1)].map((_, i) => ({ s, f: frets[0] + i })))
    .filter(p => notes.includes((tuning.midi[p.s] + p.f) % 12))
  const pick = (last: Spot | null) => {
    let p: Spot
    do p = spots[Math.floor(Math.random() * spots.length)]
    while (spots.length > 1 && last && p.s === last.s && p.f === last.f)
    return p
  }
  // The first render is the same on the server and in the browser (pages are pre-rendered); the random pick comes after
  const [target, setTarget] = useState<Spot>(spots[0])
  useEffect(() => setTarget(pick(null)), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [answer, setAnswer] = useState<PC | null>(null)
  const [score, record] = useScore(onBest)

  const open = tuning.midi[target.s] % 12, pc = (open + target.f) % 12
  const nameOf = (p: PC) => (notes.length === 12 ? BOTH_NAMES[p] : plainName(p, 'C'))
  const { at, steps } = fromLandmark(open, target.f), lmName = plainName((open + at) % 12, 'C')
  const why = steps === 0 ? L.isLandmark(target.f, nameOf(pc)) : L.near(steps, at, lmName)
  const role = answer == null ? 'question' as const : answer === pc ? 'correct' as const : 'wrong' as const
  return (
    <QuizFrame
      question={L.quizQ(target.f, strings.length > 1 ? { no: tuning.midi.length - target.s, name: tuning.names[target.s] } : null)}
      figure={[false, true].map(compact => <div key={String(compact)} className={'neckwrap ' + (compact ? 'only-phone' : 'only-desk')}>
        <Fretboard tuning={tuning} lastFret={Math.max(frets[1], 5)} labelMode="name" activeStrings={strings} compact={compact}
          notes={[{ string: target.s, fret: target.f, role, labels: { name: nameOf(pc), degree: '', interval: '' }, text: answer == null ? '?' : undefined }]} />
      </div>)}
      choices={[...notes].sort((a, b) => a - b).map(p => ({ id: p, label: nameOf(p) }))}
      correct={pc} answer={answer}
      onPick={p => { setAnswer(p); record(p === pc); playMidis([tuning.midi[target.s] + target.f]) }}
      explain={<>{L.itIs(nameOf(pc))} {why}</>}
      hint={L.hint}
      onNext={() => { setTarget(pick(target)); setAnswer(null) }}
      score={score} />
  )
}
