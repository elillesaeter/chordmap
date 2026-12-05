/** Courses as a book: chapters and lessons on the left, the lesson with its See / Test / Play steps in the middle */
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { COURSES, PAGES, pageAt, source, titleOf, type CourseRef, type LessonRef } from '../courses/content'
import { Doc, summary } from '../courses/Doc'
import { lessonStatus, useProgress } from '../courses/progress'
import { useLang } from '../i18n'
import { getTuning } from '../theory/tunings'

type Page = (typeof PAGES)[number]
const pathOf = (p: Page) => (p.lesson ? p.lesson.path : p.course.path)
const arrow = <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>

export function Learn({ path }: { path: string }) {
  const { t, lang } = useLang(), L = t.learn
  const [menu, setMenu] = useState(false)
  const [progress, update] = useProgress()
  // Lessons use the tuning picked in the Explorer (read after the page is running; pages are pre-rendered)
  const [tuning, setTuning] = useState(() => getTuning('e6'))
  useEffect(() => { try { setTuning(getTuning(localStorage.getItem('chordmap.tuning') || 'e6')) } catch { /* private mode */ } }, [])

  const i = pageAt(path), page = PAGES[i]
  const titleAt = (p: Page) => titleOf(source(lang, p.course, p.lesson?.file))
  const status = (l: LessonRef, c: CourseRef) => { const s = summary(source(lang, c, l.file)); return lessonStatus(s.hasQuiz, s.exercises, progress[l.path]) }
  const prev = PAGES[i - 1], next = PAGES[i + 1]
  const ci = page ? COURSES.indexOf(page.course) : -1, li = page?.lesson ? page.course.lessons.indexOf(page.lesson) : -1
  const num = (p: Page) => { const c = COURSES.indexOf(p.course) + 1; return p.lesson ? `${c}.${p.course.lessons.indexOf(p.lesson) + 1}` : `${c}` }
  const current = page ? pathOf(page) : ''
  const md = page ? source(lang, page.course, page.lesson?.file) : ''
  const sum = page?.lesson ? summary(md) : null
  const st = page?.lesson ? status(page.lesson, page.course) : null
  const stepState = (has: 'quiz' | 'exercises' | null) =>
    !st ? '' : has === 'quiz' ? (st.test ? 'done' : 'cur') : has === 'exercises' ? (st.play ? 'done' : st.test ? 'cur' : '') : 'done'

  return (
    <div className="book">
      <nav className={'toc' + (menu ? ' open' : '')} aria-label={t.learn.contents} onClick={e => { if ((e.target as Element).closest('a')) setMenu(false) }}>
        <div className="tocnav only-phone"><Link to="/">{L.home}</Link><Link to="/explorer">{t.landing.explorerTitle}</Link></div>
        {COURSES.map((c, k) => {
          const doneCount = c.lessons.filter(l => status(l, c).done).length
          return (
            <div key={c.slug} className="chapter">
              <Link to={c.path} className="chapcard" aria-current={current === c.path ? 'page' : undefined}>
                <span className="lbl">{L.chapter(k + 1)}</span>
                <span className="disp">{titleOf(source(lang, c))}</span>
                <span className="pbar"><span style={{ width: `${Math.round(100 * doneCount / c.lessons.length)}%` }} /></span>
                <span className="small muted">{L.lessonsDone(doneCount, c.lessons.length)}</span>
              </Link>
              <div className="lessons">
                {c.lessons.map((l, n) => {
                  const s = status(l, c), on = current === l.path
                  return <Link key={l.slug} to={l.path} className="les" aria-current={on ? 'page' : undefined}>
                    <span className={'st ' + (s.done ? 'done' : on ? 'cur' : 'todo')}>{s.done && '✓'}</span>
                    <span><span className="mono muted">{k + 1}.{n + 1}</span> {titleOf(source(lang, c, l.file))}</span>
                  </Link>
                })}
              </div>
            </div>
          )
        })}
      </nav>
      {menu && <div className="scrim" onClick={() => setMenu(false)} />}
      <main className="page">
        <div className="lessonbar">
          <button className="iconbtn menubtn" aria-expanded={menu} aria-label={L.menu} onClick={() => setMenu(m => !m)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
          </button>
          {page && <span className="crumbs">{titleOf(source(lang, page.course))}{page.lesson && <> <span className="sepc">/</span> <b>{L.lessonOf(li + 1, page.course.lessons.length)}</b></>}</span>}
          {sum && sum.sections.length > 0 && <nav className="steps" aria-label={L.parts}>
            {sum.sections.map((s, k) => <a key={s.id} href={'#' + s.id} className={'step ' + stepState(s.has)}>{k > 0 && <span className="sep" />}<span className="n">{s.n}</span>{s.text}</a>)}
          </nav>}
        </div>
        <div className="pagebody">
          {page ? <Doc key={current + lang} md={md} tuning={tuning} kicker={page.lesson ? L.lesson(num(page)) : L.chapter(ci + 1)}
            progress={progress[current]} onProgress={patch => update(current, patch)} /> : <p className="lede">{L.notFound}</p>}
          {page && next && <Link to={pathOf(next)} className="nextcard">
            <span className="col">
              <span className="lbl">{next.lesson ? L.nextLesson(num(next)) : L.nextChapter}</span>
              <span className="disp">{titleAt(next)}</span>
            </span>
            {arrow}
          </Link>}
          {page?.lesson && <Link to={page.course.path} className="back">{L.backToIntro}</Link>}
        </div>
        {page && <div className="bottombar">
          {prev ? <Link to={pathOf(prev)} className="ghostbtn" aria-label={L.previous}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          </Link> : <span />}
          {next && <Link to={pathOf(next)} className="primary grow">{L.next}: {titleAt(next)}</Link>}
        </div>}
      </main>
    </div>
  )
}
