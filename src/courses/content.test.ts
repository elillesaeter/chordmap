import { describe, expect, it } from 'vitest'
import { COURSES, PAGES, allFiles, pageAt, titleOf } from './content'
import { parts } from './Doc'

describe('course content', () => {
  const files = Object.entries(allFiles())
  it('has courses and lessons', () => {
    expect(COURSES.length).toBeGreaterThan(0)
    for (const c of COURSES) expect(c.lessons.length, c.slug).toBeGreaterThan(0)
  })
  for (const [file, md] of files) it(file, () => {
    expect(titleOf(md), 'title').toBeTruthy()
    expect(() => parts(md)).not.toThrow() // every interactive block parses and validates
    // Every link inside the app points at a page that exists
    for (const [, href] of md.matchAll(/\]\((\/[^)]*)\)/g)) expect(pageAt(href), href).toBeGreaterThanOrEqual(0)
    // Translations only for pages that exist in English
    const [, lang, dir, name] = file.split('/')
    if (lang !== 'en') expect(allFiles()).toHaveProperty([`./en/${dir}/${name}`])
  })
  it('rejects mistakes in interactive blocks', () => {
    expect(() => parts('```fretboard\n{ "strngs": ["E"] }\n```')).toThrow(/unknown field/)
    expect(() => parts('```quiz\n{ "strings": ["X"] }\n```')).toThrow(/unknown string/)
    expect(() => parts('```quiz\n{ "notes": ["H"] }\n```')).toThrow(/bad note/)
    expect(() => parts('```fretboard\n{ "frets": [5, 30] }\n```')).toThrow(/frets/)
  })
  it('every page has a unique path', () => {
    const paths = PAGES.map(p => (p.lesson ? p.lesson.path : p.course.path))
    expect(new Set(paths).size).toBe(paths.length)
  })
})
