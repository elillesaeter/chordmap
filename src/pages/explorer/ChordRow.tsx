/** The seven chords of the key as cards; the selected one is outlined, likely next ones are tagged */
import { useT } from '../../i18n'
import { movesOf } from '../../theory/keys'
import { MODES } from '../../theory/modes'
import { useApp } from './app'

export function ChordRow() {
  const t = useT(), { s, key, c: sel, pickChord } = useApp()
  const next = new Set(movesOf(key, sel.id))
  // The diatonic chords, plus the selected chord if it is a borrowed one (picked on the map or as a next move)
  const ids = [...MODES[s.mode].deg, ...(sel.ring === 'inner' ? [sel.id] : [])]
  return (
    <section className="chordrow">
      <div className="rowhead">
        <h2 className="h">{t.explorer.chordsIn(t.key.title(key.name, s.mode))}</h2>
        <p className="hint">{t.explorer.chordsHint} <span className="mono">{t.explorer.next}</span> {t.explorer.chordsHint2}</p>
      </div>
      <div className="chs" role="group" aria-label={t.explorer.chordsIn(t.key.title(key.name, s.mode))}>
        {ids.map(id => {
          const c = key.chords[id], on = id === sel.id, isNext = !on && next.has(id)
          return (
            <button key={id} className={`ch ${c.q}${on ? ' on' : ''}${isNext ? ' nx' : ''}`} aria-pressed={on} onClick={() => pickChord(id)}>
              <span className="rn">{id}</span>
              <span className="nm">{c.name}</span>
              {isNext && <span className="next">{t.explorer.next}</span>}
              <span className="bar" />
            </button>
          )
        })}
      </div>
    </section>
  )
}
