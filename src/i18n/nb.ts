/**
 * Norsk (bokmål). Same shape as en.ts.
 * Note the Norwegian terms: "parallelltoneart" is the English relative key (C-dur ↔ a-moll),
 * and "varianttoneart" is the English parallel key (C-dur ↔ c-moll).
 * Note names stay international (B, not H).
 */
import type { MapQuality } from '../theory/chords'
import type { ModeId } from '../theory/modes'
import type { TuningId } from '../theory/tunings'
import type { CagedLetter } from '../theory/voicings'
import type { Messages } from '.'

const list = (a: string[]) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' og ' + a[a.length - 1])

const modeTitle: Record<ModeId, string> = { maj: 'dur', min: 'moll', dor: 'dorisk', phr: 'frygisk', lyd: 'lydisk', mix: 'miksolydisk', loc: 'lokrisk' }
const modeNames = ['Jonisk', 'Dorisk', 'Frygisk', 'Lydisk', 'Miksolydisk', 'Eolisk', 'Lokrisk']
const title = (name: string, m: ModeId) => (m === 'maj' || m === 'min' ? `${name}-${modeTitle[m]}` : `${name} ${modeTitle[m]}`)

export const nb: Messages = {
  lang: 'nb',
  langName: 'Norsk',
  language: 'Språk',
  list,
  brand: {
    title: 'Chord Map',
  },

  landing: {
    tagline: 'Gitarteori du kan se, høre og spille.',
    explorerTitle: 'Explorer',
    explorerText: 'Velg en hvilken som helst toneart og modus. Se akkordene på et kart, hvordan du spiller dem, og hvor skalaene ligger på halsen.',
    learnTitle: 'Lær',
    learnText: 'Kurs steg for steg, fra tonene på gripebrettet til å følge akkordene. Hver leksjon: se det, test deg selv, spill det.',
  },
  learn: {
    lesson: (n: string) => `Leksjon ${n}`,
    lessonOf: (i: number, n: number) => `Leksjon ${i} av ${n}`,
    chapter: (n: number) => `Kapittel ${n}`,
    lessonsDone: (x: number, n: number) => `${x} av ${n} leksjoner fullført`,
    parts: 'Deler av leksjonen',
    oneRule: 'Den ene regelen',
    ruleCaption: 'Tallene er antall bånd mellom tonene. De to korte stegene er markert i gult.',
    ruleAria: (steps: string) => `Stamtonene med antall bånd mellom dem: ${steps}`,
    allNaturals: 'Alle stamtoner',
    landmarksOnly: 'Bare landemerker',
    legendLandmark: 'Landemerke: på en båndprikk',
    legendStep: 'Ett steg fra et landemerke',
    strings: (names: string[]) => (names.length === 1 ? (names[0] === 'E' ? 'Dyp E-streng' : names[0] === 'e' ? 'Lys e-streng' : `${names[0]}-strengen`) : `${names.join('- og ')}-strengen`),
    figTitle: (strings: string, lo: number, hi: number) => `${strings}, bånd ${lo}–${hi}`,
    fret: (f: number) => `bånd ${f}`,
    quizQ: (fret: number, string: { no: number; name: string } | null) => `Hvilken tone er på ${string ? `streng ${string.no} (${string.name}), ` : ''}bånd ${fret === 0 ? '0 (løs streng)' : fret}?`,
    correct: 'Riktig.',
    notQuite: 'Ikke helt.',
    itIs: (n: string) => `Det er ${n}.`,
    intervalNames: ['prim', 'liten sekund', 'stor sekund', 'liten ters', 'stor ters', 'ren kvart', 'tritonus', 'ren kvint', 'liten sekst', 'stor sekst', 'liten septim', 'stor septim', 'oktav'],
    ivQSee: 'Hvilket intervall er det, fra R opp til den markerte tonen?',
    ivQEar: 'Hvilket intervall hører du?',
    playIt: 'Spill',
    ivIs: (name: string, semis: number) => `Det er en ${name}: ${semis} halvtone${semis === 1 ? '' : 'r'}, ${semis === 1 ? 'ett bånd' : `${semis} bånd`} på én streng.`,
    ivPicked: (name: string, semis: number) => `En ${name} ville vært ${semis} halvtone${semis === 1 ? '' : 'r'}.`,
    ivHintSee: 'Tips: tenk på formen, eller tell bånd på én streng.',
    ivHintEar: 'Tips: syng de to tonene, eller tenk på en sang som starter med dem.',
    clickToHear: 'Klikk på en tone for å høre den etter grunntonen.',
    isLandmark: (f: number, n: string) => `Bånd ${f} er et landemerke: ${n}.`,
    near: (steps: number, at: number, n: string) => {
      const a = Math.abs(steps), w = ['', 'Ett', 'To', 'Tre', 'Fire'][a] + ' bånd ' + (steps > 0 ? 'over ' : 'under ')
      return at === 0 ? `${w}løs ${n}.` : `${w}${n} på bånd ${at}.`
    },
    nextQuestion: 'Neste',
    hint: 'Tips: finn nærmeste prikk først.',
    streak: 'På rad',
    scoreBest: (score: string, best: number) => `Poeng ${score} · Beste ${best}`,
    nextLesson: (n: string) => `Neste · Leksjon ${n}`,
    nextChapter: 'Neste kapittel',
    backToIntro: '← Tilbake til kapittelintroen',
    contents: 'Innhold',
    menu: 'Meny',
    home: 'Hjem',
    previous: 'Forrige',
    next: 'Neste',
    notFound: 'Denne siden finnes ikke.',
  },

  /* ---------- Toneart ---------- */
  key: {
    major: 'Dur',
    minor: 'Moll',
    otherModes: 'Andre modi',
    modesPlaceholder: 'Modi…',
    modeOptions: { lyd: 'Lydisk · dur ♯4', mix: 'Miksolydisk · dur ♭7', dor: 'Dorisk · moll, stor 6', phr: 'Frygisk · moll ♭2', loc: 'Lokrisk · dim ♭5' },
    title,
    rootChip: (name: string, m: ModeId) => name + (m === 'min' ? 'm' : ''),
    oneMoreFlat: 'Én b til',
    oneMoreSharp: 'Ett kryss til',
    staffLabel: (n: number) => `Fortegn med ${Math.abs(n)} ${n > 0 ? 'kryss' : 'b-er'}`,
    signature: (n: number, accs: string, rel: string) =>
      n ? `${Math.abs(n)} ${n > 0 ? 'kryss' : Math.abs(n) > 1 ? 'b-er' : 'b'}: ${accs}. Samme fortegn som ${rel}.` : `Ingen kryss eller b-er. Samme fortegn som ${rel}.`,
    signatureNote: (acc: '♭' | '♯' | 'natural ', degree: number) => ` Signaturtonen er ${acc === 'natural ' ? 'stor ' : acc}${degree}.`,
    sameNotesText: (key: string, rel: string, k: number) => `${key} bruker tonene i ${rel}, men starter på ${k + 1}. trinn. Bare grunntonen er annerledes.`,
    relativeText: (major: boolean, relName: string) => `Samme toner og samme akkorder. Bare hjemmet flytter seg: til ${major ? '6.' : '3.'} trinn (${relName}) i stedet for 1.`,
    parallelTitle: 'Varianttoneart: samme grunntone, andre toner',
    signatureNoteTitle: 'Signaturtonen i modusen',
    startsHere: 'starter her',
    whole: '1',
    half: '½',
    stripNote: 'Leser du noter? Trykk ♭ eller ♯ til notesystemet viser samme fortegn som etter nøkkelen. Fortegnet gir tonene, og siste akkord i stykket forteller om det er dur eller parallelltonearten i moll. 1 er en heltone (to bånd), ½ er en halvtone (ett bånd). Den andre knappen i boksen er varianttonearten: samme grunntone, andre toner.',
  },

  /* ---------- Modi ---------- */
  modeNames,
  modeNamesExplained: { 0: 'Jonisk (durskalaen)', 5: 'Eolisk (naturlig moll)' },
  modes: {
    maj: { feel: 'Den vanlige durlyden.',
      desc: { I: 'Hjem. Låten hviler her, og alt annet vil tilbake hit.', ii: 'Oppsettet. Går nesten alltid til V.', iii: 'Myk og litt vag. Glir fint over i vi.', IV: 'Et steg bort fra hjem, lys og åpen.', V: 'Spenning. Den vil løse seg hjem til I.', vi: 'Det triste søskenet til I. Samme toner, en helt annen stemning.', 'vii°': 'Ustabil og spent. Brukes mest som gjennomgangsakkord.' } },
    min: { feel: 'Den vanlige mollyden, også kalt naturlig moll.',
      desc: { i: 'Hjem, i moll. Alt annet trekker tilbake hit.', 'ii°': 'Ustabil gjennomgangsakkord. Peker rett mot V7.', III: 'Den lyse siden. Durparallellen til i.', iv: 'Tyngre og mørkere, et steg bort fra hjem.', v: 'En myk mollversjon av V. Trekker bare litt hjem.', VI: 'Stor og åpen. Brukes mye i rock og pop.', VII: 'En durakkord som løfter. En rockklassiker.' } },
    lyd: { feel: 'Dur med hevet 4. trinn. Drømmende og svevende, en favoritt i filmmusikk.',
      desc: { I: 'Hjem i lydisk. En durakkord som aldri helt faller til ro, takket være den hevede 4-eren.', II: 'Lydisk signatur. En dur II-akkord, som inneholder den hevede 4-eren. Å vugge mellom I og II er den klassiske lydiske lyden.' } },
    mix: { feel: 'Dur med senket 7. trinn. Bluesete og avslappet, overalt i klassisk rock.',
      desc: { I: 'Hjem i miksolydisk. Dur, men løs og bluesete på grunn av den senkede 7-eren.', bVII: 'Miksolydisk signatur. En durakkord en heltone under hjem. bVII til I er overalt i rock.', v: 'En moll v i stedet for en dur V. Den trekker mye mykere hjem.' } },
    dor: { feel: 'Moll med stor sekst. Lysere enn vanlig moll. Funk, soul og jamband.',
      desc: { i: 'Hjem i dorisk. En mollakkord, men lysere enn vanlig moll på grunn av den store seksten.', IV: 'Dorisk signatur. En dur IV i en molltoneart, mulig takket være den store seksten. i til IV er den klassiske doriske vampen.' } },
    phr: { feel: 'Moll med liten sekund. Mørk og spent. Flamenco og metal.',
      desc: { i: 'Hjem i frygisk. Moll og mørk, med en halvtone rett over grunntonen.', bII: 'Frygisk signatur. En durakkord en halvtone over hjem. bII til i er den spanske, metal-aktige oppløsningen.' } },
    loc: { feel: 'Forminsket hjem med senket 5. trinn. Så ustabil at den sjelden brukes, unntatt i metal.',
      desc: { 'i°': 'Hjem i lokrisk. En forminsket akkord, så ustabil at den knapt føles som hjem. Derfor er lokrisk sjelden.', bII: 'Den sterkeste akkorden mot et lokrisk hjem. bII til i° er det typiske trekket.', bV: 'En durakkord på det senkede 5. trinnet, tonen som gjør lokrisk så ustabil.' } },
  },
  genericChordDesc: (q: MapQuality, sigChord: string, m: ModeId) =>
    q === 'dim' ? 'Ustabil og spent. Mest en gjennomgangsakkord.' : `Del av modusen og trygg å bruke, men det er ${sigChord}-akkorden som virkelig gir ${modeTitle[m]} lyden sin.`,
  progressions: {
    popClassic: 'Popklassiker', fifties: 'Femtitall', jazzTwoFiveOne: 'Jazz ii–V–I', bluesy: 'Bluesete', borrowedTension: 'Lånt spenning', circle: 'Sirkel',
    epicMinor: 'Episk moll', andalusian: 'Andalusisk', minorBlues: 'Mollblues', mellow: 'Rolig', drama: 'Drama',
    lydianVamp: 'Lydisk vamp', floating: 'Svevende', filmScore: 'Filmmusikk', lift: 'Løft',
    rockVamp: 'Rockvamp', classicRock: 'Klassisk rock', backdoor: 'Bakdør', mixoGroove: 'Mikso-groove',
    dorianVamp: 'Dorisk vamp', minorWithALift: 'Moll med løft', climb: 'Klatring', funkGroove: 'Funkgroove',
    phrygianVamp: 'Frygisk vamp', spanish: 'Spansk', darkDescent: 'Mørk nedtur', metal: 'Metal',
    locrianVamp: 'Lokrisk vamp', unsettled: 'Urolig', shadow: 'Skygge',
  },

  explorer: {
    tools: { neck: 'Hals', map: 'Kart', chords: 'Akkorder', jam: 'Jam' },
    toolsLabel: 'Verktøy',
    key: 'Toneart',
    changeKey: 'Bytt toneart',
    chooseKey: 'Velg toneart',
    root: 'Grunntone',
    done: 'Ferdig',
    close: 'Lukk',
    signature: 'Fortegn',
    scale: 'Skala',
    sigShort: (n: number) => (n ? `${Math.abs(n)} ${n > 0 ? 'kryss' : Math.abs(n) > 1 ? 'b-er' : 'b'}` : 'Ingen kryss eller b-er'),
    relative: (name: string) => `Parallell · ${name}`,
    parallel: (name: string) => `Variant · ${name}`,
    settings: 'Innstillinger',
    home: 'Hjem',
    chordsIn: (key: string) => `Akkorder i ${key}`,
    chordsHint: 'Trykk på en akkord. De som er merket',
    chordsHint2: 'er dit den vanligvis går.',
    next: '→ neste',
    inKey: (chord: string, key: string) => `${chord} i ${key}`,
    legend: { tone: 'Akkordtone', root: 'Grunntonen i akkorden', scale: 'Skalatone' },
    chordDetails: 'Om akkorden',
    nextShort: (names: string) => `Neste: ${names}`,
    allVoicings: 'Alle grep',
    selected: 'Valgt',
    tryNext: 'Prøv neste',
    mapHint: (chord: string) => `Pilene viser hvor ${chord} vanligvis går videre. Velg en akkord for å følge veien.`,
    seeOnNeck: 'Se den på halsen',
    add: (chord: string) => `+ Legg til ${chord}`,
    now: 'Nå',
    nextChord: 'Neste',
    landOn: 'Land på',
    filled: 'Fylt = akkordtoner',
    pentatonicOf: (key: string) => `${key} pentatonisk`,
    jumpTo: (chord: string) => `Hopp til ${chord}`,
    play: 'Spill',
    pause: 'Pause',
    degrees: 'Trinn',
  },

  /* ---------- Kart ---------- */
  map: {
    label: 'Kartet',
    aria: (key: string) => `Akkordkart for ${key}`,
    legend: { maj: 'Dur', min: 'Moll', dom7: 'Dominantseptim (lånt)', dim: 'Forminsket' },
    hint: 'Ytre ring: akkordene i tonearten. Indre ring: lånte dominantseptakkorder som trekker mot naboen sin.',
  },

  /* ---------- Akkordkort ---------- */
  card: {
    label: 'Akkord',
    quality: { maj: 'dur', min: 'moll', dim: 'forminsket', dom7: 'dominantseptim' },
    borrowed: (target: string) => `Lånt spenning. Trekker hardt mot ${target}.`,
    mode: 'Modus',
    borrowedMode: (root: string) => `${root} miksolydisk, lånt utenfra tonearten`,
    movesTo: 'Går ofte til',
    playOver: 'Spill over den',
    wholeScale: (scale: string, tones: string[]) => `Hele ${scale} fungerer her. For en trygg landing, sikt på ${list(tones)} når akkorden slår inn.`,
    swap: (scale: string, removed: string[], foreign: string[], chord: string, target: string) =>
      `Spill ${scale} som vanlig, men bytt ${list(removed)} med ${list(foreign)} mens ${chord} spilles. ${foreign.length > 1 ? 'Disse tonene' : 'Den tonen'} gir draget mot ${target}.`,
    scaleName: (keyTitle: string) => `skalaen i ${keyTitle}`,
    playChord: 'Spill akkord',
    addToProgression: 'Legg til i progresjon',
  },

  /* ---------- Grep ---------- */
  voicings: {
    title: (chord: string) => `Grep for ${chord}`,
    cats: { base: 'Full akkord', sev: (name7: string) => `Septim (${name7})`, pow: 'Power', tri: 'Treklanger' },
    noPower: 'Powerakkorder har ingen ters, så de fungerer ikke for forminskede akkorder. Prøv treklangene i stedet.',
    notes: {
      base: 'Åpne akkorder og flyttbare barréakkorder. E-formen har grunntonen på den dype E-strengen, A-formen på A-strengen. Skyv formen opp eller ned for å bytte akkord. R er grunntonen, de andre tallene er intervaller fra den.',
      sev: 'Septakkorden som hører til dette trinnet i tonearten. Den legger til én tone på toppen for en fyldigere, litt jazzete farge.',
      pow: 'Bare grunntone og kvint, ingen ters. Den er verken dur eller moll, og låter best med mye gain.',
      tri: 'Tre toner på tre strenger. Små former som er lette å flytte rundt, og fine når noen andre spiller fulle akkorder. En omvending betyr at en annen akkordtone ligger i bassen. Se Treklanger-fanen på halsen for alle posisjoner.',
    },
    tapHint: ' Trykk på et grep for å høre det og se det på halsen.',
    openTitle: 'Åpen akkord',
    openSub: 'Bruker løse strenger',
    shapeTitle: (shape: string) => `${shape}-form`,
    shapeSub: (string: string, fret: number) => `Grunntone på ${string}-strengen, bånd ${fret}`,
    lowTitle: (shape: string, string: string) => `${shape}-form + dyp ${string}`,
    lowSub: (tone: 'root' | '5th', string: string) => `Legger til ${tone === 'root' ? 'grunntonen' : 'kvinten'} på ${string}-strengen`,
    powerTitle: (string: string) => `Grunntone på ${string}-strengen`,
    powerSub: (fret: number, oneFinger: boolean) => `Bånd ${fret}${oneFinger ? ' · én finger' : ''}`,
    inversions: ['Grunnstilling', '1. omvending', '2. omvending'],
    triadStrings: (lower: boolean) => (lower ? 'D-, G- og B-strengen' : 'G-, B- og lys e-streng'),
  },

  /* ---------- Halsen ---------- */
  neck: {
    title: 'Halsen',
    titleFor: (chord: string) => `Halsen · ${chord}`,
    aria: 'Gitarhals',
    tabs: { scales: 'Skalaer', caged: 'CAGED', triads: 'Treklanger', notes: 'Toner' },
    tuning: 'Stemming',
    tunings: { e6: '6-strengs · Standard', d6: '6-strengs · Drop D', b7: '7-strengs · Standard B', a7: '7-strengs · Drop A', f8: '8-strengs · Standard F#', e8: '8-strengs · Drop E', c9: '9-strengs · Standard C#' } as Record<TuningId, string>,
    labels: { name: 'Navn', deg: 'Trinn', int: 'Intervaller' },
    voicingCircled: ' Grepet du valgte er ringet inn.',
    scale: 'Skala',
    views: { pent: 'Pentatonisk', blues: 'Blues', full: 'Hele skalaen', harm: 'Harmonisk', arp: 'Akkordtoner' },
    positions: 'Posisjoner',
    all: 'Alle',
    posLabel: (k: number, several: boolean) => (several ? `Pos ${k}` : `Posisjon ${k}`),
    showing: { pent: 'den pentatoniske skalaen', blues: 'bluesskalaen (pentatonisk pluss den stiplede bluestonen)', full: 'hele skalaen', harm: 'harmonisk moll (naturlig moll med hevet 7. trinn, tonen som gjør V til en durakkord)', arp: 'bare akkordtonene, altså en arpeggio' },
    scalesNote: (what: string, chord: string, charName: string | null, charMode: string, key: string, posTxt: string) =>
      `Viser ${what} over ${chord}.${charName != null ? ` Den lilla ringen markerer ${charName}, signaturtonen i ${charMode.toLowerCase()}.` : ''} Fylte toner er akkordtoner, den med ring er grunntonen. Den understrekede tonen er ${key}, grunntonen i tonearten.${posTxt}`,
    harmonicMinor: 'harmonisk moll',
    onePosition3nps: (k: number, start: string, fret: number) => ` Posisjon ${k} har tre toner per streng og starter på ${start}, bånd ${fret} på den dype E-strengen.`,
    onePositionBox: (k: number, start: string, fret: number) => ` Posisjon ${k} er en av de fem klassiske boksene. Den starter på ${start}, bånd ${fret} på den dype E-strengen. Trykk på flere posisjoner for å se hvordan boksene henger sammen.`,
    manyPositions: (ks: number[], lo: number, hi: number) => ` Posisjon ${ks.join(' → ')} (i rekkefølge på halsen) dekker bånd ${lo}–${hi}. Toner med stiplet ring hører til to bokser. Det er dreiepunktene dine: skli eller flytt deg på en av dem for å gå over i neste posisjon.`,
    shape: 'Form',
    aroundIt: 'Rundt den',
    overlays: { none: 'Bare akkorden', pent: 'Pentatonisk', scale: 'Toneartens skala' },
    cagedDim: (chord: string) => `CAGED bygger på dur-, moll- og dominantseptakkorder. Forminskede akkorder som ${chord} lærer du lettest som treklanger, så prøv Treklanger-fanen. Her er alle akkordtonene i ${chord} på halsen.`,
    cagedAll: (chord: string, order: string, overlay: boolean) =>
      `Alle dur- og mollakkorder kan spilles i fem former, oppkalt etter de åpne akkordene C, A, G, E og D. Oppover halsen fra salen går ${chord} ${order}, og så gjentar det seg. Velg én form for å studere den, og se hvordan hver form deler toner med naboene.${overlay ? ' Toner med ring utenfor formene er de andre akkordtonene.' : ''}`,
    cagedOne: (L: CagedLetter, chord: string, lo: number, hi: number, suffix: string, root: string, extra: string) =>
      `${L}-formen av ${chord}, bånd ${lo}–${hi}. Det er den åpne ${L}${suffix}-akkorden flyttet opp så grunntonen lander på ${root}.${extra}`,
    cagedInBox: (L: CagedLetter, root: string, minor: boolean, k: number) =>
      ` ${L}-formen ligger inne i boks ${k} av ${root}-${minor ? 'moll' : 'dur'}pentatonisk (samme boksnummerering som Skalaer-fanen bruker for akkordens pentatonikk).`,
    cagedKeyScale: (keyTitle: string) => ` Skalaen i ${keyTitle} vises ett bånd på hver side av formen.`,
    cagedExtra: (several: boolean) => ` Formene er de for seks strenger. På ${several ? 'de ekstra dype strengene' : 'den ekstra dype strengen'} er akkordtonene inne i hver form ringet inn, så du kan legge dem til for en tyngre bass.`,
    strings: 'Strenger',
    triadLabels: ['Grunn', '1.', '2.'],
    triadsNote: (triad: string, strings: string, dom7: boolean) =>
      `Alle ${triad}-treklanger på strengene ${strings}. De tre omvendingene klatrer oppover halsen i rekkefølge (grunnstilling, 1., 2.) og gjentar seg hvert 12. bånd. Lær dem på ett strengsett først, og gå så videre til neste.${dom7 ? ' Septimen er utelatt, så dette er vanlige durtreklanger.' : ''}`,
    mode: 'Modus',
    noteViews: { explore: 'Utforsk', quiz: 'Quiz' },
    note: 'Tone',
    allNaturals: 'Alle stamtoner',
    naturalsNote: 'Alle stamtonene (uten kryss eller b). To kjennemerker gjør resten enkelt: det er ingen kryss mellom B og C eller mellom E og F. Alle andre nabopar har ett bånd mellom seg.',
    noteCount: (note: string, count: number, frets: number) =>
      `${note} finnes ${count} ganger mellom salen og bånd ${frets}. Oktavsnarvei: gå to strenger opp og to bånd til høyre. Krysser hoppet B-strengen (fra D eller G), blir det tre bånd, fordi B-strengen er stemt en halvtone lavere enn mønsteret. Bånd 12 er alltid den løse strengen igjen.`,
    range: 'Område',
    ranges: (max: number) => [[5, 'Bånd 0–5'], [12, '0–12'], [max, `0–${max}`]] as [number, string][],
    quizNote: 'Si navnet på tonen på det markerte båndet. Start med bånd 0–5, og si tonen høyt når du svarer. Det er det som får den til å sitte.',
  },

  /* ---------- Progresjon ---------- */
  progression: {
    label: 'Progresjon',
    empty: 'Tom. Legg til akkorder fra kartet, eller velg en ferdig progresjon under.',
    remove: 'Fjern',
    bpm: 'BPM',
    timeSignature: 'Taktart',
    metronome: 'Metronom',
    slower: 'Saktere',
    faster: 'Raskere',
    tempo: 'Tempo',
    play: 'Spill loop',
    stop: 'Stopp',
    clear: 'Tøm',
  },
}
