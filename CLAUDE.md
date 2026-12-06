# Chord Map

Interactive guitar theory and practice app: keys and modes, a chord map, voicings, scale positions and neck training. The long-term goal is a learning tool with courses (`/learn`). It is a static PWA built with React + TypeScript + Vite and React Router (framework mode, `ssr: false`): every page is pre-rendered to HTML at build time for search engines, then runs as a single-page app. There is no backend.

- **Live:** https://freechordmap.elias-lillesater.workers.dev/, a Cloudflare Worker with static assets only (`wrangler.jsonc`, no Worker code), serving `build/client` with `drop-trailing-slash` and `404.html` for unknown paths. Deploy with `npm run deploy` (build + `wrangler deploy`). There is no automatic deploy on push unless Workers Builds is connected to the repo in the dashboard.
- **Retired:** the Cloudflare Pages project (freechordmap.pages.dev) is replaced by the Worker.
- **Old host:** https://elillesaeter.github.io/chordmap/ (GitHub Pages) still serves the pre-React app and can be turned off in repo Settings → Pages.
- **Owner:** Elias, who plays a 7-string. He writes to Claude in Norwegian. **UI text is English** (matching YouTube lesson terms), with a language picker in the top bar: English (default) and Norwegian.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Dev server (`react-router dev`) |
| `npm run build` | Route typegen, typecheck, `react-router build` (pre-renders every page), then `scripts/sw.mjs` builds `sw.js` |
| `npm run preview` | `wrangler dev` on port 4173, the same asset handling as production (restart it after a rebuild) |
| `npm run deploy` | Build and publish to Cloudflare with wrangler |
| `npm test` | Vitest: theory tests (takes ~45 s, they sweep every tuning, mode and key) |

## Structure

| Path | What it is |
|---|---|
| `src/theory/` | Pure TS music theory, no React and no UI text. Notes and spelling, chords, modes (`genMode()` rotates the major scale), keys (`buildKey()` spells the scale and builds the map chords), tunings (`mapShape()` puts six-string shapes on any tuning), voicings and CAGED, neck positions (`box()`, `placeBoxes()`), landmarks, intervals (`placesOf()` finds an exact pitch on the neck, so interval shapes follow from any tuning). Comments explain the theory. Tests: `theory.test.ts`. |
| `src/i18n/` | `en.ts` and `nb.ts` hold every UI string, with templates as typed functions. `useT()` reads the active language. The choice is saved in localStorage (`chordmap.lang`). A new language is a file typed `Messages` added to `LANGUAGES`. `i18n.test.ts` checks that every language has the same entries. In Norwegian, "parallelltoneart" means the English relative key, and "varianttoneart" the English parallel key. Note names stay international (B, not H). |
| `src/components/` | `Fretboard` (driven by props: notes with roles, label mode name/degree/interval/hidden, regions, rings, onNoteClick), `ChordDiagram`, `Seg` |
| `react-router.config.ts`, `src/routes.ts`, `src/root.tsx`, `src/routes/` | React Router: the pre-render list (reads the course folders), the route table (`/`, `/explorer` with `map`, `chords`, `jam`, `/learn/*`, `*`), the HTML shell and app frame (`root.tsx`: language, service worker registration), and thin route modules with `meta` (title and description per page). |
| `src/components/` | `Fretboard` (props only: notes with roles incl. landmark/question, label mode, regions, rings, dimmed strings, horizontal/vertical/compact), `ChordDiagram`, `Seg`, `Sheet` (bottom sheet on phones, popover or card on desktop), `NavBar` (brand, Explorer, Learn, language; hidden on phones in Explorer and Learn, which have their own bars) |
| `src/pages/Landing.tsx` | Landing page with the two doors, Explorer and Learn |
| `src/pages/Learn.tsx` | Courses as a book (like the Rust book): chapter card with progress and lesson status on the left, a sticky lesson bar with the See/Test/Play step tracker, the lesson, a next-lesson card; phones get a menu drawer and a previous/next bottom bar. Lessons use the tuning saved by the Explorer. |
| `src/courses/` | Course content as Markdown: `<lang>/<NN-course>/index.md` (chapter intro) and `<NN-lesson>.md`. Number prefixes give the order and are dropped from URLs; the first `# ` line is the title; other languages fall back to English. Fenced blocks ` ```fretboard ` (optionally `"landmarks": true`), ` ```quiz `, ` ```rule `, ` ```landmarks `, ` ```intervals ` and ` ```interval-quiz ` (optionally `"ear": true`) with a JSON body become interactive (`blocks.ts` documents and validates the fields; strings are named E A D G B e so lessons work on any tuning). `Doc.tsx` renders with `marked` and reads the structure from the Markdown: `## ` headings are the numbered steps, a numbered list whose items start with **bold** becomes tick-off exercises, `>` is a tip. `progress.ts` keeps the best streak per quiz, by order in the lesson (every quiz at 10 = Test done), and ticked exercises (all = Play done) in localStorage. `content.test.ts` checks titles, blocks, internal links, and that translations keep the English blocks and exercise count. Elias corrects the lesson drafts Claude writes. |
| `src/exercises/` | Reusable exercises on a shared `QuizFrame` (question, figure, answer buttons, explanation, Next, streak of 10). `NoteQuiz` (name the highlighted note, explained from the nearest landmark via `theory/landmarks.ts`) is used by lessons and the Explorer's Notes tab; `IntervalQuiz` (name the interval from a root on the neck, or by ear) by the intervals chapter. |
| `src/pages/explorer/ExplorerLayout.tsx` | The Explorer layout route: one state object (`useState`), the derived key and tuning, actions, the shared beat clock (`useClock.ts`), the key bar (`KeyHeader.tsx`: key picker with modes and signature stepper, relative/parallel, phone settings) and the tool nav |
| `src/pages/explorer/tools.tsx` | The four tools, child routes of `/explorer`: Neck (chord row, neck, chord details; vertical neck and chord sheet on phones), Map (`ChordMap`, selected chord, `ProgressionBar`), Chords (voicings, degree strip), Jam (now/next, beat bar, land-on notes, pentatonic neck) |
| `src/pages/explorer/` (rest) | `neckViews.ts` holds the four neck tabs (Scales, CAGED, Triads, Notes) as pure functions that return notes, regions and rings for `<Fretboard>`; `ChordRow`, `ChordDetails`, `NeckPanel`, `VoicingsPanel`, `ScaleStrip` |
| `src/audio/` | Karplus-Strong guitar through an amp chain, plus the metronome click. Microphone pitch detection will go here. |
| `src/styles.css` | All CSS. Dark theme only, tokens on `:root` from the Claude Design handoff (Archivo headings, IBM Plex, quality colours with dark text on fills). Phones are ≤760px (`.only-desk`/`.only-phone`); Learn collapses at 900px. |
| `public/` | Manifest, icons and `_headers` (`no-cache` on `/`, `index.html` and `sw.js`) |

## Versions and the service worker
- The version shown under the title is `v<major of package.json> · <build date>`. Bump the major version in `package.json` for each shipped change.
- `scripts/sw.mjs` runs Workbox `generateSW` after the build, so every pre-rendered page is precached under its clean URL (`/learn/x`, not `/learn/x/index.html`); unknown paths fall back to `/404` (the SPA shell). `root.tsx` registers it and reloads once when a new version takes over. Google Fonts are cached at runtime. Old `chordmap-vN` caches from the pre-React worker are deleted.
- **Pre-rendering rule:** components must render the same on the server and in the browser. Read `localStorage`, `window` or random values in `useEffect`, never during render (the saved language, tuning and the quiz's first note all work this way). A mismatch shows up as React error #418 in the browser console.

## How to test
- `npm test` for theory. Every new piece of theory logic gets a check of the same kind: voicings contain only chord tones, every mode has 7 letters, signatures stay within ±7, progression and move ids exist, positions get placed.
- For UI, run Playwright (a dev dependency) against `npm run preview` at 1400px and 390px wide. The phone layout must not scroll horizontally.

## Conventions
- Simple code and small, focused changes. No new dependencies without a clear reason.
- Theory stays pure and free of UI text. Text goes in `i18n/en.ts` and `i18n/nb.ts`.
- Keep the UI tidy. New features go behind an existing control or a small select, not in new panels.
- Design source: Claude Design handoff (Dec 2026), Explorer direction "B frame with A as the Neck tool". The prototype's music theory was wrong in places; always use `src/theory/`.
- Commit as Elias. Messages have a summary line plus bullets.

## Open threads
- Elias may later buy a cheap side-project domain (e.g. `chordmap.<something>.dev`) and add it as a custom domain on the `freechordmap` Worker (Settings → Domains & Routes).
- Courses: the full plan is `docs/curriculum.md` ("Campfire to Stage": foundation, harmony, improvisation, colours and speed; theory and technique chapters side by side, each chapter ending in a jam). Chapters 1 (fretboard) and 2 (intervals) are drafted in English and Norwegian.
- Next steps for Learn: a UX round (incl. how the Explorer fits the navigation), progress in IndexedDB, mic pitch detection for the "play" step, drone/backing loop, spaced repetition for note names, Norwegian lessons exist as drafts in `courses/nb/` (keep them in step when the English is corrected; the content test checks blocks and exercise counts match).
- Older ideas, not started: a mode overlay on the map, saving progressions, a drum loop, and showing the key signature on the staff for the selected chord's notes.
- Next UX ideas: a richer landing page; sticky string names on the phone's vertical neck.
- Known quirk, same as the original app: a few single pentatonic boxes reach fret 18 in every octave, so their shaded region runs past the last drawn fret.
