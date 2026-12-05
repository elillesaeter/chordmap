import { useLocation, type MetaArgs } from 'react-router'
import { PAGES, pageAt, source, titleOf } from '../courses/content'
import { en } from '../i18n/en'
import { Learn } from '../pages/Learn'

export function meta({ location }: MetaArgs) {
  const p = PAGES[pageAt(location.pathname)]
  const md = p ? source('en', p.course, p.lesson?.file) : ''
  // The first paragraph after the title describes the page
  const intro = md.split('\n\n').find(b => b.trim() && !b.startsWith('#') && !b.startsWith('```'))?.replace(/\*\*|\[|\]\([^)]*\)/g, '').trim()
  return [{ title: (p ? titleOf(md) + ' · ' : '') + 'Learn · Chord Map' }, { name: 'description', content: intro || en.landing.learnText }]
}

export default function LearnRoute() {
  return <Learn path={useLocation().pathname} />
}
