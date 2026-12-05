/** Name the note: one highlighted fret at a time, answer with buttons, keep score */
import { useEffect, useRef, useState } from 'react'
import { playMidis } from '../audio/guitar'
import { Fretboard } from '../components/Fretboard'
import { useT } from '../i18n'
import { BOTH_NAMES, plainName, type PC } from '../theory/notes'
import type { Tuning } from '../theory/tunings'

interface Props { tuning: Tuning; strings: number[]; frets: [number, number]; notes: PC[] }
type Spot = { s: number; f: number }

export function NoteQuiz({ tuning, strings, frets, notes }: Props) {
  const t = useT()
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
  const [answer, setAnswer] = useState<number | null>(null)
  const [score, setScore] = useState({ right: 0, total: 0, streak: 0, best: 0 })
  const timer = useRef<number>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const pc = (tuning.midi[target.s] + target.f) % 12
  const choices = [...notes].sort((a, b) => a - b)
  const nameOf = (p: PC) => (notes.length === 12 ? BOTH_NAMES[p] : plainName(p, 'C'))
  const reply = (ans: number) => {
    if (answer != null) return
    const ok = ans === pc
    setAnswer(ans)
    setScore(s => ({ right: s.right + (ok ? 1 : 0), total: s.total + 1, streak: ok ? s.streak + 1 : 0, best: ok ? Math.max(s.best, s.streak + 1) : s.best }))
    playMidis([tuning.midi[target.s] + target.f])
    timer.current = window.setTimeout(() => { setTarget(pick(target)); setAnswer(null) }, ok ? 800 : 1600)
  }
  const msg = answer == null ? t.neck.quizAsk(tuning.midi.length - target.s, tuning.names[target.s], target.f)
    : answer === pc ? t.neck.quizRight(nameOf(pc)) : t.neck.quizWrong(nameOf(pc))
  const labels = { name: nameOf(pc), degree: '', interval: '' }
  return (
    <div className="widget">
      <div className="fscroll">
        <Fretboard tuning={tuning} lastFret={Math.max(frets[1], 5)} labelMode="name"
          notes={[answer == null ? { string: target.s, fret: target.f, role: 'question', labels, text: '?' } : { string: target.s, fret: target.f, role: answer === pc ? 'correct' : 'wrong', labels }]} />
      </div>
      <div className="quiz">
        <div className="qstat">
          <span className={'qmsg' + (answer == null ? '' : answer === pc ? ' ok' : ' bad')}>{msg}</span>
          <span>{t.neck.score} <b>{score.right}/{score.total}</b></span><span>{t.neck.streak} <b>{score.streak}</b></span><span>{t.neck.best} <b>{score.best}</b></span>
        </div>
        <div className="qrow">{choices.map(p => <button key={p} disabled={answer != null} onClick={() => reply(p)}>{nameOf(p)}</button>)}</div>
      </div>
    </div>
  )
}
