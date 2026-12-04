import { strum } from '../../audio/guitar'
import { useT } from '../../i18n'
import { movesOf, scaleFor } from '../../theory/keys'
import { MODES } from '../../theory/modes'
import { intervalName } from '../../theory/notes'
import { useApp } from './app'

export function ChordCard() {
  const t = useT(), { s, up, key, c, pickChord } = useApp()
  const sc = scaleFor(key, c, s.view), M = MODES[s.mode], scaleLabel = t.card.scaleName(t.key.title(key.name, s.mode))
  const desc = c.target ? t.card.borrowed(key.chords[c.target].name) : t.modes[s.mode].desc[c.id] ?? t.genericChordDesc(c.q, M.sig?.[0] ?? '', s.mode)
  const fNames = sc.foreign.map(p => c.tones[c.tonesPc.indexOf(p)])
  const play = !sc.foreign.length ? t.card.wholeScale(scaleLabel, c.tones)
    : t.card.swap(scaleLabel, sc.removed.map(p => key.scaleNames[p]), fNames, c.name, key.chords[c.target!].name)
  const mode = c.modeIndex != null ? `${c.rootName} ${(s.mode === 'maj' || s.mode === 'min') && t.modeNamesExplained[c.modeIndex] || t.modeNames[c.modeIndex]}` : t.card.borrowedMode(c.rootName)
  return (
    <section className="panel card" id="card">
      <div><p className="label">{t.card.label}</p>
        <div className="cname"><b className={'c-' + c.q}>{c.name}</b><span>{c.id}</span><span className={'qtag bg-' + c.q}>{t.card.quality[c.q]}</span></div>
      </div>
      <div className="tones">
        {c.tones.map((tone, i) => <span key={i} className={'tone' + (sc.foreign.includes(c.tonesPc[i]) ? ' foreign' : '')}>{tone}<small>{intervalName(c.tonesPc[i], c.root)}</small></span>)}
      </div>
      <p>{desc}</p>
      <dl className="facts">
        {c.q7 !== c.q && <><dt>{t.card.asSeventh}</dt><dd><span className="mono">{c.name7}</span> · {c.tones7.join(' ')}</dd></>}
        <dt>{t.card.mode}</dt><dd>{mode}</dd>
      </dl>
      <div><p className="label">{t.card.movesTo}</p>
        <div className="nexts">{movesOf(key, c.id).map(id => <button key={id} className={'nx c-' + key.chords[id].q} onClick={() => pickChord(id)}>{key.chords[id].name}</button>)}</div>
      </div>
      <div><p className="label">{t.card.playOver}</p><p>{play}</p></div>
      <div className="actions">
        <button className="btn primary" id="strum" onClick={() => strum(c)}>{t.card.playChord}</button>
        <button className="btn" id="add" onClick={() => up(st => ({ prog: [...st.prog, c.id] }))}>{t.card.addToProgression}</button>
      </div>
    </section>
  )
}
