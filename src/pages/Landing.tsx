import { useT } from '../i18n'
import { Link } from 'react-router'

export function Landing() {
  const t = useT()
  return (
    <div className="landing">
      <header className="brand">
        <h1>{t.brand.title}</h1>
        <p className="lede">{t.landing.tagline}</p>
        <p className="ver">{__APP_VERSION__}</p>
      </header>
      <div className="doors">
        <Link to="/explorer" className="panel door">
          <h2>{t.landing.explorerTitle}</h2>
          <p>{t.landing.explorerText}</p>
        </Link>
        <Link to="/learn" className="panel door">
          <h2>{t.landing.learnTitle}</h2>
          <p>{t.landing.learnText}</p>
        </Link>
      </div>
    </div>
  )
}
