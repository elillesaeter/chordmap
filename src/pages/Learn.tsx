/** Courses as a book: contents on the left, the page in the middle, previous/next at the bottom */
import { useState } from 'react'
import { LangSelect } from '../components/LangSelect'
import { COURSES, PAGES, pageAt, source, titleOf } from '../courses/content'
import { Doc } from '../courses/Doc'
import { useLang } from '../i18n'
import { Link } from '../router'
import { getTuning } from '../theory/tunings'

/** Lessons use the tuning picked in the Explorer */
function savedTuning() {
  try { return getTuning(localStorage.getItem('chordmap.tuning') || 'e6') } catch { return getTuning('e6') }
}

export function Learn({ path }: { path: string }) {
  const { t, lang } = useLang()
  const [menu, setMenu] = useState(false)
  const [tuning] = useState(savedTuning)
  const i = pageAt(path), page = PAGES[i]
  const md = page ? source(lang, page.course, page.lesson?.file) : ''
  const pathOf = (p: (typeof PAGES)[number]) => (p.lesson ? p.lesson.path : p.course.path)
  const current = page ? pathOf(page) : ''
  const titleAt = (p: (typeof PAGES)[number]) => titleOf(source(lang, p.course, p.lesson?.file))
  const prev = PAGES[i - 1], next = PAGES[i + 1]

  return (
    <div className="book">
      <nav className={'toc' + (menu ? ' open' : '')} aria-label={t.learn.contents} onClick={e => { if ((e.target as Element).closest('a')) setMenu(false) }}>
        <Link to="/" className="tochome">{t.brand.title}</Link>
        <Link to="/explorer" className="tocx">{t.landing.explorerTitle}</Link>
        <p className="label">{t.learn.contents}</p>
        <ol>
          {COURSES.map((c, ci) => (
            <li key={c.slug}>
              <Link to={c.path} aria-current={current === c.path ? 'page' : undefined}><span>{ci + 1}.</span> {titleOf(source(lang, c))}</Link>
              <ol>
                {c.lessons.map((l, li) => (
                  <li key={l.slug}><Link to={l.path} aria-current={current === l.path ? 'page' : undefined}><span>{ci + 1}.{li + 1}</span> {titleOf(source(lang, c, l.file))}</Link></li>
                ))}
              </ol>
            </li>
          ))}
        </ol>
        <LangSelect />
      </nav>
      <main className="page">
        <button className="btn small menubtn" aria-expanded={menu} onClick={() => setMenu(m => !m)}>☰ {t.learn.menu}</button>
        {page ? <Doc key={current + lang} md={md} tuning={tuning} /> : <p className="prose">{t.learn.notFound}</p>}
        {page && <nav className="pager">
          {prev ? <Link to={pathOf(prev)} className="btn">← {titleAt(prev)}</Link> : <span />}
          {next ? <Link to={pathOf(next)} className="btn primary">{titleAt(next)} →</Link> : <span />}
        </nav>}
      </main>
    </div>
  )
}
