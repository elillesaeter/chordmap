/** The progression: play/stop, tempo, metronome, time signature, the chord slots and ready-made progressions */
import { useT } from '../../i18n'
import { MODES } from '../../theory/modes'
import { useApp } from './app'

const METERS: [number, string][] = [[2, '2/4'], [3, '3/4'], [4, '4/4'], [5, '5/4'], [6, '6/8'], [7, '7/8']]
export const playIcon = (playing: boolean) => playing
  ? <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
  : <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" /></svg>

export function Tempo() {
  const t = useT(), { s, clock } = useApp()
  return (
    <div className="tempo">
      <button className="sq" aria-label={t.progression.slower} onClick={() => clock.setBpm(s.bpm - 5)}>−</button>
      <span className="mono" id="bpmv">{s.bpm} bpm</span>
      <button className="sq" aria-label={t.progression.faster} onClick={() => clock.setBpm(s.bpm + 5)}>+</button>
    </div>
  )
}

export function ProgressionBar() {
  const t = useT(), { s, up, key, c, step, clock, pickChord } = useApp()
  const remove = (i: number) => { const prog = s.prog.filter((_, j) => j !== i); up({ prog }); if (!prog.length) clock.stop() }
  return (
    <section className="card progbar" id="progpanel" aria-label={t.progression.label}>
      <div className="progctl">
        <button className="round" id="play" onClick={clock.play} aria-label={s.playing ? t.progression.stop : t.progression.play}>{playIcon(s.playing)}</button>
        <div className="col">
          <span className="lbl">{t.progression.label}</span>
          <Tempo />
        </div>
        <button className={'sq' + (s.click ? ' on' : '')} id="metro" aria-pressed={s.click} aria-label={t.progression.metronome} title={t.progression.metronome} onClick={clock.toggleClick}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M9 3h6l4 18H5z" /><path d="M12 15l5-8" /></svg>
        </button>
        <select id="meter" className="select" aria-label={t.progression.timeSignature} value={s.beats} onChange={e => { up({ beats: +e.target.value }); step.current = 0 }}>
          {METERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <div className="slots" id="prog">
        {s.prog.map((id, i) => {
          const pc = key.chords[id], now = s.playing && i === s.cur
          return (
            <div key={i} className={`slot ${pc.q}${now ? ' now' : ''}`}>
              <button className="slotbtn" onClick={() => pickChord(id)}><span className="sr">{id}</span><span className="sn">{pc.name}</span></button>
              {now && <span className="beats">{[...Array(s.beats)].map((_, b) => <span key={b} className={'beat' + (b === s.beat ? ' on' : '')} />)}</span>}
              <button className="x" aria-label={`${t.progression.remove} ${pc.name}`} onClick={() => remove(i)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
          )
        })}
        <button className="addslot" onClick={() => up(st => ({ prog: [...st.prog, c.id] }))}>{t.explorer.add(c.name)}</button>
        <button className="secondary" id="clear" onClick={() => { clock.stop(); up({ prog: [] }) }}>{t.progression.clear}</button>
      </div>
      <div className="presets" id="presets">
        {MODES[s.mode].progs.map(p => <button key={p.id} className="pre" onClick={() => { up({ prog: [...p.chords] }); step.current = 0 }}>
          {t.progressions[p.id]}<span>{p.chords.map(id => key.chords[id].name).join(' – ')}</span>
        </button>)}
      </div>
    </section>
  )
}
