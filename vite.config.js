import { defineConfig } from 'vite'

export default defineConfig({
  base: '/portfolio/',
  build: { chunkSizeWarningLimit: 900 }, // Three.js
})
