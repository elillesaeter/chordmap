/**
 * Clean electric guitar.
 * Plucked-string synthesis (Karplus-Strong) with a bright pick attack and a
 * pickup-position comb, run through a small amp chain: low cut, gentle tube-ish
 * saturation, mid push, speaker roll-off and a touch of room reverb.
 */
import { CHORD_INTERVALS } from '../theory/chords'
import type { Chord } from '../theory/keys'
import type { Frets, Tuning } from '../theory/tunings'

let ctx: AudioContext | null = null, amp: GainNode
let live: { s: AudioBufferSourceNode; g: GainNode }[] = []
const bufs: Record<number, AudioBuffer> = {}

function roomIR(c: AudioContext, sec: number, decay: number) {
  const sr = c.sampleRate, len = Math.floor(sr * sec), b = c.createBuffer(2, len, sr)
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay) }
  return b
}

/** The shared AudioContext, created on first use (browsers require a user gesture) */
export function audio(): AudioContext {
  if (!ctx) {
    const c = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    ctx = c
    amp = c.createGain()
    const lowCut = c.createBiquadFilter(); lowCut.type = 'highpass'; lowCut.frequency.value = 85
    const drive = c.createWaveShaper(), n = 2048, curve = new Float32Array(n), k = 1.8
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; curve[i] = Math.tanh(k * x) / Math.tanh(k) }
    drive.curve = curve; drive.oversample = '4x'
    const mids = c.createBiquadFilter(); mids.type = 'peaking'; mids.frequency.value = 1600; mids.Q.value = 0.8; mids.gain.value = 4
    const speaker = c.createBiquadFilter(); speaker.type = 'lowpass'; speaker.frequency.value = 5000; speaker.Q.value = 0.7
    const out = c.createGain(); out.gain.value = 0.85
    const room = c.createConvolver(); room.buffer = roomIR(c, 1.5, 3); const wet = c.createGain(); wet.gain.value = 0.14
    amp.connect(lowCut).connect(drive).connect(mids).connect(speaker).connect(out).connect(c.destination)
    speaker.connect(room).connect(wet).connect(c.destination)
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

/** One plucked note as a buffer, cached per MIDI number */
function buf(c: AudioContext, m: number) {
  if (bufs[m]) return bufs[m]
  const sr = c.sampleRate, f = 440 * 2 ** ((m - 69) / 12), N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 3.2)
  const b = c.createBuffer(1, len, sr), d = b.getChannelData(0)
  const ex = new Float32Array(N); let prev = 0
  for (let i = 0; i < N; i++) { prev = 0.8 * (Math.random() * 2 - 1) + 0.2 * prev; ex[i] = prev }
  const pick = Math.max(1, Math.round(N * 0.2))
  for (let i = 0; i < N; i++) d[i] = ex[i] - 0.85 * ex[(i + N - pick) % N]
  for (let i = N; i < len; i++) d[i] = 0.4985 * (d[i - N] + d[i - N + 1]) + 0.0015 * d[i - N]
  let peak = 0
  for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(d[i]))
  if (peak) for (let i = 0; i < len; i++) d[i] /= peak
  const fade = Math.floor(sr * 0.05)
  for (let i = 0; i < fade; i++) d[len - 1 - i] *= i / fade
  return (bufs[m] = b)
}

/** Play MIDI notes as a quick strum, damping whatever is still ringing. A larger spread (seconds) plays them one after another */
export function playMidis(notes: number[], g = 1, spread = 0.028) {
  try {
    const c = audio(), t = c.currentTime + 0.01
    live.forEach(v => { try { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, 0.025); v.s.stop(t + 0.25) } catch { /* already stopped */ } })
    live = []
    notes.forEach((m, i) => {
      const s = c.createBufferSource(); s.buffer = buf(c, m)
      const gn = c.createGain(); gn.gain.value = 0.17 * g
      s.connect(gn).connect(amp); s.start(t + i * spread)
      const v = { s, g: gn }; live.push(v)
      s.onended = () => { live = live.filter(x => x !== v) }
    })
  } catch { /* no audio available */ }
}

/** Strum a chord in a fixed open-position-like voicing from the low E */
export function strum(c: Chord, g = 1) {
  const r = 40 + ((c.root - 4 + 12) % 12), I = CHORD_INTERVALS[c.q]
  playMidis([r, r + I[2], c.q === 'dom7' ? r + 10 : r + 12, r + 12 + I[1], r + 12 + I[2]], g)
}

export function strumFrets(t: Tuning, fr: Frets) {
  playMidis(fr.flatMap((f, s) => (f == null ? [] : [t.midi[s] + f])))
}

/** Metronome click: higher and louder on the downbeat */
export function click(accent: boolean) {
  const c = audio(), t = c.currentTime + 0.005, o = c.createOscillator(), g = c.createGain()
  o.frequency.value = accent ? 1600 : 1000
  g.gain.setValueAtTime(accent ? 0.5 : 0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05)
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.06)
}
