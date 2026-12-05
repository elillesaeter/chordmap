// Builds the service worker after React Router has written every pre-rendered page,
// so all of them are cached for offline use. Runs as the last step of `npm run build`.
import { copyFileSync } from 'node:fs'
import { generateSW } from 'workbox-build'

const dir = 'build/client'
// Unknown paths get the SPA shell (served by Cloudflare as the 404 page), which renders "not found" in the browser
copyFileSync(`${dir}/__spa-fallback.html`, `${dir}/404.html`)

const { count, size, warnings } = await generateSW({
  globDirectory: dir,
  swDest: `${dir}/sw.js`,
  globPatterns: ['**/*.{js,css,html,png,svg,webmanifest}'],
  globIgnores: ['__spa-fallback.html'],
  // Pages live at /learn/x/index.html but are visited as /learn/x (Cloudflare drops the trailing slash)
  manifestTransforms: [async entries => ({
    manifest: entries.map(e => ({ ...e, url: '/' + e.url.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '') })),
    warnings: [],
  })],
  navigateFallback: '/404',
  inlineWorkboxRuntime: true,
  skipWaiting: true,
  clientsClaim: true,
  cleanupOutdatedCaches: true,
  runtimeCaching: [{
    urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
    handler: 'StaleWhileRevalidate',
    options: { cacheName: 'google-fonts', cacheableResponse: { statuses: [0, 200] } },
  }],
})
warnings.forEach(w => console.warn(w))
console.log(`sw.js: ${count} files precached (${(size / 1024).toFixed(0)} KiB)`)
