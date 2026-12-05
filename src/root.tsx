import { useEffect, useState, type ReactNode } from 'react'
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router'
import { NavBar } from './components/NavBar'
import { I18n, LANGUAGES, saveLang, savedLang, type Lang } from './i18n'
import './styles.css'

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#edf0f3" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#0e131a" media="(prefers-color-scheme: dark)" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Music&text=%F0%9D%84%9E%E2%99%AF%E2%99%AD&display=block" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&display=swap" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

/** Register the service worker; reload once when a new version takes over, so a deploy shows up right away */
function useServiceWorker() {
  useEffect(() => {
    if (!('serviceWorker' in navigator) || import.meta.env.DEV) return
    const hadController = !!navigator.serviceWorker.controller
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) location.reload() })
    navigator.serviceWorker.register('/sw.js')
    // The pre-React service worker kept its files in "chordmap-vN" caches
    caches?.keys().then(keys => keys.filter(k => k.startsWith('chordmap-')).forEach(k => caches.delete(k)))
  }, [])
}

export default function App() {
  // Pages are pre-rendered in English; the saved language is applied once the page is running
  const [lang, set] = useState<Lang>('en')
  useEffect(() => set(savedLang()), [])
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  useServiceWorker()
  const setLang = (l: Lang) => { set(l); saveLang(l) }
  return (
    <I18n.Provider value={{ t: LANGUAGES[lang], lang, setLang }}>
      <NavBar />
      <Outlet />
    </I18n.Provider>
  )
}
