import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Set VITE_BASE in CI (e.g. '/smart-lost-and-found/' for GitHub Pages project site).
// Defaults to './' so builds work cleanly on GitHub Pages, Netlify, and Vercel.
const base = process.env.VITE_BASE || './';

export default defineConfig({
  base,
  plugins: [react()],
  test: {
    environment: 'node',
    globals: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
