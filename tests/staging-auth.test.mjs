import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { after, before, test } from 'node:test';

const port = 44_000 + (process.pid % 1_000);
const username = 'staging-reviewer';
const password = 'generated-test-password-not-a-secret';
let server;

before(async () => {
  server = spawn(process.execPath, ['server.mjs'], {
    cwd: new URL('..', import.meta.url),
    env: {
      ...process.env,
      PORT: String(port),
      DATABASE_URL: '',
      NODE_ENV: 'test',
      BOCA_DEPLOYMENT_SCOPE: 'staging',
      IP_HASH_SALT: 'test-only-ip-hash-salt-at-least-32-characters',
      STAGING_BASIC_AUTH_USER: username,
      STAGING_BASIC_AUTH_PASSWORD: password,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('server start timeout')), 5_000);
    server.once('exit', (code) => reject(new Error(`server exited early (${code})`)));
    server.stdout.on('data', (chunk) => {
      if (!String(chunk).includes('[server] listening')) return;
      clearTimeout(timeout);
      resolve();
    });
  });
});

after(() => server?.kill('SIGTERM'));

const authorization = `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`;

test('staging health/readiness probes are the only unauthenticated routes', async () => {
  assert.equal((await fetch(`http://127.0.0.1:${port}/api/health`)).status, 200);
  assert.equal((await fetch(`http://127.0.0.1:${port}/api/ready`)).status, 503);

  for (const path of ['/', '/assets/anything.css', '/api/leads']) {
    const response = await fetch(`http://127.0.0.1:${port}${path}`);
    assert.equal(response.status, 401, path);
    assert.match(response.headers.get('www-authenticate') || '', /^Basic /);
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
    assert.equal(response.headers.get('vary'), 'Authorization');
  }
});

test('staging Basic Auth uses exact credentials and then applies normal route policy', async () => {
  const wrong = await fetch(`http://127.0.0.1:${port}/api/leads`, {
    headers: { authorization: 'Basic bm90OnRoZS1wYXNzd29yZA==' },
  });
  assert.equal(wrong.status, 401);

  const acceptedAuth = await fetch(`http://127.0.0.1:${port}/api/leads`, {
    method: 'POST',
    headers: { authorization, 'content-type': 'application/json' },
    body: '{}',
  });
  assert.equal(acceptedAuth.status, 503);
  assert.equal(acceptedAuth.headers.get('cache-control'), 'private, no-store');
  assert.equal(acceptedAuth.headers.get('vary'), 'Authorization');
  assert.equal(acceptedAuth.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive');
});

test('staging server fails startup when generated Basic Auth secrets are absent', async () => {
  const child = spawn(process.execPath, ['server.mjs'], {
    cwd: new URL('..', import.meta.url),
    env: {
      ...process.env,
      PORT: String(port + 1),
      NODE_ENV: 'test',
      BOCA_DEPLOYMENT_SCOPE: 'staging',
      IP_HASH_SALT: 'test-only-ip-hash-salt-at-least-32-characters',
      STAGING_BASIC_AUTH_USER: '',
      STAGING_BASIC_AUTH_PASSWORD: '',
    },
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  let stderr = '';
  child.stderr.on('data', (chunk) => { stderr += chunk; });
  const exitCode = await new Promise((resolve) => child.once('exit', resolve));
  assert.notEqual(exitCode, 0);
  assert.match(stderr, /Staging requires STAGING_BASIC_AUTH_USER/);
});

test('staging server fails startup when the IP hash salt is missing', async () => {
  const child = spawn(process.execPath, ['server.mjs'], {
    cwd: new URL('..', import.meta.url),
    env: {
      ...process.env,
      PORT: String(port + 2),
      NODE_ENV: 'test',
      BOCA_DEPLOYMENT_SCOPE: 'staging',
      IP_HASH_SALT: '',
      STAGING_BASIC_AUTH_USER: username,
      STAGING_BASIC_AUTH_PASSWORD: password,
    },
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  let stderr = '';
  child.stderr.on('data', (chunk) => { stderr += chunk; });
  const exitCode = await new Promise((resolve) => child.once('exit', resolve));
  assert.notEqual(exitCode, 0);
  assert.match(stderr, /IP_HASH_SALT of at least 32 characters/);
});
