import { describe, expect, it } from 'vitest'
import { COURSES, PAGES, allFiles, pageAt, titleOf } from './content'
import { parts, summary } from './Doc'
import { lessonStatus } from './progress'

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
    if (lang !== 'en') {
      const en = allFiles()[`./en/${dir}/${name}`]
      expect(en, 'English original').toBeTruthy()
      // Same blocks and exercises in the same order: saved progress counts exercises by position
      const shape = (s: string) => parts(s).map(p => p.kind === 'block' ? `${p.type}:${JSON.stringify(p.spec)}` : p.kind === 'exercises' ? `ex:${p.items.length}` : p.kind === 'section' ? 'sec' : '').filter(Boolean)
      expect(shape(md)).toEqual(shape(en))
    }
  })
  it('rejects mistakes in interactive blocks', () => {
    expect(() => parts('```fretboard\n{ "strngs": ["E"] }\n```')).toThrow(/unknown field/)
    expect(() => parts('```quiz\n{ "strings": ["X"] }\n```')).toThrow(/unknown string/)
    expect(() => parts('```quiz\n{ "notes": ["H"] }\n```')).toThrow(/bad note/)
    expect(() => parts('```fretboard\n{ "frets": [5, 30] }\n```')).toThrow(/frets/)
    expect(() => parts('```interval-quiz\n{ "intervals": ["3", "m3"] }\n```')).toThrow(/bad interval/)
    expect(() => parts('```interval-quiz\n{ "intervals": ["3"] }\n```')).toThrow(/at least two/)
    expect(() => parts('```intervals\n{ "string": "E", "intervals": ["5"] }\n```')).toThrow(/needs string, fret/)
  })
  it('reads lesson structure from the Markdown: sections, quiz and exercises', () => {
    const s = summary(allFiles()['./en/01-fretboard/01-natural-notes-e.md'])
    expect(s.sections.map(x => [x.text, x.has])).toEqual([['See', null], ['Test', 'quiz'], ['Play', 'exercises']])
    expect(s).toMatchObject({ quizzes: 1, exercises: 3 })
    const ps = parts(allFiles()['./en/01-fretboard/01-natural-notes-e.md'])
    expect(ps.slice(0, 2).map(p => p.kind)).toEqual(['title', 'lede'])
  })
  it('a lesson is done when every quiz reaches a streak of 10 and every exercise is ticked', () => {
    expect(lessonStatus(1, 3, {})).toMatchObject({ test: false, play: false, done: false })
    expect(lessonStatus(1, 3, { quiz: [10], done: [0, 1] })).toMatchObject({ test: true, play: false, done: false })
    expect(lessonStatus(1, 3, { quiz: [12], done: [0, 1, 2] }).done).toBe(true)
    expect(lessonStatus(2, 0, { quiz: [10] }).test).toBe(false) // every quiz counts
    expect(lessonStatus(2, 0, { quiz: [10, 11] }).test).toBe(true)
    expect(lessonStatus(0, 0, {}).done).toBe(false) // an intro page is never "done"
  })
  it('every page has a unique path', () => {
    const paths = PAGES.map(p => (p.lesson ? p.lesson.path : p.course.path))
    expect(new Set(paths).size).toBe(paths.length)
  })
})
