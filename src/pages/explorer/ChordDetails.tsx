/** Everything about the selected chord: tones, what it does, where it goes, what to play over it, voicings */
import { Link } from 'react-router'
import { strum, strumFrets } from '../../audio/guitar'
import { ChordDiagram } from '../../components/ChordDiagram'
import { useT } from '../../i18n'
import { movesOf, scaleFor } from '../../theory/keys'
import { MODES } from '../../theory/modes'
import { intervalName } from '../../theory/notes'
import { voicings } from '../../theory/voicings'
import { useApp } from './app'
import { describeVoicing } from './VoicingsPanel'

export function ChordDetails({ voicingCount = 3 }: { voicingCount?: number }) {
  const t = useT(), { s, up, key, c, tuning, pickChord } = useApp()
  const sc = scaleFor(key, c, s.view), M = MODES[s.mode], scaleLabel = t.card.scaleName(t.key.title(key.name, s.mode))
  const desc = c.target ? t.card.borrowed(key.chords[c.target].name) : t.modes[s.mode].desc[c.id] ?? t.genericChordDesc(c.q, M.sig?.[0] ?? '', s.mode)
  const fNames = sc.foreign.map(p => c.tones[c.tonesPc.indexOf(p)])
  const play = !sc.foreign.length ? t.card.wholeScale(scaleLabel, c.tones)
    : t.card.swap(scaleLabel, sc.removed.map(p => key.scaleNames[p]), fNames, c.name, key.chords[c.target!].name)
  const mode = c.modeIndex != null ? `${c.rootName} ${(s.mode === 'maj' || s.mode === 'min') && t.modeNamesExplained[c.modeIndex] || t.modeNames[c.modeIndex]}` : t.card.borrowedMode(c.rootName)
  const vs = voicings(tuning, c, 'base').slice(0, voicingCount)
  return (
    <div className="details" id="card">
      <div className="dhead">
        <span className="lbl">{t.card.label}</span>
        <div className="cname"><span className={'big ' + c.q}>{c.name}</span><span className="mono muted">{c.id}</span><span className={'pill ' + c.q}>{t.card.quality[c.q]}</span></div>
      </div>
      <div className="tones">
        {c.tones.map((tone, i) => <span key={i} className={'note' + (sc.foreign.includes(c.tonesPc[i]) ? ' foreign' : '')}><b>{tone}</b><span>{intervalName(c.tonesPc[i], c.root)}</span></span>)}
        {c.q7 !== c.q && <span className="note" title={c.tones7.join(' ')}><span>7th</span><b>{c.name7}</b></span>}
      </div>
      <p className="desc">{desc}</p>
      <p className="muted small">{t.card.mode}: {mode}</p>
      <div className="dsec"><span className="lbl">{t.card.movesTo}</span>
        <div className="nexts">{movesOf(key, c.id).map(id => <button key={id} className={'chip ' + key.chords[id].q} onClick={() => pickChord(id)}>{key.chords[id].name} <span className="mono muted">{id}</span></button>)}</div>
      </div>
      <div className="dsec"><span className="lbl">{t.card.playOver}</span><p className="tip">{play}</p></div>
      <div className="dsec"><span className="lbl">{t.voicings.title(c.name)}</span>
        <div className="vgrid compact">
          {vs.map(v => {
            const [title, sub] = describeVoicing(t, tuning, v)
            const on = s.voicing?.join() === v.frets.join()
            return <ChordDiagram key={v.frets.join()} v={v} tuning={tuning} root={c.root} chordQ={c.q} title={title} sub={sub} on={on}
              onPick={() => { up({ voicing: on ? null : v.frets }); if (!on) strumFrets(tuning, v.frets) }} />
          })}
        </div>
        <Link to="/explorer/chords" className="more">{t.explorer.allVoicings} →</Link>
      </div>
      <div className="actions">
        <button className="primary" id="strum" onClick={() => strum(c)}>{t.card.playChord}</button>
        <button className="secondary" id="add" onClick={() => up(st => ({ prog: [...st.prog, c.id] }))}>{t.card.addToProgression}</button>
      </div>
    </div>
  )
}
