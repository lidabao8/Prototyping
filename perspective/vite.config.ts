import { defineConfig } from 'vite';
// Relative base: the game is served from a subfolder on GitHub Pages.
export default defineConfig({ base: './', build: { outDir: 'dist', chunkSizeWarningLimit: 900 } });
