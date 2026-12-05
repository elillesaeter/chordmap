import { playMidis } from '../../audio/guitar'
import { Fretboard, type LabelMode, type Ring } from '../../components/Fretboard'
import { Seg } from '../../components/Seg'
import { useT } from '../../i18n'
import { nameMap } from '../../theory/keys'
import { FRETS, TUNINGS, type TuningId } from '../../theory/tunings'
import { CAGED_ORDER } from '../../theory/voicings'
import { NoteQuiz } from '../../exercises/NoteQuiz'
import { useApp, type NeckTab, type State } from './app'
import { cagedView, chordRole, labels, notesView, noteName, scalesView, triadsView, type Ctx } from './neckViews'

const LABEL_MODE: Record<State['lab'], LabelMode> = { name: 'name', deg: 'degree', int: 'interval' }

export function NeckPanel() {
  const t = useT(), { s, up, key, c, tuning, setTuning } = useApp()
  const ctx: Ctx = { s, key, c, tuning, t }
  const quizOn = s.neck === 'notes' && s.nview === 'quiz'
  const r = s.neck === 'caged' ? cagedView(ctx) : s.neck === 'triads' ? triadsView(ctx) : s.neck === 'notes' ? notesView(ctx) : scalesView(ctx)

  // The picked voicing is drawn on top and circled
  const notes = [...r.notes], rings: Ring[] = [...r.rings]
  if (s.voicing && s.neck !== 'notes') {
    const names = nameMap(key, c)
    s.voicing.forEach((f, si) => {
      if (f == null) return
      const pc = (tuning.midi[si] + f) % 12, i = notes.findIndex(n => n.string === si && n.fret === f)
      const n = { string: si, fret: f, ...chordRole(c, pc, true), labels: labels(ctx, pc, names) }
      if (i >= 0) notes[i] = n; else notes.push(n)
      rings.push({ string: si, fret: f })
    })
  }

  let ctrl
  if (s.neck === 'scales') {
    const n = s.view === 'full' || s.view === 'harm' ? 7 : 5
    const views = (['pent', 'blues', 'full', ...(s.mode === 'min' ? ['harm'] : []), 'arp'] as State['view'][]).map(v => [v, t.neck.views[v]] as [State['view'], string])
    ctrl = <>
      <div className="ctrl"><span>{t.neck.scale}</span>
        <Seg id="view" items={views} value={s.view} onChange={view => up(st => {
          const max = view === 'full' || view === 'harm' ? 7 : 5
          return { view, pos: st.pos.filter(k => k <= max) }
        })} /></div>
      <div className="ctrl"><span>{t.neck.positions}</span>
        <div className="seg" id="pos">
          <button aria-pressed={!s.pos.length} onClick={() => up({ pos: [] })}>{t.neck.all}</button>
          {[...Array(n)].map((_, i) => <button key={i} aria-pressed={s.pos.includes(i + 1)}
            onClick={() => up(st => ({ pos: st.pos.includes(i + 1) ? st.pos.filter(x => x !== i + 1) : [...st.pos, i + 1] }))}>{i + 1}</button>)}
        </div></div>
    </>
  } else if (s.neck === 'caged') {
    ctrl = <>
      <div className="ctrl"><span>{t.neck.shape}</span>
        <Seg id="shape" items={[['all', t.neck.all], ...CAGED_ORDER.map(L => [L, L] as [State['shape'], string])]} value={s.shape} onChange={shape => up({ shape })} /></div>
      <div className="ctrl"><span>{t.neck.aroundIt}</span>
        <Seg id="ov" items={(['none', 'pent', 'scale'] as const).map(o => [o, t.neck.overlays[o]] as [State['overlay'], string])} value={s.overlay} onChange={overlay => up({ overlay })} /></div>
    </>
  } else if (s.neck === 'triads') {
    ctrl = <div className="ctrl"><span>{t.neck.strings}</span>
      <Seg id="tset" items={tuning.triadSets.map((set, i) => [i, set.map(x => tuning.names[x]).join(' ')] as [number, string])} value={s.tset} onChange={tset => up({ tset })} /></div>
  } else {
    ctrl = <>
      <div className="ctrl"><span>{t.neck.mode}</span>
        <Seg id="nview" items={(['explore', 'quiz'] as const).map(v => [v, t.neck.noteViews[v]] as [State['nview'], string])} value={s.nview} onChange={nview => up({ nview })} /></div>
      {s.nview === 'explore'
        ? <div className="ctrl"><span>{t.neck.note}</span><div className="notechips" id="notechips">
            {[...Array(12)].map((_, pc) => <button key={pc} className="chip" aria-pressed={s.note === pc}
              onClick={() => { up({ note: pc }); playMidis([52 + ((pc - 4 + 12) % 12)]) }}>{noteName(key, pc)}</button>)}
            <button className="chip" aria-pressed={s.note === 'nat'} onClick={() => up({ note: 'nat' })}>{t.neck.allNaturals}</button>
          </div></div>
        : <div className="ctrl"><span>{t.neck.range}</span>
            <Seg id="qrange" items={t.neck.ranges(FRETS)} value={s.qrange} onChange={qrange => up({ qrange })} /></div>}
    </>
  }

  const labelMode = s.neck === 'notes' ? 'name' : LABEL_MODE[s.lab]
  const click = (si: number, f: number) => { if (!quizOn) playMidis([tuning.midi[si] + f]) }
  return (
    <section className="card neckcard" id="neckpanel">
      <div className="phead">
        <h2 className="h" id="ntitle">{s.neck === 'notes' ? t.neck.title : <>{t.neck.title} <span className="muted">· {t.explorer.inKey(c.name, t.key.title(key.name, s.mode))}</span></>}</h2>
        <div className="ctrls">
          <Seg id="ntab" items={(['scales', 'caged', 'triads', 'notes'] as NeckTab[]).map(n => [n, t.neck.tabs[n]] as [NeckTab, string])} value={s.neck} onChange={neck => up({ neck })} />
          <Seg id="lab" items={(['name', 'deg', 'int'] as const).map(l => [l, t.neck.labels[l]] as [State['lab'], string])} value={s.lab} onChange={lab => up({ lab })} hidden={s.neck === 'notes'} />
        </div>
      </div>
      <div className="nctrl" id="nctrl">{ctrl}</div>
      {quizOn ? <NoteQuiz key={tuning.id + s.qrange} tuning={tuning} strings={tuning.midi.map((_, i) => i)} frets={[0, s.qrange]} notes={[...Array(12).keys()]} /> : <>
      <div className="neckwrap only-desk" id="fret">
        <Fretboard tuning={tuning} notes={notes} rings={rings} regions={r.regions} labelMode={labelMode} onNoteClick={click} />
      </div>
      <div className="neckwrap vertical only-phone">
        <Fretboard tuning={tuning} notes={notes.filter(n => n.fret <= 12)} rings={rings.filter(n => n.fret <= 12)} labelMode={labelMode}
          onNoteClick={click} lastFret={12} orientation="vertical" />
      </div>
      </>}
      <div className="legendrow">
        {s.neck !== 'notes' && <>
          <span className="lg"><span className={'lgd ' + c.q} />{t.explorer.legend.tone}</span>
          <span className="lg"><span className={'lgd ring ' + c.q} />{t.explorer.legend.root}</span>
          <span className="lg"><span className="lgd scale" />{t.explorer.legend.scale}</span>
        </>}
        <span className="grow" />
        <label className="lg only-desk"><span>{t.neck.tuning}</span>
          <select id="tuning" className="select" value={s.tuning} onChange={e => setTuning(e.target.value)}>
            {(Object.keys(TUNINGS) as TuningId[]).map(id => <option key={id} value={id}>{t.neck.tunings[id]}</option>)}
          </select>
        </label>
      </div>
      <p className="fnote" id="fnote">{r.note + (s.voicing && s.neck !== 'notes' ? t.neck.voicingCircled : '')}</p>
    </section>
  )
}
