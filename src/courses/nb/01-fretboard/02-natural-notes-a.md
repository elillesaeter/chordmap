# Stamtonene på A-strengen

A-strengen fungerer akkurat som den dype E-strengen: to bånd mellom bokstavene, bortsett fra B til C og E til F, som ligger ett bånd fra hverandre. Det er bare startpunktet som er annerledes.

```rule
{ "from": "A" }
```

## Se

```fretboard
{ "strings": ["A"], "frets": [0, 12], "notes": "naturals", "landmarks": true }
```

Landemerkene på A-strengen:

```landmarks
{ "string": "A" }
```

Legg merke til hvordan de to strengene henger sammen: **5. bånd på den dype E-strengen er A**, samme tone som den løse A-strengen. Det er 5.-båndsregelen du kanskje kjenner fra stemming. Det betyr også at hver tone på A-strengen ligger fem bånd lavere enn samme tone på E-strengen.

```fretboard
{ "strings": ["E", "A"], "frets": [0, 12], "notes": "naturals", "highlight": ["C"] }
```

C-ene er markert: 8. bånd på E-strengen, 3. bånd på A-strengen. Fem bånd fra hverandre, én streng fra hverandre.

## Test

Først A-strengen alene:

```quiz
{ "strings": ["A"], "frets": [0, 12], "notes": "naturals" }
```

Så begge strengene om hverandre. Dette er ferdigheten du kommer til å bruke mest: de to strengene har grunntonene til nesten alle akkordformer.

```quiz
{ "strings": ["E", "A"], "frets": [0, 12], "notes": "naturals" }
```

## Spill

1. **Gå opp og ned** A-strengen fra løs streng til 12. bånd, og si navnet på hver tone.
2. **To steder for hver tone.** Velg en bokstav og spill den på E-strengen, så på A-strengen. Si hvilket bånd hver av dem ligger på.
3. **Grunntoner.** Spill en powerakkord med grunntone C på E-strengen (8. bånd), så på C på A-strengen (3. bånd). Samme akkord, to posisjoner. Gjør det samme med G, D og A.
