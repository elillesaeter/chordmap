import { Fragment } from 'react'
import { useT } from '../../i18n'
import { keyLabel, keySig, parallelKey, relativeKey, sigKeyName } from '../../theory/keys'
import { MODES, MODE_INDEX, type ModeId } from '../../theory/modes'
import { MAJOR_SCALE, degreeLabel, namePc } from '../../theory/notes'
import { useApp } from './app'

/** Treble staff with n sharps (n > 0) or flats (n < 0) after the clef */
function Staff({ n }: { n: number }) {
  const t = useT()
  const ls = 8, top = 20, bot = top + 4 * ls, W = 148, H = 70
  const pos: Record<string, number> = { F4: 1, G4: 2, A4: 3, B4: 4, C5: 5, D5: 6, E5: 7, F5: 8, G5: 9 }
  const list = n > 0 ? ['F5', 'C5', 'G5', 'D5', 'A4', 'E5', 'B4'].slice(0, n) : ['B4', 'E5', 'A4', 'D5', 'G4', 'C5', 'F4'].slice(0, -n)
  return (
    <svg className="staff" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={t.key.staffLabel(n)}>
      {[0, 1, 2, 3, 4].map(i => <line key={i} x1={1} x2={W - 1} y1={top + i * ls} y2={top + i * ls} />)}
      <text className="clef" x={3} y={bot - ls + 8}>{'\u{1D11E}'}</text>
      {list.map((p, i) => <text key={p} className="acc" x={38 + i * 14} y={bot - pos[p] * ls / 2 + (n > 0 ? 2 : 5)}>{n > 0 ? '♯' : '♭'}</text>)}
    </svg>
  )
}

export function KeyPanel() {
  const t = useT(), { s, up, key, c: sel, setMode, switchKey, pickChord } = useApp()
  const M = MODES[s.mode], k = MODE_INDEX[s.mode], isMode = s.mode !== 'maj' && s.mode !== 'min'
  const rel = relativeKey(key), par = parallelKey(key), n = keySig(key.scaleNames)
  const relIdx = s.mode === 'maj' ? 5 : s.mode === 'min' ? 2 : (7 - k) % 7, relT = t.key.title(rel.name, rel.mode)
  const keyTitle = t.key.title(key.name, s.mode)
  const ord = n > 0 ? ['F', 'C', 'G', 'D', 'A', 'E', 'B'] : ['B', 'E', 'A', 'D', 'G', 'C', 'F']
  const accs = ord.slice(0, Math.abs(n)).map(l => l + (n > 0 ? '♯' : '♭')).join(' ')
  const formula = M.scale.map((iv, i) => {
    const d = iv - MAJOR_SCALE[i], txt = (d < 0 ? '♭'.repeat(-d) : '♯'.repeat(d)) + (i + 1)
    return <Fragment key={i}>{i ? ' ' : ''}{i === M.char ? <b>{txt}</b> : txt}</Fragment>
  })
  const charD = M.char != null ? M.scale[M.char] - MAJOR_SCALE[M.char] : 0
  const charTxt = M.char != null ? t.key.signatureNote(charD < 0 ? '♭' : charD > 0 ? '♯' : 'natural ', M.char + 1) : ''
  const stepSig = (d: number) => {
    const nn = n + d
    if (nn < -7 || nn > 7) return
    const name = sigKeyName(s.mode, nn)
    up({ alias: { name, mode: s.mode }, root: namePc(name), voicing: null })
  }
  return (
    <section className="panel" id="keypanel">
      <p className="label">{t.key.label}</p>
      <div className="keys">
        <div className="roots" id="roots">
          {[...Array(12)].map((_, i) => <button key={i} className="chip" aria-pressed={i === s.root}
            onClick={() => up({ alias: null, root: i, voicing: null })}>{t.key.rootChip(keyLabel(s.mode, i), s.mode)}</button>)}
        </div>
        <div className="modepick">
          <div className="seg big" id="mode">
            {(['maj', 'min'] as const).map(m => <button key={m} aria-pressed={m === s.mode}
              onClick={() => { if (m !== s.mode) setMode(m) }}>{m === 'maj' ? t.key.major : t.key.minor}</button>)}
          </div>
          <select id="modesel" aria-label={t.key.otherModes} className={isMode ? 'on' : ''} value={isMode ? s.mode : ''}
            onChange={e => setMode((e.target.value || 'maj') as ModeId)}>
            <option value="">{t.key.modesPlaceholder}</option>
            {(['lyd', 'mix', 'dor', 'phr', 'loc'] as const).map(m => <option key={m} value={m}>{t.key.modeOptions[m]}</option>)}
          </select>
        </div>
      </div>
      <div id="keyinfo">
        <div className="khead">
          <div>
            <h2>{keyTitle}</h2>
            <div className="sigrow">
              <button className="sigbtn" id="sigdn" aria-label={t.key.oneMoreFlat} title={t.key.oneMoreFlat} disabled={n <= -7} onClick={() => stepSig(-1)}>♭</button>
              <Staff n={n} />
              <button className="sigbtn" id="sigup" aria-label={t.key.oneMoreSharp} title={t.key.oneMoreSharp} disabled={n >= 7} onClick={() => stepSig(1)}>♯</button>
            </div>
            <p className="sig">{t.key.signature(n, accs, relT)}</p>
            <p className="sig formula">{t.modeNames[k]}: {formula}. {t.modes[s.mode].feel}{charTxt}</p>
          </div>
          <div className="relbox">
            <span>{isMode ? t.key.sameNotesAs : t.key.relativeKey}</span>
            <b>{relT}</b>
            <span>{isMode ? t.key.sameNotesText(keyTitle, relT, k) : t.key.relativeText(s.mode === 'maj', rel.name)}</span>
            <div className="row">
              <button className="btn small" id="swrel" onClick={() => switchKey(rel.pc, rel.mode)}>{t.key.switchTo(relT)}</button>
              <button className="btn small" id="swvar" title={t.key.parallelTitle}
                onClick={() => setMode(par.mode, { name: par.name, mode: par.mode })}>{t.key.title(par.name, par.mode)}</button>
            </div>
          </div>
        </div>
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
      </div>
    </section>
  )
}
