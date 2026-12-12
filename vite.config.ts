import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Strict CSP for the packaged app only (the dev server needs an inline React Refresh preamble).
const csp: Plugin = {
  name: 'inject-csp',
  apply: 'build',
  transformIndexHtml(html) {
    return html.replace(
      '<meta charset="UTF-8" />',
      `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; script-src 'self'" />`,
    );
  },
};

// base './' so the built index.html works from file:// inside Electron
export default defineConfig({
  plugins: [react(), csp],
  base: './',
  build: { outDir: 'dist', chunkSizeWarningLimit: 4000 },
  server: { port: 5173, strictPort: false },
});
