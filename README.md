# Chord Map

Interactive chord map for guitar: keys, chords, voicings and scale positions, plus neck training.

- **Key:** major, minor and the five other modes (Lydian, Mixolydian, Dorian, Phrygian, Locrian), with key signature, scale degrees, triads and 7th chords, and the relative or parent key.
- **Map:** where each chord likes to go, including borrowed dominant 7ths.
- **Voicings:** open, E/A-shape barre, 7th, power chords and triads, with interval labels.
- **Tunings:** 6-string (standard, Drop D), 7-string (B, Drop A), 8-string (F#, Drop E) and 9-string (C#). The choice is remembered on the device.
- **The neck:** Scales (pentatonic, blues, full, arpeggio, positions), CAGED (five shapes with their pentatonic box), Triads (every inversion per string set) and Notes (explore + quiz).

**Live:** https://freechordmap.elias-lillesater.workers.dev/ (Cloudflare Workers static assets, deployed with `npm run deploy`)

## Install as an app

Chord Map is a PWA, so it can be installed and works offline.

- **Chrome / Edge / Brave (desktop):** click the install icon in the address bar.
- **iPhone / iPad:** in Safari, Share → Add to Home Screen.
- **Android:** in Chrome, menu → Install app.

Firefox-based browsers (Firefox, Zen) on macOS and Linux can't install PWAs; the site still works normally in them.

## Run locally

```
npm install
npm run dev
```

`npm run build` builds the static site to `dist/`, and `npm test` runs the theory tests.
