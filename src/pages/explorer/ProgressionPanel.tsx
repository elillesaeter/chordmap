import { useEffect, useRef } from 'react'
import { audio, click, strum } from '../../audio/guitar'
import { useT } from '../../i18n'
import { MODES } from '../../theory/modes'
import { useApp } from './app'

const METERS: [number, string][] = [[2, '2/4'], [3, '3/4'], [4, '4/4'], [5, '5/4'], [6, '6/8'], [7, '7/8']]

export function ProgressionPanel() {
  const t = useT(), app = useApp(), { s, up, key, step, pickChord } = app

  // One beat clock drives both the loop and the metronome click. It schedules against
  // absolute time so the tempo doesn't drift with setTimeout lateness.
  const live = useRef({ s, key })
  live.current = { s, key }
  const timer = useRef<number>(undefined), next = useRef(0), metro = useRef<HTMLButtonElement>(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  const stop = (click = live.current.s.click) => {
    if (!click) clearTimeout(timer.current)
    up({ playing: false, cur: -1 })
  }
  const tick = () => {
    const { s: st, key: k } = live.current
    let playing = st.playing
    if (playing && !st.prog.length) { stop(); playing = false }
    if (!playing && !st.click) return
    const n = st.beats, beat = step.current % n
    if (st.click) {
      click(beat === 0)
      const b = metro.current
      if (b) { b.classList.add('beat'); setTimeout(() => b.classList.remove('beat'), 90) }
    }
    if (playing) {
      const idx = Math.floor(step.current / n) % st.prog.length, c = k.chords[st.prog[idx]]
      if (beat === 0) { up({ cur: idx, sel: c.id, voicing: null }); strum(c, 1) }
      else if (beat === Math.ceil(n / 2)) strum(c, 0.5)
    }
    step.current++
    next.current += 60000 / st.bpm
    timer.current = window.setTimeout(tick, Math.max(0, next.current - performance.now()))
  }
  const startClock = () => { audio(); clearTimeout(timer.current); step.current = 0; next.current = performance.now(); tick() }
  const setBpm = (v: number) => up({ bpm: Math.min(220, Math.max(40, v)) })

  const play = () => {
    if (s.playing) { stop(); return }
    if (!s.prog.length) return
    live.current.s = { ...s, playing: true }
    up({ playing: true })
    startClock()
  }
  const toggleClick = () => {
    const on = !s.click
    live.current.s = { ...s, click: on }
    up({ click: on })
    if (on && !s.playing) startClock()
    else if (!on && !s.playing) clearTimeout(timer.current)
  }
  const remove = (i: number) => {
    const prog = s.prog.filter((_, j) => j !== i)
    up({ prog })
    if (!prog.length) stop()
  }

  return (
    <section className="panel" id="progpanel">
      <p className="label">{t.progression.label}</p>
      <div className="prog" id="prog">
        {s.prog.length ? s.prog.map((id, i) => {
          const c = key.chords[id]
          return <button key={i} className={`pc c-${c.q}${s.playing && i === s.cur ? ' now' : ''}`} onClick={() => pickChord(id)}>
            <b>{c.name}</b><small>{id}</small>
            <span className="x" aria-label={t.progression.remove} onClick={e => { e.stopPropagation(); remove(i) }}>×</span>
          </button>
        }) : <span className="empty">{t.progression.empty}</span>}
      </div>
      <div className="metro">
        <div className="top">
          <span className="bpmnum"><b id="bpmv">{s.bpm}</b>{t.progression.bpm}</span>
          <select id="meter" aria-label={t.progression.timeSignature} value={s.beats} onChange={e => { up({ beats: +e.target.value }); step.current = 0 }}>
            {METERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <button className="mplay" id="metro" ref={metro} aria-pressed={s.click} aria-label={t.progression.metronome} title={t.progression.metronome} onClick={toggleClick}>{s.click ? '■' : '▶'}</button>
        </div>
        <div className="row">
          <button className="step" aria-label={t.progression.slower} onClick={() => setBpm(s.bpm - 1)}>−</button>
          <input type="range" id="bpm" min={40} max={220} value={s.bpm} aria-label={t.progression.tempo} onChange={e => setBpm(+e.target.value)} />
          <button className="step" aria-label={t.progression.faster} onClick={() => setBpm(s.bpm + 1)}>+</button>
        </div>
      </div>
      <div className="transport">
        <button className="btn primary" id="play" onClick={play}>{s.playing ? t.progression.stop : t.progression.play}</button>
        <button className="btn" id="clear" onClick={() => { stop(); up({ prog: [] }) }}>{t.progression.clear}</button>
      </div>
      <div className="presets" id="presets">
        {MODES[s.mode].progs.map(p => <button key={p.id} className="pre" onClick={() => { up({ prog: [...p.chords] }); step.current = 0 }}>
          {t.progressions[p.id]}<span>{p.chords.map(id => key.chords[id].name).join(' – ')}</span>
        </button>)}
      </div>
    </section>
  )
}
