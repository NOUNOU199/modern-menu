import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, gzip } from 'node:zlib';
import { build, context } from 'esbuild';
import QRCode from 'qrcode';
import { buildOptions } from '../scripts/build.js';
import { createStore, capabilities, AppError, demoAccounts, demoPassword } from './store.js';
import { createSpaces, isSpace, newSpace } from './spaces.js';

// The public demo is safe to expose: each visitor gets a separate restaurant and there is no shared password.
const publicDemo = process.env.MODERN_MENU_PUBLIC_DEMO === '1';
const demo = publicDemo || process.argv.includes('--demo');
const previewId = demo && !publicDemo ? createHash('sha256').update(import.meta.url).digest('hex') : undefined;
const host = process.env.MODERN_MENU_HOST ?? '127.0.0.1';
const port = Number(process.env.MODERN_MENU_PORT ?? process.env.PORT ?? 4173);
const hostedDomain = process.env.RAILWAY_PUBLIC_DOMAIN;
const publicOrigin = new URL(process.env.MODERN_MENU_PUBLIC_URL ?? process.env.RENDER_EXTERNAL_URL
  ?? (hostedDomain ? 'https://' + hostedDomain : 'http://localhost:' + port)).origin;
const secure = publicOrigin.startsWith('https:');
const loopback = ['127.0.0.1', 'localhost', '::1'].includes(host);
if (demo && !publicDemo && !loopback) throw new Error('Demo accounts are available on loopback only.');
if (publicDemo && !loopback && !secure) throw new Error('Set MODERN_MENU_PUBLIC_URL to the public HTTPS address.');
// Only name a header here when the host's own proxy always sets it. Visitors can forge any other one.
const addressHeader = process.env.MODERN_MENU_CLIENT_IP_HEADER?.toLowerCase();

const spaces = publicDemo ? createSpaces({ dir: resolve(process.env.MODERN_MENU_DEMO_DIR ?? 'data/spaces') }) : null;
const mainStore = publicDemo ? null : createStore({
  filename: resolve(process.env.MODERN_MENU_DB ?? (demo ? 'data/demo.sqlite' : 'data/modern-menu.sqlite')),
  demo, managerEmail: process.env.MODERN_MENU_MANAGER_EMAIL, managerPassword: process.env.MODERN_MENU_MANAGER_PASSWORD
});
const cookieName = 'modern_menu_session';
const cookies = 'Path=/; HttpOnly; SameSite=Strict' + (secure ? '; Secure' : '');
const spaceCookie = 'modern_menu_demo';
// Lax, so a link opened from a message keeps the visitor's restaurant.
const spaceCookieFor = id => spaceCookie + '=' + id + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400' + (secure ? '; Secure' : '');
const sessionCookieFor = token => cookieName + '=' + token + '; ' + cookies + '; Max-Age=43200';
const rate = new Map();

function limit(key, max) {
  const now = Date.now();
  if (rate.size > 1000) for (const [id, value] of rate) if (value.reset <= now) rate.delete(id);
  const entry = rate.get(key);
  if (!entry || entry.reset <= now) {
    rate.set(key, { count: 1, reset: now + 60000 });
  } else if (entry.count >= max) {
    throw new AppError(429, 'Réessayez dans un instant.');
  } else {
    entry.count++;
  }
}

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

async function body(req, maxSize = 65536) {
  if (!req.headers['content-type']?.startsWith('application/json')) throw new AppError(415, 'Requête JSON attendue.');
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxSize) throw new AppError(413, 'Requête trop volumineuse.');
    chunks.push(chunk);
  }
  let value;
  try { value = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new AppError(400, 'Requête invalide.'); }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new AppError(400, 'Requête invalide.');
  return value;
}

function session(req) {
  return req.headers.cookie?.match(new RegExp('(?:^|;\\s*)' + cookieName + '=([a-f0-9]{48})(?:;|$)'))?.[1];
}

const spaceOf = req => req.headers.cookie?.match(new RegExp('(?:^|;\\s*)' + spaceCookie + '=([a-f0-9]{20})(?:;|$)'))?.[1];

// A table link or an invitation link chooses the restaurant, then the visitor's own cookie, then a new one.
function chooseSpace(req, url) {
  const wanted = [url.searchParams.get('demo'), url.searchParams.get('table')?.match(/^([a-f0-9]{20})[a-f0-9]{4}$/)?.[1]].find(isSpace);
  return wanted ?? (url.searchParams.get('demo') === 'new' ? undefined : spaceOf(req)) ?? newSpace();
}

function requireUser(store, req, permission) {
  const user = store.userFor(session(req));
  if (!user) throw new AppError(401, 'Connectez-vous pour continuer.');
  if (permission && !capabilities(user.role)[permission]) throw new AppError(403, 'Cette action exige un autre rôle.');
  return user;
}

async function png(res, value) {
  const output = await QRCode.toBuffer(value, { type: 'png', width: 420, margin: 4, errorCorrectionLevel: 'M' });
  res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'no-store' });
  res.end(output);
}

async function api(req, res, url) {
  const path = url.pathname;
  const method = req.method;
  const address = addressHeader && req.headers[addressHeader] || req.socket.remoteAddress;
  if (method === 'POST' && req.headers.origin) {
    const trustedOrigins = new Set([publicOrigin, ...(secure ? [] : ['http://localhost:' + port, 'http://127.0.0.1:' + port])]);
    if (!trustedOrigins.has(req.headers.origin)) throw new AppError(403, 'Origine de la requête refusée.');
  }
  const space = publicDemo ? spaceOf(req) : undefined;
  if (publicDemo) {
    // Mobile networks share addresses between many phones, so these limits stay generous.
    limit('api:' + address, 900);
    if (method === 'POST') limit('write:' + address, 240);
  }
  const store = mainStore ?? spaces.get(space, () => limit('space:' + address, 20));
  if (method === 'GET' && path === '/api/menu') return json(res, 200, store.menu(url.searchParams.get('table')));
  const photo = path.match(/^\/api\/menu\/photos\/([a-f0-9]{64})$/);
  if (method === 'GET' && photo) {
    const jpeg = store.photo(photo[1]);
    if (!jpeg) throw new AppError(404, 'Photo introuvable.');
    res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' });
    return res.end(jpeg);
  }
  if (method === 'POST' && path === '/api/tickets') {
    limit('ticket:' + address, 60);
    return json(res, 201, store.createTicket(await body(req)));
  }
  const ticket = path.match(/^\/api\/tickets\/([a-f0-9]{48})(?:\/(qr|invalidate))?$/);
  if (ticket && method === 'GET') {
    const data = store.ticket(ticket[1]);
    if (ticket[2] === 'qr') return png(res, 'STF-T:' + ticket[1]);
    if (!ticket[2]) return json(res, 200, data);
  }
  if (ticket?.[2] === 'invalidate' && method === 'POST') return json(res, 200, store.invalidateTicket(ticket[1]));

  if (path === '/api/session' && method === 'GET') {
    const user = store.userFor(session(req));
    return json(res, 200, { user: user ?? null, previewId, demo: publicDemo ? { public: true, space, accounts: demoAccounts }
      : demo ? { accounts: demoAccounts, password: demoPassword } : undefined });
  }
  if (path === '/api/login' && method === 'POST') {
    limit('login:' + address, 24);
    const input = await body(req);
    const { token } = publicDemo && input.password === undefined ? store.signInDemo(input.email) : store.signIn(input.email, input.password);
    res.setHeader('Set-Cookie', sessionCookieFor(token));
    return json(res, 200, { user: store.userFor(token) });
  }
  if (path === '/api/logout' && method === 'POST') {
    store.signOut(session(req));
    res.setHeader('Set-Cookie', cookieName + '=; ' + cookies + '; Max-Age=0');
    return json(res, 200, { ok: true });
  }

  if (path === '/api/overview' && method === 'GET') return json(res, 200, store.overview(requireUser(store, req)));
  if (path === '/api/scan' && method === 'POST') {
    const user = requireUser(store, req);
    if (user.role === 'kitchen') throw new AppError(403, 'Le scan est réservé à la salle et à la caisse.');
    limit('scan:' + (space ?? '') + ':' + user.id, 50);
    const { code } = await body(req);
    // Two phones that opened the demo separately meet here: the scanning phone joins the customer's restaurant.
    const other = publicDemo && String(code).trim().match(/^STF-T:([a-f0-9]{20})[a-f0-9]{28}$/i)?.[1].toLowerCase();
    if (other && other !== space && spaces.exists(other)) {
      const joined = spaces.get(other);
      const result = joined.scan(code);
      const account = demoAccounts.find(entry => entry.role === user.role) ?? demoAccounts.find(entry => entry.role === 'floor');
      const { token } = joined.signInDemo(account.email);
      res.setHeader('Set-Cookie', [spaceCookieFor(other), sessionCookieFor(token)]);
      return json(res, 200, { ...result, joined: joined.userFor(token) });
    }
    return json(res, 200, store.scan(code));
  }
  if (path === '/api/orders/launch' && method === 'POST') {
    const user = requireUser(store, req, 'floor');
    return json(res, 200, store.launch(await body(req), user));
  }
  if (path === '/api/orders/find' && method === 'GET') {
    const user = requireUser(store, req);
    return json(res, 200, { order: store.findOrder(url.searchParams.get('number'), user) });
  }
  const order = path.match(/^\/api\/orders\/(\d{1,9})$/);
  if (order && method === 'POST') {
    const user = requireUser(store, req);
    return json(res, 200, { order: store.updateOrder(Number(order[1]), await body(req), user) });
  }
  if (path === '/api/stats' && method === 'GET') {
    requireUser(store, req, 'manage');
    return json(res, 200, store.stats(Object.fromEntries(url.searchParams)));
  }
  if (path === '/api/manage' && method === 'POST') {
    const user = requireUser(store, req, 'manage');
    return json(res, 200, store.managerAction(await body(req, 1280000), user));
  }
  if (publicDemo && path === '/api/demo/invite' && method === 'GET') {
    return png(res, new URL('/admin?demo=' + space, publicOrigin).href);
  }
  const tableQR = path.match(/^\/api\/tables\/([a-f0-9]{24})\/qr$/);
  if (tableQR && method === 'GET') {
    const user = requireUser(store, req, 'manage');
    const table = store.overview(user).tables.find(t => t.token === tableQR[1]);
    if (!table) throw new AppError(404, 'Table introuvable.');
    const link = new URL('/?table=' + tableQR[1], publicOrigin);
    return png(res, link.href);
  }
  throw new AppError(404, 'Adresse introuvable.');
}

const staticFiles = {
  '/': ['public/index.html', 'text/html; charset=utf-8'],
  '/admin': ['public/admin.html', 'text/html; charset=utf-8'],
  '/styles.css': ['public/styles.css', 'text/css; charset=utf-8'],
  '/menu.js': ['.build/menu.js', 'text/javascript; charset=utf-8'],
  '/admin.js': ['.build/admin.js', 'text/javascript; charset=utf-8']
};

const compressed = new Map();
const encoders = { br: promisify(brotliCompress), gzip: promisify(gzip) };
async function sendText(req, res, data, headers, cacheKey) {
  const encoding = ['br', 'gzip'].find(name => req.headers['accept-encoding']?.includes(name));
  if (encoding) {
    const key = encoding + cacheKey;
    if (!frontend && !compressed.has(key)) compressed.set(key, encoders[encoding](data));
    data = await (compressed.get(key) ?? encoders[encoding](data));
    headers['Content-Encoding'] = encoding;
  }
  res.writeHead(200, { ...headers, Vary: 'Accept-Encoding' });
  res.end(data);
}

const server = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=()');
  res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; media-src 'self' blob:; frame-ancestors 'self'; base-uri 'none'; form-action 'self'");
  if (secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  if (publicDemo) res.setHeader('X-Robots-Tag', 'noindex');
  try {
    const url = new URL(req.url, publicOrigin);
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (!['GET', 'HEAD'].includes(req.method)) throw new AppError(405, 'Méthode non autorisée.');
    const asset = url.pathname.match(/^\/assets\/((?:menu\/|fonts\/)?[a-zA-Z0-9_-][a-zA-Z0-9._-]*\.(webp|woff2|svg))$/);
    const entry = staticFiles[url.pathname] ?? (asset && ['public/assets/' + asset[1], assetTypes[asset[2]]]);
    if (!entry) throw new AppError(404, 'Page introuvable.');
    let data;
    try { data = await readFile(entry[0]); }
    catch (error) {
      if (error.code === 'ENOENT') throw new AppError(404, 'Page introuvable.');
      throw error;
    }
    if (publicDemo && ['/', '/admin'].includes(url.pathname)) {
      res.setHeader('Set-Cookie', spaceCookieFor(chooseSpace(req, url)));
      if (url.searchParams.has('demo')) {
        // Drop the parameter so that reloading the page keeps the same restaurant.
        res.writeHead(303, { Location: url.pathname, 'Cache-Control': 'no-store' });
        return res.end();
      }
    }
    const headers = { 'Content-Type': entry[1], 'Cache-Control': asset ? 'public, max-age=3600' : 'no-cache' };
    if (entry[1].startsWith('text/')) return await sendText(req, res, data, headers, entry[0]);
    res.writeHead(200, headers);
    res.end(data);
  } catch (error) {
    if (!(error instanceof AppError)) console.error(error);
    if (!res.headersSent) json(res, error.status ?? 500, { error: error.status ? error.message : 'Une erreur est survenue. Réessayez.' });
    else res.end();
  }
});

const assetTypes = { webp: 'image/webp', woff2: 'font/woff2', svg: 'image/svg+xml' };
const frontend = demo && !publicDemo ? await context(buildOptions) : null;
try {
  if (frontend) {
    await frontend.rebuild();
    await frontend.watch();
  } else {
    await build(buildOptions);
  }
} catch (error) {
  await frontend?.dispose();
  throw error;
}

server.on('error', async error => {
  const message = error.code === 'EADDRINUSE'
    ? `Le port ${port} est déjà utilisé. Arrêtez le serveur qui l’occupe ou choisissez un autre MODERN_MENU_PORT.`
    : error.message;
  console.error(message);
  process.send?.({ error: message });
  process.exitCode = 1;
  await frontend?.dispose();
});

server.listen(port, host, () => {
  console.log('Modern Menu · ' + publicOrigin + ' · ' + (publicDemo ? 'démo publique' : demo ? 'V0 démo' : 'serveur'));
  process.send?.({ url: publicOrigin });
});

for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => {
  server.close(() => process.exit());
  server.closeAllConnections();
  spaces?.close();
  mainStore?.close();
});
