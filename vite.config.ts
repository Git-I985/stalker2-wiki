import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative so the build works under any GitHub Pages subpath without knowing the repo name.
  base: './',
  plugins: [react(), tailwindcss()],
})
