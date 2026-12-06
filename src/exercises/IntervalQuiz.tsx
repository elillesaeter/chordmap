/**
 * Name the interval. With the neck shown: a root (R) and a note somewhere above it, on the same
 * string or across strings, so you learn the shapes. With ear: true nothing is shown and you
 * name it from the sound alone. Root and note are always played one after the other.
 */
import { useEffect, useState } from 'react'
import { playMidis } from '../audio/guitar'
import { Fretboard, type FretNote } from '../components/Fretboard'
import { useT } from '../i18n'
import { INTERVALS, placesOf } from '../theory/intervals'
import type { Tuning } from '../theory/tunings'
import { QuizFrame, useScore } from './QuizFrame'

interface Props {
  tuning: Tuning
  strings: number[]
  frets: [number, number]
  /** Half steps, e.g. [3, 4, 7, 12] */
  intervals: number[]
  ear?: boolean
  onBest?: (best: number) => void
}
/** A root and the interval above it; on the neck, where each is played */
type Q = { root: number; semis: number; at?: { s: number; f: number }; to?: { s: number; f: number } }

const EAR_ROOTS = [...Array(13)].map((_, i) => 45 + i) // A2 to A3, where a guitar sounds clear

export function IntervalQuiz({ tuning, strings, frets, intervals, ear = false, onBest }: Props) {
  const L = useT().learn
  const [lo, hi] = frets
  // Every question the neck can show: each root position and each place its interval can be played
  const onNeck: Q[] = ear ? [] : strings.flatMap(s => [...Array(hi - lo + 1)].flatMap((_, i) => {
    const f = lo + i, root = tuning.midi[s] + f
    return intervals.flatMap(semis => placesOf(tuning, root + semis, strings, lo, hi)
      .filter(p => p.s !== s || p.f !== f)
      .map(to => ({ root, semis, at: { s, f }, to })))
  }))
  const pick = (last: Q | null): Q => {
    for (;;) {
      const q = ear
        ? { root: EAR_ROOTS[Math.floor(Math.random() * EAR_ROOTS.length)], semis: intervals[Math.floor(Math.random() * intervals.length)] }
        : onNeck[Math.floor(Math.random() * onNeck.length)]
      if (!last || q.root !== last.root || q.semis !== last.semis) return q
    }
  }
  // Deterministic first question for the pre-rendered page, the random one after
  const [q, setQ] = useState<Q>(ear ? { root: EAR_ROOTS[0], semis: intervals[0] } : onNeck[0])
  useEffect(() => setQ(pick(null)), []) // eslint-disable-line react-hooks/exhaustive-deps
  const [answer, setAnswer] = useState<number | null>(null)
  const [score, record] = useScore(onBest)
  const play = (x: Q = q) => playMidis([x.root, x.root + x.semis], 1, 0.6)

  const name = (semis: number) => L.intervalNames[semis]
  const notes: FretNote[] = q.at && q.to ? [
    { string: q.at.s, fret: q.at.f, role: 'focus', labels: { name: '', degree: '', interval: 'R' } },
    { string: q.to.s, fret: q.to.f, role: answer == null ? 'question' : answer === q.semis ? 'correct' : 'wrong', labels: { name: '', degree: '', interval: INTERVALS[q.semis] }, text: answer == null ? '?' : undefined },
  ] : []
  return (
    <QuizFrame
      question={ear ? L.ivQEar : L.ivQSee}
      action={<button className="chip" onClick={() => play()}>▶ {L.playIt}</button>}
      figure={!ear && [false, true].map(compact => <div key={String(compact)} className={'neckwrap ' + (compact ? 'only-phone' : 'only-desk')}>
        <Fretboard tuning={tuning} lastFret={Math.max(hi, 5)} labelMode="interval" activeStrings={strings} compact={compact} notes={notes} />
      </div>)}
      choices={[...intervals].sort((a, b) => a - b).map(s => ({ id: s, label: INTERVALS[s], aria: name(s) }))}
      correct={q.semis} answer={answer}
      onPick={s => { setAnswer(s); record(s === q.semis); play() }}
      explain={<>{L.ivIs(name(q.semis), q.semis)}{answer != null && answer !== q.semis && <> {L.ivPicked(name(answer), answer)}</>}</>}
      hint={ear ? L.ivHintEar : L.ivHintSee}
      onNext={() => { const n = pick(q); setQ(n); setAnswer(null); if (ear) play(n) }}
      score={score} />
  )
}
