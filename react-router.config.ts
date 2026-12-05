import type { Config } from '@react-router/dev/config'
import { readdirSync } from 'node:fs'

/** Every course and lesson URL, from the English Markdown files (same rules as src/courses/content.ts) */
function learnPaths() {
  const base = 'src/courses/en', slug = (n: string) => n.replace(/^\d+-/, '').replace(/\.md$/, '')
  return readdirSync(base).flatMap(dir => {
    const course = `/learn/${slug(dir)}`
    const lessons = readdirSync(`${base}/${dir}`).filter(f => f.endsWith('.md') && f !== 'index.md').map(f => `${course}/${slug(f)}`)
    return [course, ...lessons]
  })
}

// Static site: every page is rendered to HTML at build time (for search engines and a fast first paint),
// then React takes over in the browser. Switch ssr on later if a page ever needs per-request rendering.
export default {
  appDirectory: 'src',
  ssr: false,
  prerender: ['/', '/explorer', '/explorer/map', '/explorer/chords', '/explorer/jam', '/learn', ...learnPaths()],
} satisfies Config
