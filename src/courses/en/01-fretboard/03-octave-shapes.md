# Octave shapes

You know the E and A strings. Octave shapes take you from there to the rest of the neck. An octave is the same note, higher. The shape to get there is always the same, so once you know a note on the E or A string, you also know it on the D, G, B and high e strings.

## See

Here is every C on the neck up to fret 12:

```fretboard
{ "frets": [0, 12], "notes": ["C"], "highlight": ["C"] }
```

They look scattered, but they follow two shapes.

**Two strings up, two frets up.** From the E string to the D string, and from the A string to the G string, the octave is two strings higher and two frets higher. C on the A string at fret 3 has its octave on the G string at fret 5.

**Two strings up, three frets up when you cross the B string.** The B string is tuned one fret lower than the pattern of the other strings. So from the D string to the B string, and from the G string to the high e, the octave is three frets up instead of two.

And one more you get for free: **the high e string has the same notes as the low E string**, two octaves up. Fret 8 on both is C.

```fretboard
{ "strings": ["A", "G"], "frets": [0, 12], "notes": "naturals", "highlight": ["C", "D"] }
```

The A and G strings together: C at fret 3 and 5, D at fret 5 and 7. Same shape every time.

## Test

Name the notes on the D and G strings. Find each one from the E or A string with an octave shape instead of counting.

```quiz
{ "strings": ["D", "G"], "frets": [0, 12], "notes": "naturals" }
```

## Play

1. **Octave pairs.** Pick a note on the E string. Play it, then play its octave on the D string (two strings up, two frets up). Do the same from the A string to the G string.
2. **Across the B string.** Play a note on the D string and its octave on the B string (three frets up). Then the G string to the high e.
3. **Every C.** Find all the C notes from the nut to fret 12, using the shapes. Then all the G notes. Then all the A notes.

With the E and A strings and these shapes, you can find any natural note anywhere on the neck. The next course puts that to work with scale degrees and the first pentatonic box.
