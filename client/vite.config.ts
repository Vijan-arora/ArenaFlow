/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/** Dev proxy target: the local API server. */
const API_PROXY_TARGET = 'http://localhost:8080';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'precache-shell',
      apply: 'build',
      enforce: 'post',
      generateBundle(_options, bundle) {
        const files = Object.keys(bundle)
          .filter((f) => f === 'index.html' || /\.(js|css)$/.test(f))
          .map((f) => '/' + f);
        const source = readFileSync(new URL('./sw-template.js', import.meta.url), 'utf8');
        const version = createHash('sha256')
          .update(
            JSON.stringify(files) +
              source +
              readFileSync(new URL('./index.html', import.meta.url), 'utf8'),
          )
          .digest('hex');
        this.emitFile({
          type: 'asset',
          fileName: 'sw.js',
          source:
            'const ASSETS=' +
            JSON.stringify(files) +
            ', CACHE="arenaflow-shell-' +
            version +
            '";\n' +
            source,
        });
      },
    },
  ],
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        // Split the router/runtime vendor bundle from app code so the initial
        // route ships less JavaScript.
        manualChunks: {
          validation: ['zod'],
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
  server: {
    proxy: {
      '/api': API_PROXY_TARGET,
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    css: false,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // main.tsx is the DOM bootstrap; api-types.ts holds only type
      // declarations (no executable code to cover).
      exclude: ['src/main.tsx', 'src/lib/api-types.ts', 'src/vite-env.d.ts'],
      thresholds: {
        lines: 95,
        functions: 95,
        branches: 95,
        statements: 95,
      },
    },
  },
});
