import { describe, expect, it } from 'vitest'
import { buildKey } from '../theory/keys'
import { MODES, MODE_IDS } from '../theory/modes'
import { en } from './en'
import { nb } from './nb'

/** Every key path of an object, so a translation can't silently miss an entry */
const paths = (o: object, pre = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? paths(v, pre + k + '.') : [pre + k]))

describe('translations', () => {
  it('Norwegian has exactly the same entries as English', () => {
    expect(paths(nb).sort()).toEqual(paths(en).sort())
  })
  for (const [lang, t] of Object.entries({ en, nb })) it(`${lang}: every progression and chord has text`, () => {
    for (const m of MODE_IDS) {
      for (const p of MODES[m].progs) expect(t.progressions[p.id], p.id).toBeTruthy()
      for (const c of Object.values(buildKey(0, m).chords)) {
        if (c.target) continue
        const d = t.modes[m].desc[c.id] ?? t.genericChordDesc(c.q, MODES[m].sig?.[0] ?? '', m)
        expect(d).toBeTruthy()
        expect(d).not.toContain('undefined')
      }
    }
  })
})
