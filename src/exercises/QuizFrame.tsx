/**
 * What every quiz shares: the question, a figure, answer buttons, feedback with an explanation,
 * a Next button and the streak towards STREAK_GOAL. The quiz itself decides the question and the answer.
 */
import { useState, type ReactNode } from 'react'
import { STREAK_GOAL } from '../courses/progress'
import { useT } from '../i18n'

export interface Score { right: number; total: number; streak: number; best: number }

/** Score and streak; onBest is called whenever the best streak improves */
export function useScore(onBest?: (best: number) => void): [Score, (ok: boolean) => void] {
  const [score, setScore] = useState<Score>({ right: 0, total: 0, streak: 0, best: 0 })
  const record = (ok: boolean) => {
    const streak = ok ? score.streak + 1 : 0, best = Math.max(score.best, streak)
    setScore({ right: score.right + (ok ? 1 : 0), total: score.total + 1, streak, best })
    if (best > score.best) onBest?.(best)
  }
  return [score, record]
}

interface Props<C> {
  question: ReactNode
  /** Beside the question, e.g. a play button */
  action?: ReactNode
  figure?: ReactNode
  choices: { id: C; label: string; aria?: string }[]
  correct: C
  answer: C | null
  onPick: (id: C) => void
  /** Shown after an answer, after "Right" or "Not quite" */
  explain: ReactNode
  hint: string
  onNext: () => void
  score: Score
}

export function QuizFrame<C extends string | number>({ question, action, figure, choices, correct, answer, onPick, explain, hint, onNext, score }: Props<C>) {
  const L = useT().learn, ok = answer === correct
  return (
    <section className="widget quizbox" aria-label="Quiz">
      <div className="quizhead">
        <span className="qmsg">{question}</span>
        {action}
        <span className="mono muted small">{L.scoreBest(`${score.right}/${score.total}`, score.best)}</span>
      </div>
      {figure}
      <div className={'answers' + (choices.length > 7 ? ' many' : '')}>
        {choices.map(c => {
          const cls = answer == null ? '' : c.id === correct ? ' ok' : c.id === answer ? ' bad' : ' dis'
          return <button key={c.id} className={'ans' + cls} disabled={answer != null} onClick={() => onPick(c.id)} aria-label={c.aria ?? c.label}>{c.label}</button>
        })}
      </div>
      <div className="feedback">
        {answer == null ? <p className="muted">{hint}</p> : <>
          <p><b className={ok ? 'okc' : 'badc'}>{ok ? L.correct : L.notQuite}</b> {explain}</p>
          <button className="primary" onClick={onNext} autoFocus>{L.nextQuestion} →</button>
        </>}
      </div>
      <div className="streak">
        <div className="streakhead"><span>{L.streak}</span><span className="mono">{score.streak} / {STREAK_GOAL}</span></div>
        <div className="stks" aria-hidden="true">{[...Array(STREAK_GOAL)].map((_, i) => <span key={i} className={'stk' + (i < score.streak ? ' on' : '')} />)}</div>
      </div>
    </section>
  )
}
