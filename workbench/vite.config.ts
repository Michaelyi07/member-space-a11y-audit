import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base is relative so the built app works on GitHub Pages project subpaths
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173, host: '127.0.0.1' },
});
