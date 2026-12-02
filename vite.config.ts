import { defineConfig } from 'vite';

// Сайт живёт в корне своего домена (kalknalog.ru), поэтому base = '/'.
// Если однажды понадобится подпуть вида /<repo>/, поменять здесь и всё.
export default defineConfig({
  base: '/',
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
