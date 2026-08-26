import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { after, before, test } from 'node:test';

const port = 43_000 + (process.pid % 1_000);
let server;

before(async () => {
  server = spawn(process.execPath, ['server.mjs'], {
    cwd: new URL('..', import.meta.url),
    env: {
      ...process.env,
      PORT: String(port),
      DATABASE_URL: '',
      BOCA_DEPLOYMENT_SCOPE: 'local',
      NODE_ENV: 'test',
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

after(() => {
  server?.kill('SIGTERM');
});

test('liveness stays healthy while DB-dependent readiness fails closed', async () => {
  const health = await fetch(`http://127.0.0.1:${port}/api/health`);
  const ready = await fetch(`http://127.0.0.1:${port}/api/ready`);

  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), {
    status: 'ok',
    process: 'ready',
    database: 'not_configured',
  });
  assert.equal(ready.status, 503);
});

test('lead creation cannot claim success without Postgres', async () => {
  const response = await fetch(`http://127.0.0.1:${port}/api/leads`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      property_id: 'meridian-house',
      name: 'Test User',
      email: 'test@example.com',
      consent: true,
      website: '',
    }),
  });

  assert.equal(response.status, 503);
  assert.equal((await response.json()).error, 'The enquiry service is not configured yet.');
});

test('lead API rejects cross-origin and non-JSON submissions before processing', async () => {
  const crossOrigin = await fetch(`http://127.0.0.1:${port}/api/leads`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://attacker.example' },
    body: '{}',
  });
  assert.equal(crossOrigin.status, 403);

  const formPost = await fetch(`http://127.0.0.1:${port}/api/leads`, {
    method: 'POST',
    headers: { 'content-type': 'text/plain' },
    body: '{}',
  });
  assert.equal(formPost.status, 415);
});
