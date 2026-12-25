import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, readdirSync, rmSync, utimesSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createSpaces, newSpace } from '../server/spaces.js';
import { demoAccounts, demoPassword } from '../server/store.js';

const root = new URL('..', import.meta.url).pathname;
const folder = t => {
  const dir = mkdtempSync(join(tmpdir(), 'demo-spaces-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const freePort = () => new Promise(resolve => {
  const probe = createServer().listen(0, '127.0.0.1', () => {
    const { port } = probe.address();
    probe.close(() => resolve(port));
  });
});

async function launch(t, env = {}) {
  const port = await freePort();
  const child = spawn(process.execPath, ['server/index.js'], {
    cwd: root, stdio: ['ignore', 'pipe', 'pipe'],
    env: { PATH: process.env.PATH, MODERN_MENU_PUBLIC_DEMO: '1', PORT: String(port), MODERN_MENU_DEMO_DIR: folder(t), ...env }
  });
  t.after(() => child.kill());
  let output = '';
  await new Promise((resolve, reject) => {
    child.stderr.on('data', data => { output += data; });
    child.stdout.on('data', resolve);
    child.once('exit', () => reject(new Error(output)));
  });
  return { child, origin: 'http://localhost:' + port, base: 'http://127.0.0.1:' + port };
}

// A small cookie-keeping client, one per phone.
function phone({ base }) {
  const jar = new Map();
  const send = async (path, input, headers = {}) => {
    const response = await fetch(base + path, {
      redirect: 'manual', method: input ? 'POST' : 'GET', body: input && JSON.stringify(input),
      headers: { cookie: [...jar].map(pair => pair.join('=')).join('; '), ...(input && { 'content-type': 'application/json' }), ...headers }
    });
    for (const cookie of response.headers.getSetCookie()) {
      const [, name, value] = cookie.match(/^([^=]+)=([^;]*)/);
      jar.set(name, value);
    }
    return response;
  };
  return {
    jar, send,
    open: path => send(path),
    json: async (path, input, status = 200) => {
      const response = await send(path, input);
      const data = await response.json();
      assert.equal(response.status, status, path + ' ' + JSON.stringify(data));
      return data;
    }
  };
}
const role = name => ({ email: demoAccounts.find(account => account.role === name).email });

test('public demo runs a whole order across phones that opened the link separately', async t => {
  const app = await launch(t);
  const customer = phone(app), waiter = phone(app), kitchen = phone(app), stranger = phone(app);
  await customer.open('/');
  const { demoTable, publicDemo } = await customer.json('/api/menu');
  assert.equal(publicDemo, true);
  await customer.open('/?table=' + demoTable);
  assert.equal((await customer.json('/api/menu?table=' + demoTable)).table.label, '01');
  const ticket = await customer.json('/api/tickets', { table: demoTable, requestId: randomUUID(), items: [{ itemId: 'burger', quantity: 2, extras: ['fromage'] }] }, 201);
  assert.equal((await customer.open('/api/tickets/' + ticket.token + '/qr')).headers.get('content-type'), 'image/png');

  await waiter.open('/admin');
  await waiter.json('/api/login', role('floor'));
  const scanned = await waiter.json('/api/scan', { code: 'STF-T:' + ticket.token });
  assert.equal(scanned.joined.role, 'floor');
  assert.equal(waiter.jar.get('modern_menu_demo'), customer.jar.get('modern_menu_demo'));
  let { order } = await waiter.json('/api/orders/launch', { token: ticket.token });

  // The invitation link carries the restaurant to one more phone.
  const invited = await kitchen.open('/admin?demo=' + customer.jar.get('modern_menu_demo'));
  assert.equal(invited.status, 303);
  assert.equal(invited.headers.get('location'), '/admin');
  await kitchen.json('/api/login', role('kitchen'));
  assert.equal((await kitchen.json('/api/overview')).orders.length, 1);
  const act = async (who, action, extra) => {
    ({ order } = await who.json('/api/orders/' + order.id, { action, revision: order.revision, lineId: order.lines[0].id, quantity: 2, ...extra }));
  };
  await act(kitchen, 'ready');
  await act(waiter, 'serve');
  await waiter.json('/api/login', role('manager'));
  await act(waiter, 'pay');
  assert.equal((await waiter.json('/api/stats')).total, ticket.total);
  assert.ok((await customer.json('/api/tickets/' + ticket.token)).order.paidAt);

  const burger = (await waiter.json('/api/overview')).catalogue.find(item => item.id === 'burger');
  await waiter.json('/api/manage', { ...burger, action: 'dish', itemId: 'burger', price: 999, photo: undefined });
  assert.equal((await customer.json('/api/menu')).products.find(item => item.id === 'burger').price, 999);

  // Nobody else sees any of it.
  await stranger.open('/admin');
  await stranger.json('/api/login', role('manager'));
  const other = await stranger.json('/api/overview');
  assert.equal(other.orders.length, 0);
  assert.equal(other.catalogue.find(item => item.id === 'burger').price, 850);
  await stranger.json('/api/tickets/' + ticket.token, undefined, 404);

  const before = customer.jar.get('modern_menu_demo');
  await customer.open('/admin?demo=new');
  assert.notEqual(customer.jar.get('modern_menu_demo'), before);
});

test('public demo has no shared password and keeps its guards', async t => {
  const app = await launch(t);
  const visitor = phone(app);
  await visitor.json('/api/menu', undefined, 400);
  const page = await visitor.open('/admin');
  assert.match(page.headers.get('x-robots-tag'), /noindex/);
  const session = await visitor.json('/api/session');
  assert.deepEqual(session.demo, { public: true, space: visitor.jar.get('modern_menu_demo'), accounts: demoAccounts });
  for (const password of [demoPassword, '', 'x']) await visitor.json('/api/login', { ...role('manager'), password }, 401);
  await visitor.json('/api/login', { email: 'someone@example.org' }, 401);
  await visitor.json('/api/overview', undefined, 401);
  assert.equal((await visitor.send('/api/login', role('manager'), { origin: 'https://example.org' })).status, 403);
  await visitor.json('/api/login', role('cashier'));
  await visitor.json('/api/stats', undefined, 403);
  let blocked = 0;
  for (let i = 0; i < 25; i++) {
    const bot = phone(app);
    await bot.open('/');
    if ((await bot.open('/api/menu')).status === 429) blocked++;
  }
  assert.ok(blocked >= 5);
});

test('public mode refuses to listen without HTTPS, and the normal demo stays on loopback', async t => {
  await assert.rejects(launch(t, { MODERN_MENU_HOST: '0.0.0.0' }), /HTTPS/);
  const child = spawn(process.execPath, ['server/index.js', '--demo'], { cwd: root, env: { PATH: process.env.PATH, MODERN_MENU_HOST: '0.0.0.0' } });
  assert.notEqual(await new Promise(resolve => child.once('exit', resolve)), 0);
  const app = await launch(t, { MODERN_MENU_HOST: '0.0.0.0', RAILWAY_PUBLIC_DOMAIN: 'demo.example.org' });
  const page = await phone(app).open('/');
  assert.match(page.headers.get('set-cookie'), /Secure/);
  assert.ok(page.headers.get('strict-transport-security'));
});

test('demo restaurants survive a restart, expire, and stay small', t => {
  const dir = folder(t);
  let spaces = createSpaces({ dir, maxOpen: 2 });
  const id = newSpace();
  const table = spaces.get(id).menu().demoTable;
  assert.ok(table.startsWith(id));
  spaces.get(id).createTicket({ table, requestId: randomUUID(), items: [{ itemId: 'cafe', quantity: 1 }] });
  for (let i = 0; i < 3; i++) spaces.get(newSpace());
  assert.equal(spaces.get(id).menu(table).table.label, '01');
  spaces.close();
  spaces = createSpaces({ dir });
  assert.ok(spaces.exists(id));
  const store = spaces.get(id);
  const manager = store.overview({ role: 'manager' }).accounts.find(account => account.role === 'manager');
  const dish = { action: 'dish', fr: 'Essai', ar: 'تجربة', price: 1, category: 'plats', featured: false, available: true, extras: [] };
  assert.throws(() => {
    for (let i = 0; i < 40; i++) {
      const jpeg = Buffer.alloc(800000, i);
      jpeg.writeUInt16BE(0xffd8, 0);
      jpeg.writeUInt16BE(0xffd9, jpeg.length - 2);
      store.managerAction({ ...dish, photo: 'data:image/jpeg;base64,' + jpeg.toString('base64') }, manager);
    }
  }, error => error.status === 507);
  assert.equal(store.menu(table).table.label, '01');
  spaces.close();
  const old = new Date(Date.now() - 25 * 60 * 60 * 1000);
  utimesSync(join(dir, id + '.sqlite'), old, old);
  spaces = createSpaces({ dir });
  assert.ok(!spaces.exists(id));
  assert.ok(!readdirSync(dir).some(name => name.startsWith(id)));
  // The printed table link still opens a fresh restaurant afterwards.
  assert.equal(spaces.get(id).menu(table).table.label, '01');
  spaces.close();
});
