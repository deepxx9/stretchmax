import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// BASE_PATH lets the same build serve from a sub-path, e.g. GitHub Pages at /stretchmax/.
// https://vite.dev/config/
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  // The main chunk is mostly the 400-move dataset the home page needs anyway.
  build: { chunkSizeWarningLimit: 900 },
})
