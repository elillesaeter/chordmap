// Parity check: drive the legacy single-file app and the new build through the same
// clicks and compare what they render. Temporary, removed together with legacy/.
// Usage: npm run build && npx vite preview --port 4173 & node scripts/parity.mjs [quick]
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'

const QUICK = process.argv.includes('quick')
const OLD = 'file://' + fileURLToPath(new URL('../legacy/index.html', import.meta.url))
const NEW = 'http://localhost:4173/'

/* Runs in the page: a normalized picture of everything the user can see */
function snapshot(parts) {
  const norm = s => (s || '').replace(/\s+/g, ' ').trim()
  const num = v => (v == null ? '' : v !== '' && !isNaN(+v) ? (+v).toFixed(1) : v)
  const ATTRS = ['x', 'y', 'x1', 'x2', 'y1', 'y2', 'cx', 'cy', 'r', 'width', 'height', 'd', 'rx', 'font-size', 'stroke-width', 'marker-end', 'viewBox']
  const svg = el => !el ? [] : [...el.querySelectorAll('*')].map(e => [e.tagName, (e.getAttribute('class') || '').split(/\s+/).filter(Boolean).sort().join('.'),
    ...ATTRS.map(a => num(e.getAttribute(a))), e.children.length ? '' : norm(e.textContent)].join('|')).sort()
  const segs = el => !el ? '' : [...el.querySelectorAll('button,option:checked')].map(b => norm(b.textContent) + (b.getAttribute('aria-pressed') === 'true' ? '*' : '') + (b.disabled ? '(d)' : '')).join(',')
  const $ = id => document.getElementById(id)
  const out = {}
  if (parts.includes('key')) Object.assign(out, { key: norm($('keyinfo').innerText), roots: segs($('roots')), mode: segs($('mode')), modesel: $('modesel').value,
    staff: svg($('keyinfo').querySelector('svg')) })
  if (parts.includes('map')) out.graph = svg($('graph'))
  if (parts.includes('card')) out.card = norm($('card').innerText)
  if (parts.includes('voicings')) Object.assign(out, { vtitle: $('vtitle').textContent, vcat: segs($('vcat')), vnote: $('vnote').textContent,
    vgrid: [...$('vgrid').children].map(v => [v.className, norm(v.innerText), ...svg(v)].join('\n')) })
  if (parts.includes('neck')) Object.assign(out, { ntitle: $('ntitle').textContent, ctrls: segs(document.querySelector('#neckpanel .phead')),
    lab: $('lab').hidden, nctrl: norm($('nctrl').innerText) + ' :: ' + segs($('nctrl')), neck: svg($('fret')), fnote: $('fnote').textContent })
  if (parts.includes('prog')) Object.assign(out, { prog: norm($('prog').innerText) + [...$('prog').children].map(e => e.className).join(','), presets: norm($('presets').innerText) })
  return out
}

const browser = await chromium.launch()
const open = async url => {
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } })
  page.on('pageerror', e => console.log('PAGE ERROR', url, e.message))
  await page.goto(url)
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.waitForSelector('#graph svg')
  return page
}
const pages = [await open(OLD), await open(NEW)]

const both = fn => Promise.all(pages.map(fn))
const click = sel => both(p => p.evaluate(s => { const el = document.querySelector(s); if (!el) throw new Error('missing ' + s); el.dispatchEvent(new MouseEvent('click', { bubbles: true })) }, sel))
const select = (sel, v) => both(p => p.selectOption(sel, v))
const has = sel => pages[0].evaluate(s => !!document.querySelector(s), sel)
const btn = (seg, text) => `${seg} button:nth-child(${text})`
const buttonIndex = (seg, text) => pages[0].evaluate(([s, t]) => [...document.querySelectorAll(s + ' button')].findIndex(b => b.textContent.trim() === t) + 1, [seg, text])

let checks = 0, fails = 0
const seen = new Map()
async function compare(label, parts) {
  const [a, b] = await both(p => p.evaluate(snapshot, parts))
  checks++
  for (const k of Object.keys(a)) {
    const A = JSON.stringify(a[k]), B = JSON.stringify(b[k])
    if (A === B) continue
    fails++
    const n = (seen.get(k) || 0) + 1; seen.set(k, n)
    if (n <= 3) {
      console.log(`\nDIFF ${k} @ ${label}`)
      if (Array.isArray(a[k])) {
        const sa = new Set(a[k]), sb = new Set(b[k])
        console.log('  only old:', a[k].filter(x => !sb.has(x)).slice(0, 5))
        console.log('  only new:', b[k].filter(x => !sa.has(x)).slice(0, 5))
      } else { console.log('  old:', A.slice(0, 400)); console.log('  new:', B.slice(0, 400)) }
    }
  }
}

const MODES = ['maj', 'min', 'lyd', 'mix', 'dor', 'phr', 'loc']
const TUNINGS = ['e6', 'd6', 'b7', 'a7', 'f8', 'e8', 'c9']
const setMode = async m => (m === 'maj' || m === 'min') ? click(btn('#mode', m === 'maj' ? 1 : 2)) : select('#modesel', m)
const chordIds = () => pages[0].evaluate(() => [...document.querySelectorAll('#graph [data-id]')].map(e => e.dataset.id))
const chordSel = id => `#graph [data-id="${id}"]`
const segClick = async (seg, text) => { const i = await buttonIndex(seg, text); if (i > 0) await click(btn(seg, i)); return i > 0 }

// 1. Every key in every mode: key panel, map, card, voicings and the default neck (standard tuning)
for (const m of MODES) {
  await setMode(m)
  for (let r = 0; r < 12; r++) {
    if (QUICK && r % 4) continue
    await click(btn('#roots', r + 1))
    await compare(`${m} root ${r}`, ['key', 'prog'])
    for (const id of await chordIds()) {
      await click(chordSel(id))
      await compare(`${m} ${r} ${id}`, ['key', 'map', 'card', 'voicings', 'neck'])
      for (const lab of [2, 3]) { await click(btn('#lab', lab)); await compare(`${m} ${r} ${id} lab${lab}`, ['neck']) }
      await click(btn('#lab', 1))
      for (const cat of [2, 3, 4]) { await click(btn('#vcat', cat)); await compare(`${m} ${r} ${id} vcat${cat}`, ['voicings', 'neck']) }
      await click(btn('#vcat', 1))
    }
  }
}

// 2. Every tuning: voicings (picked one circled), and every neck tab and option, in a few keys
for (const tu of TUNINGS) {
  await select('#tuning', tu)
  for (const m of MODES) {
    await setMode(m)
    for (const r of QUICK ? [3] : [0, 3, 6, 10]) {
      await click(btn('#roots', r + 1))
      const ids = await chordIds()
      for (const id of QUICK ? ids.slice(0, 4) : ids) {
        const L = `${tu} ${m} ${r} ${id}`
        await click(chordSel(id))
        await click(btn('#ntab', 1))
        for (const cat of [1, 2, 3, 4]) {
          await click(btn('#vcat', cat))
          const n = await pages[0].evaluate(() => document.querySelectorAll('#vgrid .vd').length)
          for (let v = 1; v <= n; v++) { await click(`#vgrid .vd:nth-child(${v})`); await compare(`${L} vcat${cat} v${v}`, ['voicings', 'neck']); await click(`#vgrid .vd:nth-child(${v})`) }
        }
        await click(btn('#vcat', 1))
        // Scales
        for (const view of ['Pentatonic', 'Blues', 'Full scale', 'Harmonic', 'Chord tones']) {
          if (!(await segClick('#view', view))) continue
          const n = view === 'Full scale' || view === 'Harmonic' ? 7 : 5
          for (let k = 1; k <= n; k++) { await click(btn('#pos', k + 1)); await compare(`${L} ${view} pos${k}`, ['neck', 'card']); await click(btn('#pos', k + 1)) }
          for (const combo of [[1, 2], [5, 1], [2, 3, 4], [1, 3, 5]]) {
            for (const k of combo) await click(btn('#pos', k + 1))
            await compare(`${L} ${view} pos${combo}`, ['neck'])
            await click(btn('#pos', 1))
          }
          await compare(`${L} ${view} all`, ['neck', 'card'])
        }
        await segClick('#view', 'Pentatonic')
        // CAGED
        await click(btn('#ntab', 2))
        for (let sh = 1; sh <= 6; sh++) for (let ov = 1; ov <= 3; ov++) {
          await click(btn('#shape', sh)); await click(btn('#ov', ov)); await compare(`${L} caged ${sh}/${ov}`, ['neck'])
        }
        await click(btn('#shape', 1)); await click(btn('#ov', 2))
        // Triads
        await click(btn('#ntab', 3))
        const sets = await pages[0].evaluate(() => document.querySelectorAll('#tset button').length)
        for (let ts = 1; ts <= sets; ts++) { await click(btn('#tset', ts)); await compare(`${L} triads ${ts}`, ['neck']) }
        await click(btn('#tset', sets))
      }
    }
  }
  // Notes explorer
  await click(btn('#ntab', 4))
  for (let n = 1; n <= 13; n++) { await click(`#notechips button:nth-child(${n})`); await compare(`${tu} notes ${n}`, ['neck']) }
  await click(btn('#ntab', 1))
}
await select('#tuning', 'e6')

// 3. Key signature stepper, relative and parallel switches, from every mode
for (const m of MODES) {
  await setMode(m)
  await click(btn('#roots', 1))
  for (let i = 0; i < 7; i++) { await click('#sigup'); await compare(`${m} sig +${i + 1}`, ['key', 'map', 'card', 'prog']) }
  for (let i = 0; i < 14; i++) { await click('#sigdn'); await compare(`${m} sig ${6 - i}`, ['key', 'map', 'card', 'prog']) }
  for (const r of [0, 1, 6, 8]) {
    await setMode(m); await click(btn('#roots', r + 1)); await click(chordSel((await chordIds())[2]))
    await click('#swrel'); await compare(`${m} ${r} relative`, ['key', 'map', 'card', 'prog'])
    await click('#swvar'); await compare(`${m} ${r} parallel`, ['key', 'map', 'card', 'prog'])
  }
}

// 4. Progression editing
await setMode('maj')
for (let p = 1; p <= 6; p++) { await click(`#presets button:nth-child(${p})`); await compare(`preset ${p}`, ['prog']) }
await click(chordSel('V7/vi')); await click('#add'); await compare('add', ['prog'])
await click('#prog .pc:nth-child(2) .x'); await compare('remove', ['prog', 'card'])
await click('#prog .pc:nth-child(1)'); await compare('pick from progression', ['prog', 'card', 'map'])
await click('#clear'); await compare('clear', ['prog'])

console.log(`\n${checks} snapshots compared, ${fails} differences`)
await browser.close()
process.exit(fails ? 1 : 0)
