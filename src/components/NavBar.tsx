/** Top bar on every page: the main sections and the language */
import { useT } from '../i18n'
import { Link, useLocation } from 'react-router'
import { LangSelect } from './LangSelect'

export function NavBar() {
  const t = useT(), path = useLocation().pathname
  const items: [string, string, boolean][] = [
    ['/', t.learn.home, path === '/'],
    ['/explorer', t.landing.explorerTitle, path === '/explorer'],
    ['/learn', t.landing.learnTitle, path.startsWith('/learn')],
  ]
  return (
    <nav className="nav">
      {items.map(([to, label, on]) => <Link key={to} to={to} aria-current={on ? 'page' : undefined}>{label}</Link>)}
      <LangSelect />
    </nav>
  )
}
