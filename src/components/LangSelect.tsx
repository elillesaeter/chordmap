import { LANGUAGES, useLang, type Lang } from '../i18n'

export function LangSelect() {
  const { t, lang, setLang } = useLang()
  return (
    <select className="langsel" aria-label={t.language} value={lang} onChange={e => setLang(e.target.value as Lang)}>
      {(Object.keys(LANGUAGES) as Lang[]).map(l => <option key={l} value={l}>{LANGUAGES[l].langName}</option>)}
    </select>
  )
}
