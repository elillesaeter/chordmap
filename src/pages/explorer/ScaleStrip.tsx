/** The seven degrees of the key: degree, note, chord, 7th chord and the step to the next note */
import { useT } from '../../i18n'
import { relativeKey } from '../../theory/keys'
import { MODES, MODE_INDEX } from '../../theory/modes'
import { degreeLabel } from '../../theory/notes'
import { useApp } from './app'

export function ScaleStrip() {
  const t = useT(), { s, key, c: sel, pickChord } = useApp()
  const M = MODES[s.mode], k = MODE_INDEX[s.mode], rel = relativeKey(key)
  const relIdx = s.mode === 'maj' ? 5 : s.mode === 'min' ? 2 : (7 - k) % 7, relT = t.key.title(rel.name, rel.mode)
  return (
    <section className="card">
      <h2 className="h">{t.explorer.degrees}</h2>
      <div className="stripwrap"><div className="strip">
        {M.deg.map((id, i) => {
          const iv = M.scale[i], pc = (key.root + iv) % 12, c = key.chords[id], nxt = (i < 6 ? M.scale[i + 1] : 12) - iv, name = key.scaleNames[pc]
          return (
            <div key={id} className={`deg${i === 0 ? ' home' : ''}${i === relIdx ? ' rel' : ''}${i === M.char ? ' char' : ''}`}
              title={i === M.char ? t.key.signatureNoteTitle : undefined}>
              <span className="dn">{degreeLabel(pc, name, key.root, key.name)}</span><b>{name}</b>
              <button className={`dc c-${c.q}${sel.id === id ? ' on' : ''}`} onClick={() => pickChord(id)}><span>{c.name}</span><small>{id}</small></button>
              <span className="d7">{c.name7}</span>
              {i === relIdx && <span className="cap">{relT} <br />{t.key.startsHere}</span>}
              <i className="step">{nxt === 2 ? t.key.whole : t.key.half}</i>
            </div>
          )
        })}
      </div></div>
      <p className="stripnote">{t.key.stripNote}</p>
    </section>
  )
}
