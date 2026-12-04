import { describe, expect, it } from 'vitest'
import { CHORD_INTERVALS, triadQuality } from './chords'
import { buildKey, keySig, parallelKey, relativeKey, scaleFor, sigKeyName } from './keys'
import { MODES, MODE_IDS } from './modes'
import { placeBoxes, positions } from './neck'
import { degreeLabel, namePc, spell } from './notes'
import { FRETS, TUNINGS, getTuning, type Frets, type Tuning } from './tunings'
import { cagedShapes, triadRun, voicings } from './voicings'

const ROOTS = [...Array(12).keys()]
const TUNING_LIST = Object.keys(TUNINGS).map(getTuning)
const pcsOf = (t: Tuning, frets: Frets) => frets.flatMap((f, s) => (f == null ? [] : [(t.midi[s] + f) % 12]))

describe('spelling', () => {
  it('names notes by letter', () => {
    expect(spell('F', 3, 10)).toBe('Bb')
    expect(spell('F#', 6, 5)).toBe('E#')
    expect(degreeLabel(3, 'Eb', 0, 'C')).toBe('b3')
    expect(degreeLabel(6, 'F#', 0, 'C')).toBe('#4')
  })
  it('spells keys the way musicians do', () => {
    expect(Object.values(buildKey(5, 'maj').scaleNames)).toContain('Bb')
    expect(buildKey(0, 'dor').name).toBe('C')
    expect(relativeKey(buildKey(0, 'dor'))).toMatchObject({ mode: 'maj', name: 'Bb' })
    expect(keySig(buildKey(6, 'maj', { name: 'F#', mode: 'maj' }).scaleNames)).toBe(6)
    expect(keySig(buildKey(6, 'maj', { name: 'Gb', mode: 'maj' }).scaleNames)).toBe(-6)
    expect(relativeKey(buildKey(0, 'maj'))).toMatchObject({ mode: 'min', name: 'A' })
    expect(parallelKey(buildKey(9, 'min'))).toMatchObject({ mode: 'maj', name: 'A' })
  })
  it('every mode in every key has 7 distinct letters and a signature within ±7', () => {
    for (const m of MODE_IDS) for (const r of ROOTS) {
      const k = buildKey(r, m), names = Object.values(k.scaleNames)
      expect(new Set(names.map(n => n[0])).size).toBe(7)
      expect(Math.abs(keySig(k.scaleNames))).toBeLessThanOrEqual(7)
    }
    for (const m of MODE_IDS) for (let n = -7; n <= 7; n++) {
      const name = sigKeyName(m, n)
      expect(keySig(buildKey(namePc(name), m, { name, mode: m }).scaleNames)).toBe(n)
    }
  })
})


describe('modes', () => {
  it('every progression and move refers to a chord on the map', () => {
    for (const m of MODE_IDS) {
      const k = buildKey(0, m), M = MODES[m]
      for (const p of M.progs) for (const id of p.chords) expect(k.chords, `${m} ${p.id}`).toHaveProperty([id])
      for (const [from, tos] of Object.entries(M.moves)) {
        expect(k.chords).toHaveProperty([from])
        for (const id of tos) expect(k.chords, `${m} ${from} → ${id}`).toHaveProperty([id])
      }
    }
  })
  it('C major has the chords everyone knows', () => {
    const k = buildKey(0, 'maj')
    expect(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'].map(id => k.chords[id].name)).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am', 'B°'])
    expect(k.chords['V7/vi'].name).toBe('E7')
    expect(MODES.lyd.deg).toEqual(['I', 'II', 'iii', '#iv°', 'V', 'vi', 'vii'])
  })
  it('a borrowed dominant swaps the clashing scale note: E7 in C major plays G#, not G', () => {
    const k = buildKey(0, 'maj'), s = scaleFor(k, k.chords['V7/vi'], 'full')
    expect(s.foreign).toEqual([8])
    expect(s.removed).toEqual([7])
  })
})

describe('voicings and shapes contain only chord tones, for every tuning, mode and key', () => {
  for (const t of TUNING_LIST) it(t.id, { timeout: 30000 }, () => {
    for (const m of MODE_IDS) for (const r of ROOTS) {
      const k = buildKey(r, m)
      for (const c of Object.values(k.chords)) {
        const tones = (q: keyof typeof CHORD_INTERVALS) => CHORD_INTERVALS[q].map(i => (c.root + i) % 12)
        const allowed = { base: tones(c.q), sev: tones(c.q7), pow: tones('pow'), tri: tones(triadQuality(c.q)) }
        for (const cat of ['base', 'sev', 'pow', 'tri'] as const) for (const v of voicings(t, c, cat)) {
          expect(v.frets).toHaveLength(t.midi.length)
          for (const pc of pcsOf(t, v.frets)) expect(allowed[cat], `${c.name} ${cat} ${v.frets}`).toContain(pc)
        }
        for (const sh of cagedShapes(t, c) ?? []) for (const pc of pcsOf(t, sh.frets)) expect(tones(c.q)).toContain(pc)
        for (const set of t.triadSets) for (const p of triadRun(t, c, set, FRETS, 4))
          for (const [j, f] of p.fr.entries()) expect(allowed.tri).toContain((t.midi[set[j]] + f) % 12)
      }
    }
  })
})

describe('scale positions', () => {
  // A few pentatonic boxes reach fret 18 in every octave (same as the original app): they are drawn up to the last fret.
  it('every combination of chosen positions is placed on the neck', { timeout: 60000 }, () => {
    for (const t of TUNING_LIST) for (const m of MODE_IDS) for (const r of ROOTS) for (const view of ['pent', 'full', 'harm'] as const) {
      if (view === 'harm' && m !== 'min') continue
      const all = positions(t, buildKey(r, m), view), n = all.length
      expect(all.every(Boolean)).toBe(true)
      for (let mask = 1; mask < 1 << n; mask++) {
        const ks = [...Array(n).keys()].map(i => i + 1).filter(k => mask & (1 << (k - 1)))
        const placed = placeBoxes(ks, all)
        expect(placed.map(b => b.k).sort()).toEqual(ks)
        for (const b of placed) for (const [lo, hi] of b.win) { expect(lo).toBeGreaterThanOrEqual(0); expect(hi).toBeLessThanOrEqual(FRETS + 1) }
      }
    }
  })
})
