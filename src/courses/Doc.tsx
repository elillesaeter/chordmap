/**
 * A lesson page from Markdown. The structure comes from the Markdown itself:
 * - the "# " title and the paragraph under it become the lesson header
 * - every "## " heading is a numbered section (See, Test, Play), shown as steps in the lesson bar
 * - fenced blocks (fretboard, quiz, rule, landmarks, intervals, interval-quiz) become interactive (see blocks.ts)
 * - a numbered list whose items start with bold text becomes ticked-off exercises
 */
import { marked, type Token, type Tokens } from 'marked'
import { useMemo, useState, type MouseEvent } from 'react'
import { useNavigate } from 'react-router'
import { playMidis } from '../audio/guitar'
import { Fretboard, type FretNote } from '../components/Fretboard'
import { IntervalQuiz } from '../exercises/IntervalQuiz'
import { NoteQuiz } from '../exercises/NoteQuiz'
import { useT } from '../i18n'
import { placesOf, semisOf } from '../theory/intervals'
import { landmarkFrets, naturalSteps } from '../theory/landmarks'
import { namePc, plainName } from '../theory/notes'
import type { Tuning } from '../theory/tunings'
import { BLOCK_TYPES, QUIZ_TYPES, fretsOf, notesOf, openPcOf, parseBlock, stringsOf, type BlockSpec, type BlockType } from './blocks'
import type { LessonProgress } from './progress'

export type Part =
  | { kind: 'title'; text: string }
  | { kind: 'lede'; html: string }
  | { kind: 'section'; text: string; n: number; id: string }
  | { kind: 'html'; html: string }
  | { kind: 'block'; type: BlockType; spec: BlockSpec }
  | { kind: 'exercises'; items: { title: string; html: string }[] }

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9æøå]+/g, '-').replace(/^-|-$/g, '')

/** Split a lesson into its parts */
export function parts(md: string): Part[] {
  const out: Part[] = []
  let run: Token[] = [], n = 0
  const flush = () => { if (run.length) out.push({ kind: 'html', html: marked.parser(run) }); run = [] }
  for (const tok of marked.lexer(md)) {
    if (tok.type === 'heading' && tok.depth === 1 && !out.length) out.push({ kind: 'title', text: tok.text })
    else if (tok.type === 'paragraph' && out.length === 1 && out[0].kind === 'title' && !run.length) out.push({ kind: 'lede', html: marked.parseInline(tok.text) as string })
    else if (tok.type === 'heading' && tok.depth === 2) { flush(); out.push({ kind: 'section', text: tok.text, n: ++n, id: slug(tok.text) }) }
    else if (tok.type === 'code' && BLOCK_TYPES.includes(tok.lang as BlockType)) { flush(); out.push({ kind: 'block', type: tok.lang as BlockType, spec: parseBlock(tok.lang!, tok.text) }) }
    else if (tok.type === 'list' && tok.ordered && (tok as Tokens.List).items.every(i => /^\*\*.+?\*\*/.test(i.text))) {
      flush()
      out.push({ kind: 'exercises', items: (tok as Tokens.List).items.map(i => {
        const [, title, rest] = i.text.match(/^\*\*(.+?)\*\*\s*([\s\S]*)$/)!
        return { title: title.replace(/\.$/, ''), html: marked.parseInline(rest) as string }
      }) })
    } else if (tok.type !== 'space' || run.length) run.push(tok)
  }
  flush()
  return out
}

/** What a lesson contains, for its progress: how many quizzes and exercises, and its sections */
export function summary(md: string) {
  const ps = parts(md), sections: { text: string; n: number; id: string; has: 'quiz' | 'exercises' | null }[] = []
  let quizzes = 0, exercises = 0
  for (const p of ps) {
    if (p.kind === 'section') sections.push({ text: p.text, n: p.n, id: p.id, has: null })
    const cur = sections[sections.length - 1]
    if (p.kind === 'block' && QUIZ_TYPES.includes(p.type)) { quizzes++; if (cur) cur.has = 'quiz' }
    if (p.kind === 'exercises') { exercises += p.items.length; if (cur && !cur.has) cur.has = 'exercises' }
  }
  return { quizzes, exercises, sections }
}

function FretboardBlock({ tuning, spec }: { tuning: Tuning; spec: BlockSpec }) {
  const t = useT(), [only, setOnly] = useState(false)
  const strings = stringsOf(tuning, spec), [lo, hi] = fretsOf(spec), notes = notesOf(spec), hl = (spec.highlight ?? []).map(namePc)
  const shown: FretNote[] = strings.flatMap(s => {
    const lms = spec.landmarks ? landmarkFrets(tuning.midi[s] % 12) : []
    return [...Array(hi - lo + 1)].flatMap((_, i) => {
      const f = lo + i, pc = (tuning.midi[s] + f) % 12, name = plainName(pc, 'C'), lm = lms.includes(f)
      if (!notes.includes(pc) || (only && !lm)) return []
      const role = lm ? 'landmark' as const : hl.includes(pc) ? 'focus' as const : 'scale' as const
      return [{ string: s, fret: f, role, labels: { name, degree: name, interval: name } }]
    })
  })
  return (
    <figure className="widget">
      {spec.landmarks && <div className="fighead">
        <span className="figtitle">{t.learn.figTitle(t.learn.strings(spec.strings ?? []), lo, hi)}</span>
        <div className="seg" role="group">
          <button aria-pressed={!only} onClick={() => setOnly(false)}>{t.learn.allNaturals}</button>
          <button aria-pressed={only} onClick={() => setOnly(true)}>{t.learn.landmarksOnly}</button>
        </div>
      </div>}
      {[false, true].map(compact => <div key={String(compact)} className={'neckwrap ' + (compact ? 'only-phone' : 'only-desk')}>
        <Fretboard tuning={tuning} lastFret={Math.max(hi, 5)} notes={shown} activeStrings={spec.strings ? strings : undefined} compact={compact}
          labelMode={spec.labels === 'hidden' ? 'hidden' : 'name'} onNoteClick={(s, f) => playMidis([tuning.midi[s] + f])} />
      </div>)}
      {spec.landmarks && <div className="legendrow">
        <span className="lg"><span className="lgd dom7" />{t.learn.legendLandmark}</span>
        <span className="lg"><span className="lgd scale" />{t.learn.legendStep}</span>
      </div>}
    </figure>
  )
}

function RuleBlock({ spec }: { spec: BlockSpec }) {
  const t = useT(), steps = naturalSteps(spec.from ?? 'E')
  return (
    <figure className="widget rulefig">
      <figcaption className="lbl">{t.learn.oneRule}</figcaption>
      <div className="rule" role="img" aria-label={t.learn.ruleAria(steps.map(x => x.letter + (x.gap ? ` ${x.gap}` : '')).join(', '))}>
        {steps.map((x, i) => <span key={i} className="rulestep">
          <span className={'rl' + (i === 0 || i === 7 ? ' e' : '')}>{x.letter}</span>
          {x.gap > 0 && <span className={'gap' + (x.gap === 1 ? ' h' : ' w')}><span>{x.gap}</span><span className="ln" /></span>}
        </span>)}
      </div>
      <p className="muted small">{t.learn.ruleCaption}</p>
    </figure>
  )
}

function LandmarksBlock({ spec }: { spec: BlockSpec }) {
  const t = useT(), open = openPcOf(spec.string!)
  const tiles = landmarkFrets(open).filter(f => f > 0)
  return (
    <div className="tiles">
      {tiles.map(f => <div key={f} className="tile"><span className="tn">{plainName((open + f) % 12, 'C')}</span><span className="tf">{t.learn.fret(f)}</span></div>)}
    </div>
  )
}

/** A root (R) and the intervals above it, everywhere they can be played on the chosen strings */
function IntervalsBlock({ tuning, spec }: { tuning: Tuning; spec: BlockSpec }) {
  const t = useT(), [lo, hi] = fretsOf(spec), strings = stringsOf(tuning, spec)
  const rs = stringsOf(tuning, { strings: [spec.string!] })[0], rf = spec.fret!, root = tuning.midi[rs] + rf
  const notes: FretNote[] = [
    ...spec.intervals!.flatMap(iv => placesOf(tuning, root + semisOf(iv), strings, lo, hi)
      .map(p => ({ string: p.s, fret: p.f, role: 'chordSoft' as const, quality: 'maj' as const, labels: { name: '', degree: '', interval: iv } }))),
    { string: rs, fret: rf, role: 'focus', labels: { name: '', degree: '', interval: 'R' } },
  ]
  return (
    <figure className="widget">
      {[false, true].map(compact => <div key={String(compact)} className={'neckwrap ' + (compact ? 'only-phone' : 'only-desk')}>
        <Fretboard tuning={tuning} lastFret={Math.max(hi, 5)} notes={notes} activeStrings={spec.strings ? strings : undefined} compact={compact} labelMode="interval"
          onNoteClick={(s, f) => { const m = tuning.midi[s] + f; playMidis(m === root ? [root] : [root, m], 1, 0.6) }} />
      </div>)}
      <figcaption className="muted small">{t.learn.clickToHear}</figcaption>
    </figure>
  )
}

interface DocProps {
  md: string
  tuning: Tuning
  /** Shown above the title, e.g. "Lesson 1.1" */
  kicker?: string
  progress?: LessonProgress
  onProgress?: (patch: LessonProgress) => void
}

export function Doc({ md, tuning, kicker, progress = {}, onProgress }: DocProps) {
  const ps = useMemo(() => parts(md), [md]), navigate = useNavigate()
  // Links to other pages in the app navigate without a reload
  const click = (e: MouseEvent) => {
    const a = (e.target as Element).closest('a')
    const href = a?.getAttribute('href')
    if (href?.startsWith('/') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); navigate(href) }
  }
  const done = progress.done ?? []
  let ex = 0, qz = 0 // exercises and quizzes are numbered in order through the lesson
  const onBest = (k: number) => (best: number) => {
    const quiz = [...(progress.quiz ?? [])]
    if (best > (quiz[k] ?? 0)) { quiz[k] = best; onProgress?.({ quiz: [...quiz].map(x => x ?? 0) }) }
  }
  return (
    <article className="prose lesson" onClick={click}>
      {ps.map((p, i) => {
        switch (p.kind) {
          case 'title': return <header key={i} className="lhead">{kicker && <span className="lbl kicker">{kicker}</span>}<h1>{p.text}</h1></header>
          case 'lede': return <p key={i} className="lede" dangerouslySetInnerHTML={{ __html: p.html }} />
          case 'section': return <h2 key={i} id={p.id} className="sec"><span className="secn">{p.n}</span><span>{p.text}</span></h2>
          case 'html': return <div key={i} className="html" dangerouslySetInnerHTML={{ __html: p.html.replace(/<blockquote>/g, '<blockquote class="tipbox">') }} />
          case 'exercises': return (
            <div key={i} className="exs">
              {p.items.map(item => {
                const k = ex++, on = done.includes(k)
                return <button key={k} className={'ex' + (on ? ' done' : '')} aria-pressed={on}
                  onClick={() => onProgress?.({ done: on ? done.filter(x => x !== k) : [...done, k] })}>
                  <span className="box">{on && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#06201C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>}</span>
                  <span className="col"><span className="extitle">{item.title}</span><span className="extext" dangerouslySetInnerHTML={{ __html: item.html }} /></span>
                </button>
              })}
            </div>
          )
          case 'block':
            if (p.type === 'quiz') return <NoteQuiz key={i} tuning={tuning} strings={stringsOf(tuning, p.spec)} frets={fretsOf(p.spec)} notes={notesOf(p.spec)} onBest={onBest(qz++)} />
            if (p.type === 'interval-quiz') return <IntervalQuiz key={i} tuning={tuning} strings={stringsOf(tuning, p.spec)} frets={fretsOf(p.spec)}
              intervals={p.spec.intervals!.map(semisOf)} ear={p.spec.ear} onBest={onBest(qz++)} />
            if (p.type === 'intervals') return <IntervalsBlock key={i} tuning={tuning} spec={p.spec} />
            if (p.type === 'rule') return <RuleBlock key={i} spec={p.spec} />
            if (p.type === 'landmarks') return <LandmarksBlock key={i} spec={p.spec} />
            return <FretboardBlock key={i} tuning={tuning} spec={p.spec} />
        }
      })}
    </article>
  )
}

