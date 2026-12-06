# Intervals on one string

On one string, intervals are easy: **one fret is one half step**, and every interval is a fixed number of half steps. Two frets is a whole step. Twelve frets is an octave.

## See

Here is C on the A string (fret 3) with every interval up to the octave. Click a note to hear it after the root.

```intervals
{ "string": "A", "fret": 3, "strings": ["A"], "frets": [0, 15], "intervals": ["b2", "2", "b3", "3", "4", "b5", "5", "b6", "6", "b7", "7", "8"] }
```

The names come from the major scale. The major scale's notes are 1 2 3 4 5 6 7, and the other intervals are named as a flat version of one of them:

| Half steps | Name | Short |
|---|---|---|
| 1 | minor 2nd | b2 |
| 2 | major 2nd | 2 |
| 3 | minor 3rd | b3 |
| 4 | major 3rd | 3 |
| 5 | perfect 4th | 4 |
| 6 | tritone | b5 |
| 7 | perfect 5th | 5 |
| 8 | minor 6th | b6 |
| 9 | major 6th | 6 |
| 10 | minor 7th | b7 |
| 11 | major 7th | 7 |
| 12 | octave | 8 |

You do not need all twelve at once. Five carry most of the load, and they are the ones you already play without naming them:

- **5** (7 frets): the top note of a power chord.
- **8** (12 frets): the octave.
- **3** and **b3** (4 and 3 frets): the notes that make a chord major or minor.
- **4** (5 frets): the same fret on the next string, which is why guitars are tuned this way.

> A whole step is 2 frets, a half step is 1. In chapter 1 you saw that the natural notes are a whole step apart, except B–C and E–F, which are a half step.

## Test

Name the interval from R up to the marked note. Count the frets if you need to, but try to recognise the distance by eye.

```interval-quiz
{ "strings": ["A"], "frets": [0, 12], "intervals": ["b3", "3", "4", "5", "8"] }
```

## Play

1. **Walk the ruler.** Play C at fret 3 on the A string, then each interval up to the octave, naming it out loud: "minor 2nd, major 2nd, minor 3rd …".
2. **Root and 5th.** Play the root and the 5th one after the other on one string, from five different roots. Listen for the open, stable sound.
3. **Major or minor.** Play a root, then its 3, then go back to the root and play its b3. Do this from three roots. The difference between the two is the difference between a major and a minor chord.
