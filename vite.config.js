import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import grid from './api/grid.js';

function serveGridFeed(server) {
  server.middlewares.use('/api/grid', grid);
}

export default defineConfig({
  plugins: [{
    name: 'local-grid-feed',
    configureServer: serveGridFeed,
    configurePreviewServer: serveGridFeed,
  }],
  build: {
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        resume: fileURLToPath(new URL('./resume.html', import.meta.url)),
      },
    },
  },
});
