import { reactRouter } from '@react-router/dev/vite'
import { defineConfig } from 'vite'
import pkg from './package.json' with { type: 'json' }

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(`v${pkg.version.split('.')[0]} · ${new Date().toISOString().slice(0, 10)}`),
  },
  // The React Router plugin builds the app; Vitest only runs plain modules
  plugins: process.env.VITEST ? [] : [reactRouter()],
})
