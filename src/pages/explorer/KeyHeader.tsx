/** The key bar above every Explorer tool, with the key picker and the phone settings */
import { Fragment, useState } from 'react'
import { Link } from 'react-router'
import { LangSelect } from '../../components/LangSelect'
import { Sheet } from '../../components/Sheet'
import { useT } from '../../i18n'
import { keyLabel, keySig, parallelKey, relativeKey, sigKeyName } from '../../theory/keys'
import { MODES, MODE_INDEX, type ModeId } from '../../theory/modes'
import { MAJOR_SCALE, namePc } from '../../theory/notes'
import { TUNINGS, type TuningId } from '../../theory/tunings'
import { useApp } from './app'
import { ToolNav } from './ToolNav'

const chevron = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>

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

/** Root, major/minor/modes, the key signature stepper and what the key sounds like */
function KeyPicker({ onDone }: { onDone: () => void }) {
  const t = useT(), { s, up, key, setMode } = useApp()
  const M = MODES[s.mode], k = MODE_INDEX[s.mode], isMode = s.mode !== 'maj' && s.mode !== 'min'
  const rel = relativeKey(key), n = keySig(key.scaleNames), relT = t.key.title(rel.name, rel.mode), keyTitle = t.key.title(key.name, s.mode)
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
    <div className="keypick">
      <div className="kprow">
        <div className="seg" id="mode">
          {(['maj', 'min'] as const).map(m => <button key={m} aria-pressed={m === s.mode} onClick={() => { if (m !== s.mode) setMode(m) }}>{m === 'maj' ? t.key.major : t.key.minor}</button>)}
        </div>
        <select id="modesel" className={'select' + (isMode ? ' on' : '')} aria-label={t.key.otherModes} value={isMode ? s.mode : ''}
          onChange={e => setMode((e.target.value || 'maj') as ModeId)}>
          <option value="">{t.key.modesPlaceholder}</option>
          {(['lyd', 'mix', 'dor', 'phr', 'loc'] as const).map(m => <option key={m} value={m}>{t.key.modeOptions[m]}</option>)}
        </select>
      </div>
      <span className="lbl">{t.explorer.root}</span>
      <div className="kgrid" id="roots">
        {[...Array(12)].map((_, i) => <button key={i} className="kb" aria-pressed={i === s.root}
          onClick={() => up({ alias: null, root: i, voicing: null })}>{t.key.rootChip(keyLabel(s.mode, i), s.mode)}</button>)}
      </div>
      <div className="sigrow">
        <button className="sigbtn" id="sigdn" aria-label={t.key.oneMoreFlat} title={t.key.oneMoreFlat} disabled={n <= -7} onClick={() => stepSig(-1)}>♭</button>
        <Staff n={n} />
        <button className="sigbtn" id="sigup" aria-label={t.key.oneMoreSharp} title={t.key.oneMoreSharp} disabled={n >= 7} onClick={() => stepSig(1)}>♯</button>
      </div>
      <p className="sig">{t.key.signature(n, accs, relT)}</p>
      <p className="sig formula">{t.modeNames[k]}: {formula}. {t.modes[s.mode].feel}{charTxt}</p>
      <p className="sig">{isMode ? t.key.sameNotesText(keyTitle, relT, k) : t.key.relativeText(s.mode === 'maj', rel.name)}</p>
      <button className="primary" onClick={onDone}>{t.explorer.done}</button>
    </div>
  )
}

/** Phone settings: language, tuning, home */
function Settings() {
  const t = useT(), { s, setTuning } = useApp()
  return (
    <div className="settings">
      <label><span className="lbl">{t.language}</span><LangSelect /></label>
      <label><span className="lbl">{t.neck.tuning}</span>
        <select className="select" value={s.tuning} onChange={e => setTuning(e.target.value)}>
          {(Object.keys(TUNINGS) as TuningId[]).map(id => <option key={id} value={id}>{t.neck.tunings[id]}</option>)}
        </select>
      </label>
      <Link to="/" className="secondary">{t.explorer.home}</Link>
      <p className="ver">{__APP_VERSION__}</p>
    </div>
  )
}

export function KeyHeader() {
  const t = useT(), { s, key, setMode, switchKey } = useApp()
  const [open, setOpen] = useState<null | 'key' | 'settings'>(null)
  const close = () => setOpen(null)
  const rel = relativeKey(key), par = parallelKey(key), n = keySig(key.scaleNames)
  const names = MODES[s.mode].scale.map(i => key.scaleNames[(key.root + i) % 12]).join(' ')
  return (
    <header className="keyhead">
      <div className="keywrap">
        <button className="keybtn" aria-expanded={open === 'key'} aria-label={t.explorer.changeKey} onClick={() => setOpen(open === 'key' ? null : 'key')}>
          <span className="kbtext"><span className="lbl">{t.explorer.key}</span><span className="disp">{t.key.title(key.name, s.mode)}</span></span>
          {chevron}
        </button>
        {open === 'key' && <Sheet title={t.explorer.chooseKey} onClose={close} variant="pop"><KeyPicker onDone={close} /></Sheet>}
      </div>
      <div className="kfact"><span className="lbl">{t.explorer.signature}</span><span>{t.explorer.sigShort(n)}</span></div>
      <div className="kfact"><span className="lbl">{t.explorer.scale}</span><span className="mono">{names}</span></div>
      <div className="grow" />
      <div className="kchips">
        <button className="chip" id="swrel" onClick={() => switchKey(rel.pc, rel.mode)}>{t.explorer.relative(t.key.title(rel.name, rel.mode))}</button>
        <button className="chip" id="swvar" title={t.key.parallelTitle} onClick={() => setMode(par.mode, { name: par.name, mode: par.mode })}>{t.explorer.parallel(t.key.title(par.name, par.mode))}</button>
      </div>
      <ToolNav />
      <button className="iconbtn settingsbtn" aria-label={t.explorer.settings} onClick={() => setOpen('settings')}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /><circle cx="9" cy="6" r="2" fill="var(--bg)" /><circle cx="15" cy="12" r="2" fill="var(--bg)" /><circle cx="8" cy="18" r="2" fill="var(--bg)" /></svg>
      </button>
      {open === 'settings' && <Sheet title={t.explorer.settings} onClose={close}><Settings /></Sheet>}
    </header>
  )
}
