import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import { resolve, basename, extname } from 'node:path';

/**
 * Multi-page build. Every .html file at the project root becomes an entry point,
 * including the per-listing pages emitted by scripts/gen-property-pages.mjs
 * (which runs from the `dev` / `build` npm scripts, before vite starts).
 */
const pages = readdirSync(process.cwd())
  .filter((f) => extname(f) === '.html')
  .reduce((acc, f) => {
    acc[basename(f, '.html')] = resolve(process.cwd(), f);
    return acc;
  }, {});

export default defineConfig({
  appType: 'mpa',
  build: {
    rollupOptions: { input: pages },
  },
});
