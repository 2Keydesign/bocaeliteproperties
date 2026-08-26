import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { createReadStream, readFileSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { dirname, extname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { Pool } from 'pg';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = resolve(ROOT, 'dist');
const PORT = Number.parseInt(process.env.PORT || '80', 10);
const MAX_BODY_BYTES = 32 * 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;

const runtimeScope = String(process.env.BOCA_DEPLOYMENT_SCOPE || 'staging').toLowerCase();
const ipHashSalt = process.env.IP_HASH_SALT?.trim() || '';
if (runtimeScope !== 'local' && ipHashSalt.length < 32) {
  throw new Error('Staging and production require an IP_HASH_SALT of at least 32 characters.');
}
let stagingAuthHash = null;
if (runtimeScope === 'staging') {
  const username = process.env.STAGING_BASIC_AUTH_USER || '';
  const password = process.env.STAGING_BASIC_AUTH_PASSWORD || '';
  if (!username || !password) {
    throw new Error(
      'Staging requires STAGING_BASIC_AUTH_USER and STAGING_BASIC_AUTH_PASSWORD.'
    );
  }
  if (/[:\r\n]/.test(username) || /[\r\n]/.test(password)) {
    throw new Error('Staging Basic Auth credentials contain unsupported characters.');
  }
  const expected = `Basic ${Buffer.from(`${username}:${password}`, 'utf8').toString('base64')}`;
  stagingAuthHash = createHash('sha256').update(expected).digest();
}

if (process.env.NODE_ENV === 'production') {
  const indexHtml = readFileSync(resolve(DIST, 'index.html'), 'utf8');
  const builtScope = indexHtml.match(
    /<meta\s+name=["']boca-deployment-scope["']\s+content=["'](local|staging|production)["']/i
  )?.[1]?.toLowerCase();
  if (!builtScope || builtScope !== runtimeScope) {
    throw new Error(
      `Deployment scope mismatch: image=${builtScope || 'missing'}, runtime=${runtimeScope}`
    );
  }
}

const databaseUrl = process.env.DATABASE_URL?.trim();
const pool = databaseUrl
  ? new Pool({
      connectionString: databaseUrl,
      max: Number.parseInt(process.env.DATABASE_POOL_MAX || '5', 10),
      ssl:
        process.env.DATABASE_SSL === 'require'
          ? { rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== '0' }
          : undefined,
    })
  : null;

let schemaPromise = null;
const rateBuckets = new Map();

const CREATE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS website_leads (
    id uuid PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    property_id text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    phone text,
    message text,
    consent boolean NOT NULL,
    source text NOT NULL DEFAULT 'bocaeliteproperties.com',
    ip_hash text,
    user_agent text,
    status text NOT NULL DEFAULT 'new'
  );
  CREATE INDEX IF NOT EXISTS website_leads_created_at_idx
    ON website_leads (created_at DESC);
  CREATE INDEX IF NOT EXISTS website_leads_status_idx
    ON website_leads (status);
`;

const json = (res, status, body) => {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': runtimeScope === 'staging' ? 'private, no-store' : 'no-store',
    ...(runtimeScope === 'staging' ? { vary: 'Authorization' } : {}),
    ...(runtimeScope === 'staging'
      ? { 'x-robots-tag': 'noindex, nofollow, noarchive' }
      : {}),
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
  });
  res.end(JSON.stringify(body));
};

function hasValidStagingAuth(req) {
  if (!stagingAuthHash) return true;
  const actualHash = createHash('sha256')
    .update(String(req.headers.authorization || ''))
    .digest();
  return timingSafeEqual(actualHash, stagingAuthHash);
}

function requireStagingAuth(req, res) {
  if (hasValidStagingAuth(req)) return false;
  res.writeHead(401, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'private, no-store',
    vary: 'Authorization',
    'x-robots-tag': 'noindex, nofollow, noarchive',
    'www-authenticate': 'Basic realm="Boca Elite staging", charset="UTF-8"',
    'x-content-type-options': 'nosniff',
  });
  res.end(JSON.stringify({ error: 'Authentication required.' }));
  return true;
}

async function readyPool() {
  if (!pool) return null;
  schemaPromise ||= pool.query(CREATE_SCHEMA).catch((error) => {
    schemaPromise = null;
    throw error;
  });
  await schemaPromise;
  return pool;
}

function clientIp(req) {
  if (process.env.TRUST_PROXY === '1') {
    // This deployment has exactly one trusted edge proxy (Traefik). Use the
    // right-most hop that Traefik appends, never a caller-supplied left-most
    // value, so spoofed X-Forwarded-For entries cannot bypass rate limiting.
    const forwarded = req.headers['x-forwarded-for']?.split(',').at(-1)?.trim();
    if (forwarded) return forwarded;
  }
  return req.socket.remoteAddress || 'unknown';
}

function rateLimited(ip) {
  const now = Date.now();
  const recent = (rateBuckets.get(ip) || []).filter((time) => now - time < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    rateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  if (rateBuckets.size > 5_000) {
    for (const [key, entries] of rateBuckets) {
      if (!entries.some((time) => now - time < RATE_WINDOW_MS)) rateBuckets.delete(key);
    }
  }
  return false;
}

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error('Request is too large.'), { status: 413 });
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw Object.assign(new Error('Invalid JSON request.'), { status: 400 });
  }
}

const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

function validateLead(input) {
  const lead = {
    propertyId: clean(input.property_id, 80) || 'general',
    name: clean(input.name, 120),
    email: clean(input.email, 254).toLowerCase(),
    phone: clean(input.phone, 64),
    message: clean(input.message, 4_000),
    consent: input.consent === true,
    website: clean(input.website, 200),
  };

  if (lead.website) return { error: 'Unable to submit this request.' };
  if (!/^[a-z0-9-]{1,80}$/.test(lead.propertyId)) return { error: 'Invalid property selection.' };
  if (lead.name.length < 2) return { error: 'Please enter your full name.' };
  if (!/^\S+@\S+\.\S+$/.test(lead.email)) return { error: 'Please enter a valid email address.' };
  if (!lead.consent) return { error: 'Please confirm that we may respond to your enquiry.' };
  return { lead };
}

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);

async function notifyTelegram(lead, id) {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return;

  const initials = lead.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((part) => part[0]?.toUpperCase())
    .join('.');
  const text = [
    '<b>New Boca Elite viewing request</b>',
    `ID: <code>${escapeHtml(id)}</code>`,
    `Property: ${escapeHtml(lead.propertyId)}`,
    initials ? `Contact initials: ${escapeHtml(initials)}` : null,
    `Created: ${escapeHtml(new Date().toISOString())}`,
    'Contact details remain in the protected lead database.',
  ]
    .filter(Boolean)
    .join('\n');

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) throw new Error(`telegram_${response.status}`);
}

async function handleLead(req, res) {
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    return json(res, 415, { error: 'Content-Type must be application/json.' });
  }
  const origin = req.headers.origin;
  if (origin) {
    let originHost;
    try {
      originHost = new URL(origin).host;
    } catch {
      return json(res, 403, { error: 'Cross-origin requests are not accepted.' });
    }
    if (!req.headers.host || originHost !== req.headers.host) {
      return json(res, 403, { error: 'Cross-origin requests are not accepted.' });
    }
  }

  const ip = clientIp(req);
  if (rateLimited(ip)) return json(res, 429, { error: 'Too many requests. Please try again later.' });
  if (!pool) return json(res, 503, { error: 'The enquiry service is not configured yet.' });

  let input;
  try {
    input = await readJson(req);
  } catch (error) {
    return json(res, error.status || 400, { error: error.message });
  }

  const result = validateLead(input);
  if (result.error) return json(res, 400, { error: result.error });

  const id = randomUUID();
  const userAgent = clean(req.headers['user-agent'], 500);
  const ipHash = ipHashSalt
    ? createHash('sha256').update(`${ipHashSalt}:${ip}`).digest('hex')
    : null;

  try {
    const db = await readyPool();
    await db.query(
      `INSERT INTO website_leads
        (id, property_id, name, email, phone, message, consent, ip_hash, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        id,
        result.lead.propertyId,
        result.lead.name,
        result.lead.email,
        result.lead.phone || null,
        result.lead.message || null,
        result.lead.consent,
        ipHash,
        userAgent || null,
      ]
    );
  } catch (error) {
    console.error('[leads] database_unavailable', error.code || error.name);
    return json(res, 503, { error: 'The enquiry service is temporarily unavailable.' });
  }

  try {
    await notifyTelegram(result.lead, id);
  } catch (error) {
    // The durable database record is authoritative; notification failure must
    // not make the visitor resubmit and create a duplicate lead.
    console.error('[leads] telegram_notification_failed', error.message);
  }

  return json(res, 201, { accepted: true, request_id: id });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.sog': 'application/octet-stream',
};

function insideDist(path) {
  const rel = relative(DIST, path);
  return rel === '' || (!rel.startsWith(`..${sep}`) && rel !== '..' && !rel.startsWith('/'));
}

async function existingFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (decoded.includes('\0')) return null;

  const relativePath = decoded.replace(/^\/+/, '') || 'index.html';
  const base = resolve(DIST, relativePath);
  if (!insideDist(base)) return null;
  const candidates = extname(base) ? [base] : [base, `${base}.html`, resolve(base, 'index.html')];

  for (const candidate of candidates) {
    if (!insideDist(candidate)) continue;
    try {
      const info = await stat(candidate);
      if (info.isFile()) return { path: candidate, size: info.size };
    } catch {
      // Try the next non-SPA candidate.
    }
  }
  return null;
}

async function serveStatic(req, res, url) {
  let file = await existingFile(url.pathname);
  let status = 200;
  if (!file) {
    file = await existingFile('/404.html');
    status = 404;
  }
  if (!file) return json(res, 404, { error: 'Not found' });

  const extension = extname(file.path).toLowerCase();
  const headers = {
    'content-type': MIME[extension] || 'application/octet-stream',
    'content-length': file.size,
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'SAMEORIGIN',
    'referrer-policy': 'strict-origin-when-cross-origin',
  };

  if (url.pathname.startsWith('/assets/manifests/')) {
    headers['cache-control'] = 'public, max-age=300, must-revalidate';
  } else if (/\/assets\/[^/]+-[A-Za-z0-9_-]{8,}\.(js|css)$/.test(url.pathname)) {
    headers['cache-control'] = 'public, max-age=31536000, immutable';
  } else if (/\.(webp|png|jpe?g|woff2|sog)$/i.test(url.pathname)) {
    headers['cache-control'] = 'public, max-age=2592000';
  } else {
    headers['cache-control'] = 'public, max-age=300';
  }

  // Password-protected staging responses must never be stored by a shared
  // proxy/CDN under a URL that another reviewer could request unauthenticated.
  if (runtimeScope === 'staging') {
    headers['cache-control'] = 'private, no-store';
    headers.vary = 'Authorization';
    headers['x-robots-tag'] = 'noindex, nofollow, noarchive';
  }

  res.writeHead(status, headers);
  if (req.method === 'HEAD') return res.end();
  createReadStream(file.path).pipe(res);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  const isHealthProbe = url.pathname === '/api/health' || url.pathname === '/api/ready';
  if (!isHealthProbe && requireStagingAuth(req, res)) return;

  if (url.pathname === '/api/health' && req.method === 'GET') {
    return json(res, 200, {
      status: 'ok',
      process: 'ready',
      database: pool ? 'configured' : 'not_configured',
    });
  }

  if (url.pathname === '/api/ready' && req.method === 'GET') {
    if (!pool) return json(res, 503, { status: 'degraded', database: 'not_configured' });
    try {
      await readyPool();
      await pool.query('SELECT 1');
      return json(res, 200, { status: 'ok', database: 'ready' });
    } catch (error) {
      console.error('[ready] database_unavailable', error.code || error.name);
      return json(res, 503, { status: 'degraded', database: 'unavailable' });
    }
  }

  if (url.pathname === '/api/leads') {
    if (req.method !== 'POST') {
      res.setHeader('allow', 'POST');
      return json(res, 405, { error: 'Method not allowed' });
    }
    return handleLead(req, res);
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Method not allowed' });
  return serveStatic(req, res, url);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[server] listening on :${PORT}; leads database ${pool ? 'configured' : 'not configured'}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    server.close();
    await pool?.end();
    process.exit(0);
  });
}
