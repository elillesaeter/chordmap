import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { Explorer } from './pages/Explorer'
import './styles.css'

registerSW({ immediate: true })
// The pre-React service worker kept its files in "chordmap-vN" caches; Workbox doesn't know them.
caches?.keys().then(keys => keys.filter(k => k.startsWith('chordmap-')).forEach(k => caches.delete(k)))

createRoot(document.getElementById('root')!).render(<StrictMode><Explorer /></StrictMode>)
