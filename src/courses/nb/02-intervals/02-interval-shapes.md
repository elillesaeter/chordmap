# Intervallformer

Langs én streng er et intervall et antall bånd, men du spiller sjelden slik. Du spiller på tvers av strengene. I standardstemming er hver streng en kvart over den under, så hvert intervall får en fast form når det krysser over til neste streng. Lær formene fra en grunntone på E- eller A-strengen, så kan du bygge hvilken som helst akkord og finne hvilken som helst måltone.

## Se

**Kvinten og oktaven.** Fra en grunntone ligger kvinten én streng opp og to bånd opp. Det er powerakkorden. Oktaven er to strenger opp og to bånd opp, som du kjenner fra kapittel 1.

```intervals
{ "string": "E", "fret": 5, "strings": ["E", "A", "D"], "frets": [0, 12], "intervals": ["5", "8"] }
```

**Tersene.** Stor ters er én streng opp og **ett bånd tilbake**. Liten ters er én streng opp og **to bånd tilbake**. Disse to formene avgjør om en akkord er dur eller moll.

```intervals
{ "string": "E", "fret": 5, "strings": ["E", "A", "D"], "frets": [0, 12], "intervals": ["b3", "3"] }
```

**Kvarten og b7.** Kvarten er samme bånd på neste streng. b7 er samme bånd to strenger opp. b7 er tonen som gjør en akkord til en septimakkord, og du kommer til å se den igjen snart.

```intervals
{ "string": "E", "fret": 5, "strings": ["E", "A", "D"], "frets": [0, 12], "intervals": ["4", "b7"] }
```

**Over B-strengen.** G- og B-strengen ligger en stor ters fra hverandre, ikke en kvart. Derfor flytter hver form som krysser fra G-strengen til B-strengen seg **ett bånd opp**. Fra C på G-strengen ligger den store tersen på samme bånd på B-strengen, og kvinten tre bånd opp i stedet for to.

```intervals
{ "string": "G", "fret": 5, "strings": ["G", "B", "e"], "frets": [0, 12], "intervals": ["3", "5", "8"] }
```

> Spiller du 7- eller 8-strengs, ligger de ekstra dype strengene også en kvart fra hverandre (B til E, F# til B), så de samme formene virker der. Det er bare G til B som skiller seg ut.

## Test

Navngi intervallet. Nå kan tonen ligge på en annen streng, så tenk på formen i stedet for å telle.

```interval-quiz
{ "strings": ["E", "A", "D"], "frets": [0, 10], "intervals": ["b3", "3", "4", "5", "b7", "8"] }
```

## Spill

1. **Bygg en barréakkord av intervaller.** Spill A som grunntone, kvint og oktav: 5. bånd på E-strengen, 7. bånd på A- og D-strengen. Tersen ligger én streng opp fra oktaven og ett bånd tilbake: 6. bånd på G-strengen. Det er E-formen av barréakkorden, bygd av former. Flytt tersen ned til 5. bånd (b3), så blir den moll.
2. **Finn tersen hvor som helst.** Velg et tilfeldig bånd på A-strengen. Finn den store tersen på D-strengen, så den lille. Gjør det med ti ulike bånd.
3. **Over B-strengen.** Spill en oktav fra D-strengen til B-strengen, så fra G-strengen til den lyse e-strengen. Kjenn det ekstra båndet.
