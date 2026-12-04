import { strumFrets } from '../../audio/guitar'
import { ChordDiagram } from '../../components/ChordDiagram'
import { Seg } from '../../components/Seg'
import { useT, type Messages } from '../../i18n'
import type { Tuning } from '../../theory/tunings'
import { voicings, type Voicing, type VoicingCategory } from '../../theory/voicings'
import { useApp } from './app'

/** Title and subtitle of a voicing card */
export function describeVoicing(t: Messages, tuning: Tuning, v: Voicing): [string, string] {
  const V = t.voicings, l = v.label, name = (s: number) => tuning.names[s]
  switch (l.kind) {
    case 'open': return [V.openTitle, V.openSub]
    case 'shape': return [V.shapeTitle(l.shape), V.shapeSub(name(l.string), l.fret)]
    case 'lowString': return [V.lowTitle(l.shape, name(l.string)), V.lowSub(l.tone, name(l.string))]
    case 'power': return [V.powerTitle(name(l.string)), V.powerSub(l.fret, l.oneFinger)]
    case 'triad': return [V.inversions[l.inversion], V.triadStrings(l.lower)]
  }
}

export function VoicingsPanel() {
  const t = useT(), { s, up, c, tuning } = useApp()
  const list = voicings(tuning, c, s.vcat)
  const cats: [VoicingCategory, string][] = [['base', t.voicings.cats.base], ['sev', t.voicings.cats.sev(c.name7)], ['pow', t.voicings.cats.pow], ['tri', t.voicings.cats.tri]]
  const pick = (v: Voicing) => {
    const same = s.voicing?.join() === v.frets.join()
    up({ voicing: same ? null : v.frets })
    if (!same) strumFrets(tuning, v.frets)
  }
  return (
    <section className="panel" id="voicepanel">
      <div className="phead">
        <p className="label" id="vtitle">{t.voicings.title(c.name)}</p>
        <Seg id="vcat" items={cats} value={s.vcat} onChange={vcat => up({ vcat, voicing: null })} />
      </div>
      <div className="vgrid" id="vgrid">
        {list.length ? list.map(v => {
          const [title, sub] = describeVoicing(t, tuning, v)
          return <ChordDiagram key={v.frets.join()} v={v} tuning={tuning} root={c.root} chordQ={c.q} title={title} sub={sub}
            on={s.voicing?.join() === v.frets.join()} onPick={() => pick(v)} />
        }) : <span className="empty">{t.voicings.noPower}</span>}
      </div>
      <p className="vnote" id="vnote">{t.voicings.notes[s.vcat] + t.voicings.tapHint}</p>
    </section>
  )
}
