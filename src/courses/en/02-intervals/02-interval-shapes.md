# Interval shapes

Along one string an interval is a number of frets, but you rarely play that way. You play across the strings. In standard tuning each string is a 4th above the one below it, so every interval gets a fixed shape when it crosses to the next string. Learn the shapes from a root on the E or A string and you can build any chord or find any target note.

## See

**The 5th and the octave.** From a root, the 5th is one string up and two frets up. That is the power chord. The octave is two strings up and two frets up, which you know from chapter 1.

```intervals
{ "string": "E", "fret": 5, "strings": ["E", "A", "D"], "frets": [0, 12], "intervals": ["5", "8"] }
```

**The 3rds.** The major 3rd is one string up and **one fret back**. The minor 3rd is one string up and **two frets back**. These two shapes decide whether a chord is major or minor.

```intervals
{ "string": "E", "fret": 5, "strings": ["E", "A", "D"], "frets": [0, 12], "intervals": ["b3", "3"] }
```

**The 4th and the b7.** The 4th is the same fret on the next string. The b7 is the same fret two strings up. The b7 is the note that turns a chord into a 7th chord, and you will see it again soon.

```intervals
{ "string": "E", "fret": 5, "strings": ["E", "A", "D"], "frets": [0, 12], "intervals": ["4", "b7"] }
```

**Crossing the B string.** The G and B strings are a major 3rd apart, not a 4th. So any shape that crosses from the G string to the B string moves **one fret up**. From C on the G string, the major 3rd is on the same fret of the B string, and the 5th is three frets up instead of two.

```intervals
{ "string": "G", "fret": 5, "strings": ["G", "B", "e"], "frets": [0, 12], "intervals": ["3", "5", "8"] }
```

> If you play a 7- or 8-string, the extra low strings are a 4th apart too (B to E, F# to B), so the same shapes work there. Only the G to B pair is different.

## Test

Name the interval. This time the note can be on another string, so think of the shape rather than counting.

```interval-quiz
{ "strings": ["E", "A", "D"], "frets": [0, 10], "intervals": ["b3", "3", "4", "5", "b7", "8"] }
```

## Play

1. **Build a barre chord from intervals.** Play A as root, 5th and octave: fret 5 on the E string, fret 7 on the A and D strings. The 3 is one string up from the octave and one fret back: fret 6 on the G string. That is the E-shape barre chord, built from shapes. Move the 3 down to fret 5 (the b3) and it turns minor.
2. **Find the 3rd anywhere.** Pick a random fret on the A string. Find its major 3rd on the D string, then its minor 3rd. Do ten different frets.
3. **Over the B string.** Play an octave from the D string to the B string, then from the G string to the high e. Feel the extra fret.
