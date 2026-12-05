/** The four Explorer tools. Each is a child route of the Explorer layout and shares its state. */
import { useState } from 'react'
import { Link } from 'react-router'
import { Fretboard } from '../../components/Fretboard'
import { Sheet } from '../../components/Sheet'
import { useT } from '../../i18n'
import { movesOf } from '../../theory/keys'
import { intervalName } from '../../theory/notes'
import { useApp } from './app'
import { ChordDetails } from './ChordDetails'
import { ChordMap } from './ChordMap'
import { ChordRow } from './ChordRow'
import { NeckPanel } from './NeckPanel'
import { scalesView } from './neckViews'
import { ProgressionBar, Tempo, playIcon } from './ProgressionBar'
import { ScaleStrip } from './ScaleStrip'
import { VoicingsPanel } from './VoicingsPanel'

export function NeckTool() {
  const t = useT(), { key, c } = useApp()
  const [sheet, setSheet] = useState(false)
  return (
    <>
      <ChordRow />
      <div className="neckgrid">
        <NeckPanel />
        <aside className="card only-desk" aria-label={t.explorer.chordDetails}><ChordDetails /></aside>
      </div>
      <button className="summary only-phone" onClick={() => setSheet(true)} aria-label={t.explorer.chordDetails}>
        <span className={'big ' + c.q}>{c.name}</span>
        <span className="col">
          <span className="mono muted small">{c.id} · {t.card.quality[c.q]} · {c.tones.join(' ')}</span>
          <span className="small">{t.explorer.nextShort(movesOf(key, c.id).map(id => key.chords[id].name).join(', '))}</span>
        </span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
      </button>
      {sheet && <Sheet title={t.explorer.chordDetails} onClose={() => setSheet(false)}><ChordDetails /></Sheet>}
    </>
  )
}

export function MapTool() {
  const t = useT(), { key, c, up, pickChord } = useApp()
  return (
    <>
      <div className="mapgrid">
        <section className="card mapcard">
          <div className="rowhead"><h2 className="h">{t.map.label}</h2><p className="hint">{t.explorer.mapHint(c.name)}</p></div>
          <ChordMap />
          <div className="legend">
            {(['maj', 'min', 'dim', 'dom7'] as const).map(q => <span key={q}><i className={'lgd ' + q} />{t.map.legend[q]}</span>)}
          </div>
          <p className="hint">{t.map.hint}</p>
        </section>
        <aside className="card selcard" aria-label={t.explorer.selected}>
          <span className="lbl">{t.explorer.selected}</span>
          <div className="cname"><span className={'big ' + c.q}>{c.name}</span><span className="mono muted">{c.id}</span><span className={'pill ' + c.q}>{t.card.quality[c.q]}</span></div>
          <div className="tones">{c.tones.map((n, i) => <span key={i} className="note"><b>{n}</b><span>{intervalName(c.tonesPc[i], c.root)}</span></span>)}</div>
          <p className="desc">{c.target ? t.card.borrowed(key.chords[c.target].name) : t.modes[key.mode].desc[c.id] ?? ''}</p>
          <div className="dsec"><span className="lbl">{t.explorer.tryNext}</span>
            <div className="nexts">{movesOf(key, c.id).map(id => <button key={id} className={'chip ' + key.chords[id].q} onClick={() => pickChord(id)}>{key.chords[id].name}</button>)}</div>
          </div>
          <div className="grow" />
          <div className="actions">
            <button className="primary" onClick={() => up(st => ({ prog: [...st.prog, c.id] }))}>{t.card.addToProgression}</button>
            <Link className="secondary" to="/explorer">{t.explorer.seeOnNeck}</Link>
          </div>
        </aside>
      </div>
      <ProgressionBar />
    </>
  )
}

export function ChordsTool() {
  return (
    <>
      <ChordRow />
      <VoicingsPanel />
      <ScaleStrip />
    </>
  )
}

export function JamTool() {
  const t = useT(), app = useApp(), { s, key, c, tuning, clock } = app
  const n = s.prog.length
  if (!n) return <section className="card"><p className="empty">{t.progression.empty}</p><Link className="secondary" to="/explorer/map">{t.explorer.tools.map}</Link></section>
  const idx = s.playing && s.cur >= 0 ? s.cur : Math.max(0, s.prog.indexOf(c.id))
  const now = key.chords[s.prog[idx]], next = key.chords[s.prog[(idx + 1) % n]]
  // Pentatonic over the chord playing now, with clashing notes swapped for borrowed chords
  const view = scalesView({ ...app, t, c: now, s: { ...s, view: 'pent', pos: [] } })
  return (
    <div className="jam">
      <div className="jamslots">
        {s.prog.map((id, i) => {
          const pc = key.chords[id]
          return <button key={i} className={`slot ${pc.q}${i === idx ? ' now' : ''}`} onClick={() => clock.jump(i)} aria-label={t.explorer.jumpTo(pc.name)}>
            <span className="sr">{id}</span><span className="sn">{pc.name}</span>
          </button>
        })}
      </div>
      <section className="card nowcard" aria-label={t.explorer.now}>
        <div className="nowrow">
          <div className="col"><span className="lbl">{t.explorer.now}</span><span className={'huge ' + now.q}>{now.name}</span></div>
          <div className="col end"><span className="lbl">{t.explorer.nextChord}</span><span className={'big ' + next.q}>{next.name}</span></div>
        </div>
        <div className="beatbar" aria-hidden="true">{[...Array(s.beats)].map((_, b) => <span key={b} className={'beat' + (s.playing && b === s.beat ? ' on' : s.playing && b < s.beat ? ' done' : '')} />)}</div>
        <div className="landon"><span>{t.explorer.landOn}</span>{now.tones.map(x => <span key={x} className={'aim ' + now.q}>{x}</span>)}</div>
      </section>
      <section className="card jamneck">
        <div className="rowhead"><span className="lbl">{t.explorer.pentatonicOf(t.key.title(key.name, s.mode))}</span><span className="small muted">{t.explorer.filled}</span></div>
        <div className="neckwrap"><Fretboard tuning={tuning} notes={view.notes.filter(x => x.fret <= 9)} labelMode="name" lastFret={9} /></div>
      </section>
      <div className="jamctl">
        <button className="round big" onClick={clock.play} aria-label={s.playing ? t.explorer.pause : t.explorer.play}>{playIcon(s.playing)}</button>
        <Tempo />
      </div>
    </div>
  )
}
