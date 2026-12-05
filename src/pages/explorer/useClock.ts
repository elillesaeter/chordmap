/**
 * One beat clock drives both the progression loop and the metronome click. It schedules
 * against absolute time so the tempo doesn't drift with setTimeout lateness. It lives in
 * the Explorer layout, so playback keeps going when you switch tools.
 */
import { useEffect, useRef, type MutableRefObject } from 'react'
import { audio, click, strum } from '../../audio/guitar'
import type { Key } from '../../theory/keys'
import type { App, State, Update } from './app'

export function useClock(s: State, up: Update, key: Key, step: MutableRefObject<number>): App['clock'] {
  const live = useRef({ s, key })
  live.current = { s, key }
  const timer = useRef<number>(undefined), next = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const stop = (clickOn = live.current.s.click) => {
    if (!clickOn) clearTimeout(timer.current)
    up({ playing: false, cur: -1 })
  }
  const tick = () => {
    const { s: st, key: k } = live.current
    let playing = st.playing
    if (playing && !st.prog.length) { stop(); playing = false }
    if (!playing && !st.click) return
    const n = st.beats, beat = step.current % n
    if (st.click) click(beat === 0)
    if (playing) {
      const idx = Math.floor(step.current / n) % st.prog.length, c = k.chords[st.prog[idx]]
      if (beat === 0) { up({ cur: idx, sel: c.id, voicing: null, beat }); strum(c, 1) }
      else { up({ beat }); if (beat === Math.ceil(n / 2)) strum(c, 0.5) }
    } else up({ beat })
    step.current++
    next.current += 60000 / st.bpm
    timer.current = window.setTimeout(tick, Math.max(0, next.current - performance.now()))
  }
  const start = () => { audio(); clearTimeout(timer.current); step.current = 0; next.current = performance.now(); tick() }

  return {
    stop: () => stop(),
    play: () => {
      if (s.playing) { stop(); return }
      if (!s.prog.length) return
      live.current.s = { ...s, playing: true }
      up({ playing: true })
      start()
    },
    toggleClick: () => {
      const on = !s.click
      live.current.s = { ...s, click: on }
      up({ click: on })
      if (on && !s.playing) start()
      else if (!on && !s.playing) clearTimeout(timer.current)
    },
    setBpm: bpm => up({ bpm: Math.min(220, Math.max(40, bpm)) }),
    // Jump to a progression slot: playback continues from its first beat
    jump: i => { step.current = i * s.beats; up({ cur: s.playing ? i : -1, sel: s.prog[i], voicing: null, beat: 0 }) },
  }
}
