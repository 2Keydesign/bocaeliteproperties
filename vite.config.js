import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import { resolve, basename, extname } from 'node:path';
import {
  injectDeploymentHead,
  resolveDeploymentScope,
  validateDeployment,
} from './scripts/deployment-policy.mjs';

const deploymentScope = resolveDeploymentScope(process.env.BOCA_DEPLOYMENT_SCOPE);
validateDeployment(deploymentScope);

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
  define: {
    __BOCA_DEPLOYMENT_SCOPE__: JSON.stringify(deploymentScope),
  },
  plugins: [
    {
      name: 'boca-deployment-scope',
      enforce: 'pre',
      transformIndexHtml: {
        order: 'pre',
        handler: (html) => injectDeploymentHead(html, deploymentScope),
      },
    },
  ],
  build: {
    rollupOptions: { input: pages },
  },
});
