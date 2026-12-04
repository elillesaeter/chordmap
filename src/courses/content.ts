/**
 * Course content, read from Markdown files:
 *   courses/<lang>/<NN-course>/index.md       chapter intro
 *   courses/<lang>/<NN-course>/<NN-lesson>.md  lessons
 * The number prefixes give the order and are left out of URLs. The first "# " line is the title.
 * A language without its own file falls back to English.
 */
const FILES = import.meta.glob('./*/*/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

export interface LessonRef { slug: string; file: string; path: string }
export interface CourseRef { slug: string; dir: string; path: string; lessons: LessonRef[] }

const slugOf = (name: string) => name.replace(/^\d+-/, '').replace(/\.md$/, '')

/** The course structure, taken from the English files */
export const COURSES: CourseRef[] = (() => {
  const byDir = new Map<string, string[]>()
  for (const key of Object.keys(FILES).sort()) {
    const [, lang, dir, file] = key.split('/')
    if (lang !== 'en') continue
    if (!byDir.has(dir)) byDir.set(dir, [])
    if (file !== 'index.md') byDir.get(dir)!.push(file)
  }
  return [...byDir].map(([dir, files]) => {
    const slug = slugOf(dir), path = `/learn/${slug}`
    return { slug, dir, path, lessons: files.map(file => ({ slug: slugOf(file), file, path: `${path}/${slugOf(file)}` })) }
  })
})()

/** Markdown for a course intro (no file) or a lesson, in the language if it exists */
export function source(lang: string, course: CourseRef, file = 'index.md'): string {
  return FILES[`./${lang}/${course.dir}/${file}`] ?? FILES[`./en/${course.dir}/${file}`] ?? ''
}

export const titleOf = (md: string) => md.match(/^# (.+)$/m)?.[1].trim() ?? ''

/** Every page in reading order: each course intro followed by its lessons */
export const PAGES = COURSES.flatMap(c => [{ course: c, lesson: null as LessonRef | null }, ...c.lessons.map(l => ({ course: c, lesson: l }))])

export const pageAt = (path: string) => {
  const p = path.replace(/\/$/, '')
  return p === '/learn' ? 0 : PAGES.findIndex(x => (x.lesson ? x.lesson.path : x.course.path) === p)
}

export const allFiles = () => FILES
