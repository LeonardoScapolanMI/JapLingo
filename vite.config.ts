import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

// https://vite.dev/config/
const base = '/JapLingo/'

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'JapLingo',
        short_name: 'JapLingo',
        description: 'Personal Japanese vocabulary and kanji review app',
        lang: 'en',
        start_url: base,
        theme_color: '#bc002d',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          {
            src: `${base}favicon.svg`,
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
      },
    }),
  ],
})
