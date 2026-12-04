# Chord Map

Interactive guitar theory and practice app: keys and modes, a chord map, voicings, scale positions and neck training. The long-term goal is a learning tool with courses (see `src/courses/README.md`). It is a static PWA built with React + TypeScript + Vite. There is no backend.

- **Live:** https://freechordmap.pages.dev/. Cloudflare Pages deploys automatically on every push to `main`, with build command `npm run build` and output dir `dist`. Node version comes from `.node-version`.
- **Old host:** https://elillesaeter.github.io/chordmap/ (GitHub Pages) still serves the pre-React app and can be turned off in repo Settings → Pages.
- **Owner:** Elias, who plays a 7-string. He writes to Claude in Norwegian. **UI text is English** (matching YouTube lesson terms), with i18n in place so other languages (Norwegian first) can be added later.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Typecheck + build to `dist/` (also generates `sw.js`) |
| `npm run preview` | Serve `dist/` (use this to test the service worker and offline) |
| `npm test` | Vitest: theory tests (takes ~45 s, they sweep every tuning, mode and key) |

## Structure

| Path | What it is |
|---|---|
| `src/theory/` | Pure TS music theory, no React and no UI text. Notes and spelling, chords, modes (`genMode()` rotates the major scale), keys (`buildKey()` spells the scale and builds the map chords), tunings (`mapShape()` puts six-string shapes on any tuning), voicings and CAGED, neck positions (`box()`, `placeBoxes()`). Comments explain the theory. Tests: `theory.test.ts`. |
| `src/i18n/` | `en.ts` holds every UI string, with templates as typed functions. `useT()` reads the active language. A new language is a file typed `Messages` plus a `<I18n.Provider>`. |
| `src/components/` | `Fretboard` (driven by props: notes with roles, label mode name/degree/interval/hidden, regions, rings, onNoteClick), `ChordDiagram`, `Seg` |
| `src/pages/Explorer.tsx` | The current app: one state object (`useState`), the derived key and tuning, actions, and the layout |
| `src/pages/explorer/` | One file per panel. `neckViews.ts` holds the four neck tabs (Scales, CAGED, Triads, Notes) as pure functions that return notes, regions and rings for `<Fretboard>`. |
| `src/audio/` | Karplus-Strong guitar through an amp chain, plus the metronome click. Microphone pitch detection will go here. |
| `src/exercises/`, `src/courses/` | Not started. Courses will be data (see their READMEs). |
| `src/styles.css` | All CSS: tokens on `:root`, light and dark, and the layout (sticky sidebar ≥1200px; below that panels are ordered with CSS `order`) |
| `public/` | Manifest, icons and `_headers` (`no-cache` on `/`, `index.html` and `sw.js`) |

## Versions and the service worker
- The version shown under the title is `v<major of package.json> · <build date>`. Bump the major version in `package.json` for each shipped change.
- `vite-plugin-pwa` (autoUpdate) generates `sw.js` with Workbox and precaches the build. A new deploy installs, takes over and reloads the page. Google Fonts are cached at runtime. `main.tsx` deletes the old `chordmap-vN` caches from the pre-React worker.

## How to test
- `npm test` for theory. Every new piece of theory logic gets a check of the same kind: voicings contain only chord tones, every mode has 7 letters, signatures stay within ±7, progression and move ids exist, positions get placed.
- For UI, run Playwright (a dev dependency) against `npm run preview` at 1400px and 390px wide. The phone layout must not scroll horizontally.

## Conventions
- Simple code and small, focused changes. No new dependencies without a clear reason.
- Theory stays pure and free of UI text. Text goes in `i18n/en.ts`.
- Keep the UI tidy. New features go behind an existing control or a small select, not in new panels.
- Commit as Elias. Messages have a summary line plus bullets.

## Open threads
- Elias may later buy a cheap side-project domain (e.g. `chordmap.<something>.dev`) and add it as a custom domain on the Pages project. The `pages.dev` name `chordmap` was taken, which is why it is `freechordmap`.
- Next steps toward courses: lesson data format, exercises (move the Notes quiz to `src/exercises/`), mic pitch detection, drone/backing loop, spaced repetition for note names, progress in IndexedDB.
- Older ideas, not started: a mode overlay on the map, saving progressions, a drum loop, and showing the key signature on the staff for the selected chord's notes.
- Known quirk, same as the original app: a few single pentatonic boxes reach fret 18 in every octave, so their shaded region runs past the last drawn fret.
