import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative so the build works under any GitHub Pages subpath without knowing the repo name.
  base: './',
  // A real directory entry lets GitHub Pages serve direct links without a router fallback.
  build: { rolldownOptions: { input: ['index.html', 'weapons/index.html', 'quests/index.html'] } },
  plugins: [react(), tailwindcss()],
})
