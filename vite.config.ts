import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const rootDir = import.meta.dirname;

export default defineConfig(() => {
  return {
    base: '/',
    build: {
      outDir: 'build',
      emptyOutDir: true,
    },
    plugins: [
      react(),
      tailwindcss(),
      // Mirrors the clean Vite production bundle from build/ (Liara React platform)
      // to dist/ (standard Vite / preview compatibility).
      {
        name: 'sync-build-and-dist-outputs',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const buildDir = path.resolve(rootDir, 'build');
          const distDir = path.resolve(rootDir, 'dist');
          if (fs.existsSync(buildDir)) {
            fs.rmSync(distDir, {recursive: true, force: true});
            fs.cpSync(buildDir, distDir, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(rootDir, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
