/**
 * Name the note: one highlighted fret at a time. After an answer it says why, counting from the
 * nearest landmark, and waits for "Next note". A streak of 10 counts as done (see courses/progress.ts).
 */
import { useEffect, useState } from 'react'
import { playMidis } from '../audio/guitar'
import { Fretboard } from '../components/Fretboard'
import { STREAK_GOAL } from '../courses/progress'
import { useT } from '../i18n'
import { fromLandmark } from '../theory/landmarks'
import { BOTH_NAMES, plainName, type PC } from '../theory/notes'
import type { Tuning } from '../theory/tunings'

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
  const t = useT(), L = t.learn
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
  const [score, setScore] = useState({ right: 0, total: 0, streak: 0, best: 0 })

  const open = tuning.midi[target.s] % 12, pc = (open + target.f) % 12
  const nameOf = (p: PC) => (notes.length === 12 ? BOTH_NAMES[p] : plainName(p, 'C'))
  const choices = [...notes].sort((a, b) => a - b)
  const reply = (ans: PC) => {
    if (answer != null) return
    const ok = ans === pc, streak = ok ? score.streak + 1 : 0, best = Math.max(score.best, streak)
    setAnswer(ans)
    setScore({ right: score.right + (ok ? 1 : 0), total: score.total + 1, streak, best })
    if (best > score.best) onBest?.(best)
    playMidis([tuning.midi[target.s] + target.f])
  }
  const next = () => { setTarget(pick(target)); setAnswer(null) }
  const { at, steps } = fromLandmark(open, target.f), lmName = plainName((open + at) % 12, 'C')
  const why = steps === 0 ? L.isLandmark(target.f, nameOf(pc)) : L.near(steps, at, lmName)
  const ok = answer === pc, labels = { name: nameOf(pc), degree: '', interval: '' }
  return (
    <section className="widget quizbox" aria-label="Quiz">
      <div className="quizhead">
        <span className="qmsg">{L.quizQ(target.f, strings.length > 1 ? { no: tuning.midi.length - target.s, name: tuning.names[target.s] } : null)}</span>
        <span className="mono muted small">{L.scoreBest(`${score.right}/${score.total}`, score.best)}</span>
      </div>
      {[false, true].map(compact => <div key={String(compact)} className={'neckwrap ' + (compact ? 'only-phone' : 'only-desk')}>
        <Fretboard tuning={tuning} lastFret={Math.max(frets[1], 5)} labelMode="name" activeStrings={strings} compact={compact}
          notes={[{ string: target.s, fret: target.f, role: answer == null ? 'question' : ok ? 'correct' : 'wrong', labels, text: answer == null ? '?' : undefined }]} />
      </div>)}
      <div className={'answers' + (choices.length > 7 ? ' many' : '')} id="qanswers">
        {choices.map(p => {
          const cls = answer == null ? '' : p === pc ? ' ok' : p === answer ? ' bad' : ' dis'
          return <button key={p} className={'ans' + cls} disabled={answer != null} onClick={() => reply(p)} aria-label={nameOf(p)}>{nameOf(p)}</button>
        })}
      </div>
      <div className="feedback">
        {answer == null ? <p className="muted">{L.hint}</p> : <>
          <p><b className={ok ? 'okc' : 'badc'}>{ok ? L.right(nameOf(pc)) : L.wrong(nameOf(pc))}</b> {why}</p>
          <button className="primary" onClick={next} autoFocus>{L.nextNote} →</button>
        </>}
      </div>
      <div className="streak">
        <div className="streakhead"><span>{L.streak}</span><span className="mono">{score.streak} / {STREAK_GOAL}</span></div>
        <div className="stks" aria-hidden="true">{[...Array(STREAK_GOAL)].map((_, i) => <span key={i} className={'stk' + (i < score.streak ? ' on' : '')} />)}</div>
      </div>
    </section>
  )
}
