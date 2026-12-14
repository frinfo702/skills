import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Builds the hero demo into ../assets as one JS and one CSS file, so the page
// in docs/ stays static: no build is needed to serve it, only to change it.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '../assets',
    emptyOutDir: true,
    rollupOptions: {
      input: 'src/main.tsx',
      output: {
        entryFileNames: 'demo.js',
        assetFileNames: (a) => (a.names?.[0]?.endsWith('.css') ? 'demo.css' : '[name][extname]'),
      },
    },
  },
})
