/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages serves the site from /wuwa-optimizer/
export default defineConfig({
  base: process.env.VITE_BASE ?? '/wuwa-optimizer/',
  plugins: [react(), tailwindcss()],
  // one fixed port: Google sign-in only accepts the origins registered on the OAuth client (http://localhost:5173)
  server: { port: 5173, strictPort: true },
  test: { environment: 'node', exclude: ['**/node_modules/**', '.claude/**'] },
});
