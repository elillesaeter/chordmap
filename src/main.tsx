import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { I18n, LANGUAGES, saveLang, savedLang, type Lang } from './i18n'
import { Explorer } from './pages/Explorer'
import './styles.css'

registerSW({ immediate: true })
// The pre-React service worker kept its files in "chordmap-vN" caches; Workbox doesn't know them.
caches?.keys().then(keys => keys.filter(k => k.startsWith('chordmap-')).forEach(k => caches.delete(k)))

function Root() {
  const [lang, set] = useState(savedLang)
  const setLang = (l: Lang) => { set(l); saveLang(l) }
  document.documentElement.lang = lang
  return <I18n.Provider value={{ t: LANGUAGES[lang], lang, setLang }}><Explorer /></I18n.Provider>
}

createRoot(document.getElementById('root')!).render(<StrictMode><Root /></StrictMode>)
