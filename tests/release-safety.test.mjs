import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { test } from 'node:test';

const source = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('Docker defaults to DB readiness and excludes local/private working data', async () => {
  const [dockerfile, ignore] = await Promise.all([source('Dockerfile'), source('.dockerignore')]);
  assert.match(dockerfile, /BOCA_HEALTHCHECK_PATH=\/api\/ready/);
  assert.match(dockerfile, /\$\{BOCA_HEALTHCHECK_PATH:-\/api\/ready\}/);

  for (const pattern of [
    '.env*',
    '.claude/',
    '.stfolder/',
    '.stignore',
    'Screenshot*.png',
    'raw-source/',
    'private-media/',
    '.worktrees/',
  ]) {
    assert.ok(ignore.includes(pattern), `missing Docker ignore pattern: ${pattern}`);
  }
});

test('Coolify staging compose uses generated secrets and keeps Postgres private', async () => {
  const compose = await source('docker-compose.staging.yml');
  for (const variable of [
    'SERVICE_USER_PG2',
    'SERVICE_PASSWORD_64_PG2',
    'SERVICE_HEX_64_IPHASH2',
    'SERVICE_USER_STAGE2',
    'SERVICE_PASSWORD_64_STAGE2',
  ]) {
    assert.ok(compose.includes(`\${${variable}}`), `missing Coolify magic variable: ${variable}`);
  }
  assert.match(compose, /BOCA_DEPLOYMENT_SCOPE: staging/);
  assert.match(compose, /test: \["CMD-SHELL", "wget -qO- http:\/\/127\.0\.0\.1\/api\/ready/);
  const postgresBlock = compose.split(/\n  postgres:\n/)[1];
  assert.ok(postgresBlock);
  assert.doesNotMatch(postgresBlock, /\n    ports:/);
});

test('staging static responses cannot be stored in a shared cache', async () => {
  const server = await source('server.mjs');
  assert.match(
    server,
    /if \(runtimeScope === 'staging'\) \{\s*headers\['cache-control'\] = 'private, no-store';\s*headers\.vary = 'Authorization';\s*headers\['x-robots-tag'\] = 'noindex, nofollow, noarchive';/s
  );
});

test('single trusted proxy mode ignores caller-controlled left-most forwarded hops', async () => {
  const server = await source('server.mjs');
  assert.match(server, /\['x-forwarded-for'\]\?\.split\(','\)\.at\(-1\)/);
  assert.doesNotMatch(server, /\['x-forwarded-for'\]\?\.split\(','\)\[0\]/);
});

test('all property sources use the neutral public image namespace', async () => {
  const files = [
    'index.html',
    'src/data/properties.js',
    'src/data/property-experiences.js',
    'src/js/gallery-data.js',
  ];
  for (const file of files) {
    const text = await source(file);
    assert.match(text, /assets\/images\/meridian-house/);
  }

  await access(new URL('../public/assets/images/meridian-house/hero-dusk-exterior.webp', import.meta.url));
});
