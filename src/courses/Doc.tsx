/** A lesson page: Markdown with interactive blocks rendered as components */
import { marked, type Token } from 'marked'
import { useMemo, type MouseEvent } from 'react'
import { useNavigate } from 'react-router'
import { playMidis } from '../audio/guitar'
import { Fretboard } from '../components/Fretboard'
import { NoteQuiz } from '../exercises/NoteQuiz'
import { namePc, plainName } from '../theory/notes'
import type { Tuning } from '../theory/tunings'
import { BLOCK_TYPES, fretsOf, notesOf, parseBlock, stringsOf, type BlockSpec } from './blocks'

type Part = { html: string } | { type: string; spec: BlockSpec }

/** Split the Markdown into runs of plain HTML and interactive blocks */
export function parts(md: string): Part[] {
  const out: Part[] = []
  let run: Token[] = []
  const flush = () => { if (run.length) out.push({ html: marked.parser(run) }); run = [] }
  for (const tok of marked.lexer(md)) {
    if (tok.type === 'code' && BLOCK_TYPES.includes(tok.lang as never)) { flush(); out.push({ type: tok.lang!, spec: parseBlock(tok.lang!, tok.text) }) }
    else run.push(tok)
  }
  flush()
  return out
}

function FretboardBlock({ tuning, spec }: { tuning: Tuning; spec: BlockSpec }) {
  const strings = stringsOf(tuning, spec), [lo, hi] = fretsOf(spec), notes = notesOf(spec), hl = (spec.highlight ?? []).map(namePc)
  const shown = strings.flatMap(s => [...Array(hi - lo + 1)].flatMap((_, i) => {
    const f = lo + i, pc = (tuning.midi[s] + f) % 12, name = plainName(pc, 'C')
    return notes.includes(pc) ? [{ string: s, fret: f, role: hl.includes(pc) ? 'focus' as const : 'scale' as const, labels: { name, degree: name, interval: name } }] : []
  }))
  return (
    <div className="widget fscroll">
      <Fretboard tuning={tuning} lastFret={Math.max(hi, 5)} notes={shown} labelMode={spec.labels === 'hidden' ? 'hidden' : 'name'} onNoteClick={(s, f) => playMidis([tuning.midi[s] + f])} />
    </div>
  )
}

export function Doc({ md, tuning }: { md: string; tuning: Tuning }) {
  const ps = useMemo(() => parts(md), [md]), navigate = useNavigate()
  // Links to other pages in the app navigate without a reload
  const click = (e: MouseEvent) => {
    const a = (e.target as Element).closest('a')
    const href = a?.getAttribute('href')
    if (href?.startsWith('/') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); navigate(href) }
  }
  return (
    <article className="prose" onClick={click}>
      {ps.map((p, i) => 'html' in p
        ? <div key={i} dangerouslySetInnerHTML={{ __html: p.html }} />
        : p.type === 'quiz'
          ? <NoteQuiz key={i} tuning={tuning} strings={stringsOf(tuning, p.spec)} frets={fretsOf(p.spec)} notes={notesOf(p.spec)} />
          : <FretboardBlock key={i} tuning={tuning} spec={p.spec} />)}
    </article>
  )
}
