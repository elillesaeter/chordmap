import { Link } from 'react-router'
import { useT } from '../i18n'

export default function NotFound() {
  const t = useT()
  return <div className="landing"><p className="lede">{t.learn.notFound}</p><p><Link to="/">{t.learn.home}</Link></p></div>
}
