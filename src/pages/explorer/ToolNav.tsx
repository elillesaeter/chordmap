/** Switching between the Explorer tools: a segmented bar on desktop, a tab bar on phones */
import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { useT } from '../../i18n'

const svg = (d: ReactNode) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
const ICONS = {
  neck: svg(<path d="M6 3v18M10 3v18M14 3v18M18 3v18M4 7h16M4 12h16M4 17h16" />),
  map: svg(<><circle cx="12" cy="5" r="2.5" /><circle cx="5" cy="17" r="2.5" /><circle cx="19" cy="17" r="2.5" /><path d="M11 7.2L6.3 14.8M13 7.2l4.7 7.6M7.5 17h9" /></>),
  chords: svg(<><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 3v18M14 3v18M5 8h14" /></>),
  jam: svg(<><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></>),
  learn: svg(<><path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z" /><path d="M4 19V5" /></>),
}
const TOOLS = [['neck', '/explorer'], ['map', '/explorer/map'], ['chords', '/explorer/chords'], ['jam', '/explorer/jam']] as const

export function ToolNav() {
  const t = useT()
  return (
    <nav className="tools" aria-label={t.explorer.toolsLabel}>
      {TOOLS.map(([id, to]) => <NavLink key={id} to={to} end className="toollink">{ICONS[id]}{t.explorer.tools[id]}</NavLink>)}
    </nav>
  )
}

export function ToolTabs() {
  const t = useT()
  return (
    <nav className="tabbar" aria-label={t.explorer.toolsLabel}>
      {TOOLS.map(([id, to]) => <NavLink key={id} to={to} end className="tab">{ICONS[id]}{t.explorer.tools[id]}</NavLink>)}
      <NavLink to="/learn" className="tab">{ICONS.learn}{t.landing.learnTitle}</NavLink>
    </nav>
  )
}
