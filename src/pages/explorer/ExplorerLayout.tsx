/** The Explorer: one shared key header and state, with the tools (Neck, Map, Chords, Jam) as child routes */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Outlet } from 'react-router'
import { strum } from '../../audio/guitar'
import { buildKey, keySig, sigKeyName, type Alias } from '../../theory/keys'
import { MODES, type ModeId } from '../../theory/modes'
import { getTuning } from '../../theory/tunings'
import { AppContext, type App, type State, type Update } from './app'
import { KeyHeader } from './KeyHeader'
import { ToolTabs } from './ToolNav'
import { useClock } from './useClock'

function initialState(): State {
  const tuning = getTuning('e6')
  return {
    root: 0, mode: 'maj', alias: null, sel: 'I', vcat: 'base', voicing: null,
    neck: 'scales', lab: 'name', view: 'pent', pos: [], shape: 'all', overlay: 'pent', tset: tuning.triadSets.length - 1, tuning: tuning.id,
    note: 0, nview: 'explore', qrange: 12, quiz: { target: null, score: 0, total: 0, streak: 0, best: 0, answer: null },
    prog: ['I', 'V', 'vi', 'IV'], playing: false, click: false, bpm: 88, beats: 4, cur: -1, beat: 0,
  }
}

/** Harmonic minor only exists in minor */
const viewFor = (mode: ModeId, view: State['view']): State['view'] => (view === 'harm' && mode !== 'min' ? 'full' : view)

export default function ExplorerLayout() {
  const [s, setS] = useState(initialState)
  const up: Update = useCallback(p => setS(prev => ({ ...prev, ...(typeof p === 'function' ? p(prev) : p) })), [])
  const step = useRef(0)
  // The saved tuning is applied once the page is running (pages are pre-rendered without it)
  useEffect(() => {
    let id = 'e6'
    try { id = localStorage.getItem('chordmap.tuning') || 'e6' } catch { /* private mode */ }
    const t = getTuning(id)
    if (t.id !== 'e6') up({ tuning: t.id, tset: t.triadSets.length - 1 })
  }, [up])
  const key = useMemo(() => buildKey(s.root, s.mode, s.alias), [s.root, s.mode, s.alias])
  const tuning = useMemo(() => getTuning(s.tuning), [s.tuning])
  const c = key.chords[s.sel] ?? key.chords[key.home]

  const select = (id: string) => up({ sel: id, voicing: null })
  const clock = useClock(s, up, key, step)
  const app: App = {
    s, up, key, c, tuning, step, select, clock,
    pickChord: id => { select(id); strum(key.chords[id]) },
    setMode: (m: ModeId, alias?: Alias) => {
      step.current = 0
      up(st => ({ alias: alias || null, mode: m, sel: '', prog: [...MODES[m].progs[0].chords], voicing: null, view: viewFor(m, st.view) }))
    },
    setTuning: (id: string) => {
      const tu = getTuning(id)
      try { localStorage.setItem('chordmap.tuning', tu.id) } catch { /* private mode */ }
      up(st => ({ tuning: tu.id, voicing: null, quiz: { ...st.quiz, target: null }, tset: st.tset >= tu.triadSets.length ? tu.triadSets.length - 1 : st.tset }))
    },
    // Move to another key with the same notes, keeping the selected chord and the progression where they exist
    switchKey: (root: number, mode: ModeId) => {
      const name = sigKeyName(mode, keySig(key.scaleNames)), next = buildKey(root, mode, { name, mode })
      const find = (id: string) => { const o = key.chords[id]; return Object.values(next.chords).find(x => x.root === o.root && x.q === o.q)?.id }
      step.current = 0
      up(st => ({ alias: { name, mode }, root, mode, sel: find(c.id) || '', prog: st.prog.map(find).filter((x): x is string => !!x), voicing: null, view: viewFor(mode, st.view) }))
    },
  }

  return (
    <AppContext.Provider value={app}>
      <div className="explorer">
        <KeyHeader />
        <main className="tool"><Outlet /></main>
        <ToolTabs />
      </div>
    </AppContext.Provider>
  )
}
