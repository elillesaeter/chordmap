/** Top bar: home, the main sections and the language. Phones use the Explorer's own tab bar instead. */
import { Link, useLocation } from 'react-router'
import { useT } from '../i18n'
import { LangSelect } from './LangSelect'

export function NavBar() {
  const t = useT(), path = useLocation().pathname
  const items: [string, string, boolean][] = [
    ['/explorer', t.landing.explorerTitle, path.startsWith('/explorer')],
    ['/learn', t.landing.learnTitle, path.startsWith('/learn')],
  ]
  return (
    <nav className={'nav' + (path.startsWith('/explorer') ? ' hide-phone' : '') + (path.startsWith('/learn') ? ' hide-phone-learn' : '')} aria-label="Main">
      <Link to="/" className="brand">{t.brand.title}</Link>
      {items.map(([to, label, on]) => <Link key={to} to={to} className="item" aria-current={on ? 'page' : undefined}>{label}</Link>)}
      <label className="langlbl"><span>{t.language}</span><LangSelect /></label>
    </nav>
  )
}
