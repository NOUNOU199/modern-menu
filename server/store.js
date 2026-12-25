import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import restaurant from './restaurant.json' with { type: 'json' };
import { capabilities, inService, lineProgress, servingStatus, unitPrice } from '../shared/order.js';

export { capabilities } from '../shared/order.js';

export const demoAccounts = [
  { email: 'gerant@modern-menu.test', name: 'Gérant', role: 'manager' },
  { email: 'caisse1@modern-menu.test', name: 'Caisse 1', role: 'cashier' },
  { email: 'caisse2@modern-menu.test', name: 'Caisse 2', role: 'cashier' },
  { email: 'caisse3@modern-menu.test', name: 'Caisse 3', role: 'cashier' },
  { email: 'salle@modern-menu.test', name: 'Équipe de salle', role: 'floor' },
  { email: 'cuisine@modern-menu.test', name: 'Cuisine', role: 'kitchen' }
];
export const demoPassword = 'ModernMenuDemo30';
export const catalog = JSON.parse(readFileSync(new URL('./catalog.json', import.meta.url), 'utf8'));
const roles = ['manager', 'cashier', 'floor', 'both', 'kitchen'];
const random = (bytes = 24) => randomBytes(bytes).toString('hex');
const digest = value => createHash('sha256').update(value).digest('hex');
const parse = value => JSON.parse(value);
const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Algiers', year: 'numeric', month: '2-digit', day: '2-digit' });
const orderNumber = id => 'MM-' + String(id).padStart(4, '0');

export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function fail(status, message) {
  throw new AppError(status, message);
}

function clean(value, length, label) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > length) fail(400, label);
  return value.trim();
}

function passwordHash(password, salt = random(16)) {
  return salt + ':' + scryptSync(password, salt, 64).toString('hex');
}

function checkPassword(password, encoded) {
  if (!encoded) return false; // Public demo accounts are opened by role and have no password.
  const [salt, expected] = encoded.split(':');
  const derived = scryptSync(password, salt, 64);
  return timingSafeEqual(derived, Buffer.from(expected, 'hex'));
}

export function createStore({ filename, demo, space, managerEmail, managerPassword }) {
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS rooms (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE
    );
    CREATE TABLE IF NOT EXISTS dining_tables (
      id INTEGER PRIMARY KEY, room_id INTEGER NOT NULL REFERENCES rooms(id),
      label TEXT NOT NULL, token TEXT NOT NULL UNIQUE, active INTEGER NOT NULL DEFAULT 1,
      UNIQUE(room_id, label)
    );
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
      password TEXT NOT NULL, role TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id), expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS stock (item_id TEXT PRIMARY KEY, available INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY, data TEXT NOT NULL, revision INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS menu_photos (hash TEXT PRIMARY KEY, jpeg BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY CHECK(id=1), data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS tickets (
      token TEXT PRIMARY KEY, short_code TEXT NOT NULL UNIQUE, request_id TEXT NOT NULL UNIQUE,
      table_id INTEGER NOT NULL REFERENCES dining_tables(id), lines TEXT NOT NULL, total INTEGER NOT NULL,
      expires_at INTEGER NOT NULL, replaced INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY, ticket_token TEXT NOT NULL UNIQUE REFERENCES tickets(token),
      table_id INTEGER NOT NULL REFERENCES dining_tables(id), lines TEXT NOT NULL, total INTEGER NOT NULL,
      status TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), amount INTEGER NOT NULL,
      paid_by INTEGER NOT NULL REFERENCES accounts(id), paid_at INTEGER NOT NULL, paid_day TEXT NOT NULL,
      reversed_at INTEGER, reversed_by INTEGER REFERENCES accounts(id), reason TEXT
    );
    CREATE UNIQUE INDEX IF NOT EXISTS payment_once ON payments(order_id) WHERE reversed_at IS NULL;
    CREATE INDEX IF NOT EXISTS payments_by_day ON payments(paid_day);
    CREATE INDEX IF NOT EXISTS orders_by_table ON orders(table_id);
    CREATE TABLE IF NOT EXISTS order_events (
      id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), actor_id INTEGER NOT NULL REFERENCES accounts(id),
      action TEXT NOT NULL, data TEXT NOT NULL, happened_at INTEGER NOT NULL
    );
  `);
  // A public demo restaurant can hold 8 MB, photos included.
  if (space) db.exec('PRAGMA max_page_count = ' + Math.floor(8 * 1024 * 1024 / db.prepare('PRAGMA page_size').get().page_size));
  const run = (sql, ...args) => {
    try { return db.prepare(sql).run(...args); }
    catch (error) {
      if (error.errcode === 13) fail(507, 'La démonstration est pleine. Recommencez avec une nouvelle démo.');
      throw error;
    }
  };
  const get = (sql, ...args) => db.prepare(sql).get(...args);
  const all = (sql, ...args) => db.prepare(sql).all(...args);
  function transaction(action) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = action();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      // A full database already rolled the transaction back.
      try { db.exec('ROLLBACK'); } catch {}
      throw error;
    }
  }

  // In a public demo the space id leads every table and ticket token, so the link alone finds the right restaurant.
  function addTable(room, label) {
    const id = get('SELECT COALESCE(MAX(id),0)+1 AS id FROM dining_tables').id;
    if (space && id > 200) fail(400, 'La démonstration est limitée à 200 tables.');
    const token = space ? space + id.toString(16).padStart(4, '0') : random(12);
    run('INSERT INTO dining_tables(id, room_id, label, token) VALUES (?,?,?,?)', id, room, label, token);
  }

  transaction(() => {
    if (!get('SELECT id FROM rooms LIMIT 1')) {
      const { lastInsertRowid: room } = run('INSERT INTO rooms(name) VALUES (?)', 'Salle 1');
      for (let n = 1; n <= 30; n++) {
        addTable(room, String(n).padStart(2, '0'));
      }
    }
    run('INSERT OR IGNORE INTO settings(id,data) VALUES (1,?)', JSON.stringify({ phone: '', directions: '', hours: '', instagram: restaurant.instagram }));
    if (demo) {
      for (const account of demoAccounts) {
        if (!get('SELECT id FROM accounts WHERE email=?', account.email)) {
          run('INSERT INTO accounts(email,name,role,password) VALUES (?,?,?,?)', account.email, account.name, account.role, space ? '' : passwordHash(demoPassword));
        }
      }
    } else if (!get("SELECT id FROM accounts WHERE role='manager' AND active=1 LIMIT 1")) {
      if (!managerEmail || !managerPassword || managerPassword.length < 12) {
        throw new Error('Set MODERN_MENU_MANAGER_EMAIL and a MODERN_MENU_MANAGER_PASSWORD of at least 12 characters.');
      }
      run('INSERT INTO accounts(email,name,role,password) VALUES (?,?,?,?)', managerEmail.trim().toLowerCase(), 'Gérant', 'manager', passwordHash(managerPassword));
    }
  });

  function signIn(email, password) {
    if (typeof email !== 'string' || typeof password !== 'string' || email.length > 180 || password.length > 256) fail(400, 'Identifiants invalides.');
    const account = get('SELECT id,email,name,role,password FROM accounts WHERE active=1 AND email=?', email.trim().toLowerCase());
    if (!account || !checkPassword(password, account.password)) fail(401, 'Adresse ou mot de passe incorrect.');
    return startSession(account.id);
  }

  function signInDemo(email) {
    const account = space && get('SELECT id FROM accounts WHERE active=1 AND email=?', String(email));
    if (!account || !demoAccounts.some(entry => entry.email === email)) fail(401, 'Ce compte de démonstration est désactivé.');
    return startSession(account.id);
  }

  function startSession(accountId) {
    const token = random();
    run('INSERT INTO sessions VALUES (?,?,?)', digest(token), accountId, Date.now() + 12 * 60 * 60 * 1000);
    run('DELETE FROM sessions WHERE expires_at <= ?', Date.now());
    return { token };
  }

  function userFor(token) {
    if (!token) return undefined;
    return get(`SELECT a.id,a.email,a.name,a.role FROM sessions s JOIN accounts a ON a.id=s.account_id
      WHERE s.token_hash=? AND s.expires_at>? AND a.active=1`, digest(token), Date.now());
  }

  function settings() {
    return parse(get('SELECT data FROM settings WHERE id=1').data);
  }

  function tableFor(token) {
    if (typeof token !== 'string' || !token) return undefined;
    return get(`SELECT t.id,t.label,t.active,r.name AS room FROM dining_tables t
      JOIN rooms r ON r.id=t.room_id WHERE t.token=?`, token);
  }

  // Edits belong to this restaurant's database. Untouched dishes still follow catalog.json.
  function products() {
    const list = new Map(catalog.products.map(item => [item.id, {
      ...item, featured: restaurant.featured.includes(item.id), revision: 0, archived: false
    }]));
    for (const row of all('SELECT * FROM menu_items ORDER BY rowid')) {
      list.set(row.id, { ...parse(row.data), id: row.id, revision: row.revision });
    }
    const unavailable = new Set(all('SELECT item_id FROM stock WHERE available=0').map(row => row.item_id));
    for (const item of list.values()) item.available = !unavailable.has(item.id);
    return list;
  }

  function menu(tableToken) {
    const demoTable = demo && !tableToken
      ? get('SELECT token,label FROM dining_tables WHERE active=1 ORDER BY id LIMIT 1')
      : undefined;
    return {
      ...catalog,
      products: [...products().values()].filter(item => !item.archived),
      settings: settings(),
      table: tableFor(tableToken) ?? null,
      invalidTable: Boolean(tableToken && !tableFor(tableToken)),
      demoTable: demoTable?.token,
      demoTableLabel: demoTable?.label,
      publicDemo: space ? true : undefined
    };
  }

  function price(value, minimum = 0) {
    if (!Number.isSafeInteger(value) || value < minimum || value > 999999) {
      fail(400, 'Indiquez un prix entier entre ' + minimum + ' et 999 999 DA.');
    }
    return value;
  }

  function savePhoto(photo) {
    if (photo === null) return null;
    if (typeof photo !== 'string' || !/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(photo)) fail(400, 'Photo invalide.');
    const jpeg = Buffer.from(photo.slice(photo.indexOf(',') + 1), 'base64');
    if (jpeg.length < 100 || jpeg.length > 900000 || jpeg.readUInt16BE() !== 0xffd8 || jpeg.readUInt16BE(jpeg.length - 2) !== 0xffd9) {
      fail(400, 'La photo doit être un JPEG de moins de 900 Ko.');
    }
    const hash = digest(jpeg);
    run('INSERT OR IGNORE INTO menu_photos VALUES (?,?)', hash, jpeg);
    return '/api/menu/photos/' + hash;
  }

  function updateDish(input) {
    const current = products();
    const existing = current.get(input.itemId);
    if (!existing && (input.itemId !== undefined || input.action !== 'dish')) fail(404, 'Article inconnu.');
    if (existing && (input.action !== 'stock' || input.revision !== undefined) && input.revision !== existing.revision) {
      fail(409, 'Ce plat a été modifié sur un autre appareil. Rouvrez sa fiche pour voir la dernière version.');
    }
    const id = existing?.id ?? 'plat-' + random(9);
    const revision = (existing?.revision ?? 0) + 1;
    let item = existing;
    if (input.action === 'dish') {
      if (!catalog.categories.some(group => group.id === input.category)) fail(400, 'Catégorie inconnue.');
      if (!Array.isArray(input.extras) || input.extras.length > 20) fail(400, 'Ajoutez au maximum 20 suppléments.');
      const ids = new Set();
      const extras = input.extras.map(extra => {
        const extraId = extra?.id ?? random(8);
        if (!extra || ids.has(extraId) || (extra.id != null && !existing?.extras.some(e => e.id === extraId))) {
          fail(400, 'Supplément invalide.');
        }
        ids.add(extraId);
        return {
          id: extraId, fr: clean(extra.fr, 65, 'Nom du supplément requis.'),
          ar: clean(extra.ar, 65, 'Nom arabe du supplément requis.'), price: price(extra.price)
        };
      });
      const image = input.photo === undefined ? existing?.image ?? null : savePhoto(input.photo);
      if (typeof input.featured !== 'boolean' || (input.featured && !image)) fail(400, 'Ajoutez une photo pour la sélection du chef.');
      item = {
        fr: clean(input.fr, 90, 'Nom du plat requis.'), ar: clean(input.ar, 90, 'Nom arabe du plat requis.'),
        category: input.category, price: price(input.price, 1), image, extras, featured: input.featured,
        archived: existing?.archived ?? false
      };
    } else if (input.action === 'archive') {
      if (typeof input.archived !== 'boolean') fail(400, 'Action invalide.');
      item = { ...existing, archived: input.archived };
    }
    if (input.action !== 'archive') {
      if (typeof input.available !== 'boolean') fail(400, 'Disponibilité invalide.');
      run('INSERT INTO stock VALUES (?,?) ON CONFLICT(item_id) DO UPDATE SET available=excluded.available', id, Number(input.available));
    }
    const { fr, ar, category, image, extras, featured, archived } = item;
    const data = JSON.stringify({ fr, ar, category, price: item.price, image, extras, featured, archived });
    run('INSERT INTO menu_items VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,revision=excluded.revision', id, data, revision);
    return { ok: true, id, revision };
  }

  function validateLines(items) {
    if (!Array.isArray(items) || items.length < 1 || items.length > 60) fail(400, 'Ajoutez entre 1 et 60 lignes au ticket.');
    const current = products();
    return items.map(input => {
      const item = current.get(input?.itemId);
      if (!item || item.archived) fail(409, 'Un article ne figure plus au menu.');
      if (!item.available) fail(409, item.fr + ' est momentanément indisponible.');
      if (input.revision !== undefined && input.revision !== item.revision) {
        fail(409, 'La carte a changé. Vérifiez les articles et le total avant de confirmer.');
      }
      if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 30) fail(400, 'La quantité doit être comprise entre 1 et 30.');
      const selected = input.extras ?? [];
      if (!Array.isArray(selected) || new Set(selected).size !== selected.length || selected.length > item.extras.length) fail(400, 'Suppléments invalides.');
      const extras = selected.map(id => {
        const extra = item.extras.find(value => value.id === id);
        if (!extra) fail(400, 'Ce supplément est indisponible pour ' + item.fr + '.');
        return extra;
      });
      return {
        id: random(9), itemId: item.id, category: item.category, fr: item.fr, ar: item.ar, price: item.price, image: item.image ?? null,
        quantity: input.quantity, extras, total: input.quantity * (item.price + extras.reduce((sum, extra) => sum + extra.price, 0))
      };
    });
  }

  const totalFor = lines => lines.reduce((sum, item) => sum + item.total, 0);
  const displayLines = json => parse(json).map(line => line.image === undefined
    ? { ...line, image: products().get(line.itemId)?.image ?? null }
    : line);
  const orderLines = row => displayLines(row.lines).map(line => ({
    ...line,
    prepared: line.prepared ?? (['prete', 'servie'].includes(row.status) ? line.quantity : 0),
    served: line.served ?? (row.status === 'servie' ? line.quantity : 0),
    deducted: line.deducted ?? 0
  }));
  const orderSql = `SELECT o.*,t.label AS table_label,r.name AS room,r.id AS room_id,
    p.paid_at,p.amount AS paid_amount, p.id AS payment_id FROM orders o
    JOIN dining_tables t ON t.id=o.table_id JOIN rooms r ON r.id=t.room_id
    LEFT JOIN payments p ON p.order_id=o.id AND p.reversed_at IS NULL`;
  const orderFor = id => get(orderSql + ' WHERE o.id=?', id);
  const orderForTicket = token => get(orderSql + ' WHERE o.ticket_token=?', token);
  const orderData = row => row && ({
    id: row.id, number: orderNumber(row.id), tableId: row.table_id, tableLabel: row.table_label, room: row.room, roomId: row.room_id,
    status: row.status, revision: row.revision, lines: orderLines(row), total: row.total,
    createdAt: row.created_at, updatedAt: row.updated_at, paidAt: row.paid_at, paidAmount: row.paid_amount
  });

  function ticketData(ticket) {
    if (!ticket) fail(404, 'Ticket introuvable.');
    const table = get(`SELECT t.label, r.name AS room FROM dining_tables t
      JOIN rooms r ON r.id=t.room_id WHERE t.id=?`, ticket.table_id);
    return {
      token: ticket.token, code: ticket.short_code, tableId: ticket.table_id, tableLabel: table.label, room: table.room,
      lines: displayLines(ticket.lines), total: ticket.total,
      expiresAt: ticket.expires_at, replaced: !!ticket.replaced, order: orderData(orderForTicket(ticket.token)) ?? null
    };
  }

  function createTicket(input) {
    if (typeof input.requestId !== 'string' || !/^[a-f0-9-]{24,64}$/i.test(input.requestId)) fail(400, 'Référence de création invalide.');
    return transaction(() => {
      const table = tableFor(input.table);
      if (!table?.active) fail(400, 'Scannez le QR d’une table active.');
      const old = get('SELECT * FROM tickets WHERE request_id=?', input.requestId);
      if (old && old.table_id !== table.id) fail(409, 'Ce ticket appartient à une autre table.');
      if (old) return ticketData(old);
      const lines = validateLines(input.items);
      const token = space ? space + random(14) : random();
      const code = random(5).toUpperCase();
      const expiresAt = Date.now() + 2 * 60 * 60 * 1000;
      if (typeof input.previousToken === 'string') {
        run('UPDATE tickets SET replaced=1 WHERE token=? AND NOT EXISTS(SELECT 1 FROM orders WHERE ticket_token=?)',
          input.previousToken, input.previousToken);
      }
      run('INSERT INTO tickets(token,short_code,request_id,table_id,lines,total,expires_at) VALUES (?,?,?,?,?,?,?)',
        token, code, input.requestId, table.id, JSON.stringify(lines), totalFor(lines), expiresAt);
      return ticketData(get('SELECT * FROM tickets WHERE token=?', token));
    });
  }

  function invalidateTicket(token) {
    run('UPDATE tickets SET replaced=1 WHERE token=? AND NOT EXISTS(SELECT 1 FROM orders WHERE ticket_token=?)', token, token);
    return ticketData(get('SELECT * FROM tickets WHERE token=?', token));
  }

  function record(orderId, actor, action, data = {}) {
    run('INSERT INTO order_events(order_id,actor_id,action,data,happened_at) VALUES (?,?,?,?,?)',
      orderId, actor.id, action, JSON.stringify(data), Date.now());
  }

  function requirePendingTicket(ticket) {
    if (!ticket) fail(404, 'Ticket introuvable. Vérifiez le code.');
    if (ticket.replaced || ticket.expires_at <= Date.now()) fail(409, 'Ce ticket a expiré ou a été remplacé. Demandez un nouveau ticket.');
    if (!get('SELECT active FROM dining_tables WHERE id=?', ticket.table_id)?.active) fail(409, 'Cette table est inactive.');
  }

  function availableIds() {
    return new Set([...products().values()].filter(item => item.available && !item.archived).map(item => item.id));
  }

  function scan(value) {
    const raw = clean(value, 140, 'Scannez le ticket ou saisissez son code.');
    const code = raw.replace(/^STF-T:/i, '').replace(/\s+/g, '');
    if (!/^(?:[a-f0-9]{48}|[a-f0-9]{10})$/i.test(code)) fail(400, 'Scannez le QR du ticket client émis depuis le panier.');
    const ticket = get('SELECT * FROM tickets WHERE token=? OR short_code=?', code.toLowerCase(), code.toUpperCase());
    if (!ticket) fail(404, 'Ticket introuvable. Vérifiez le code.');
    const existing = orderForTicket(ticket.token);
    if (existing) return { order: orderData(existing), existing: true };
    requirePendingTicket(ticket);
    const preview = ticketData(ticket);
    const available = availableIds();
    return { ticket: {
      ...preview,
      lines: preview.lines.map(line => ({ ...line, available: available.has(line.itemId) }))
    } };
  }

  function modifyLines(lines, input) {
    const remove = input.remove ?? [];
    const add = input.add ?? [];
    if (!Array.isArray(remove) || !Array.isArray(add)) fail(400, 'Modification invalide.');
    const changes = new Map();
    for (const entry of remove) {
      const lineId = typeof entry === 'string' ? entry : entry?.lineId;
      const line = lines.find(item => item.id === lineId);
      if (!line || changes.has(lineId)) fail(400, 'Article à retirer introuvable ou en double.');
      const quantity = typeof entry === 'string' ? line.quantity : entry.quantity;
      if (!Number.isInteger(quantity) || quantity < 1) fail(400, 'Indiquez une quantité valide.');
      if (quantity > lineProgress(line).pending) fail(409, 'Seules les quantités encore en préparation peuvent être retirées.');
      changes.set(lineId, quantity);
    }
    const revised = lines.flatMap(line => {
      const quantity = line.quantity - (changes.get(line.id) ?? 0);
      return quantity ? [{ ...line, quantity, total: (quantity - (line.deducted ?? 0)) * unitPrice(line) }] : [];
    });
    if (add.length) revised.push(...validateLines(add));
    if (!revised.some(line => lineProgress(line).quantity > 0)) fail(400, 'Gardez au moins un article dans la commande.');
    if (revised.length > 60) fail(400, 'La commande peut contenir jusqu’à 60 lignes.');
    return revised;
  }

  function launch(input, actor) {
    if (!capabilities(actor.role).floor) fail(403, 'La salle confirme et lance les commandes.');
    const token = input.token;
    if (typeof token !== 'string' || !/^[a-f0-9]{48}$/.test(token)) fail(400, 'Référence de ticket invalide.');
    return transaction(() => {
      const existing = orderForTicket(token);
      if (existing) return { order: orderData(existing), existing: true };
      const ticket = get('SELECT * FROM tickets WHERE token=?', token);
      requirePendingTicket(ticket);
      const original = parse(ticket.lines);
      const lines = modifyLines(original, input);
      const available = availableIds();
      for (const line of lines) {
        if (!available.has(line.itemId)) fail(400, line.fr + ' est indisponible. Retirez cet article avant de lancer la commande.');
      }
      const now = Date.now();
      const { lastInsertRowid: id } = run(`INSERT INTO orders(ticket_token,table_id,lines,total,status,created_at,updated_at)
        VALUES (?,?,?,?,'preparation',?,?)`, token, ticket.table_id, JSON.stringify(lines), totalFor(lines), now, now);
      record(id, actor, 'launch', { originalTotal: ticket.total, remove: input.remove ?? [], add: input.add ?? [] });
      return { order: orderData(orderFor(id)), existing: false };
    });
  }

  function findOrder(number, actor) {
    const numberString = String(number || '').trim().toUpperCase();
    if (!/^(MM-?)?\d{1,9}$/.test(numberString)) fail(400, 'Saisissez un numéro de commande, par exemple MM-0001.');
    const order = orderFor(Number(numberString.replace(/^MM-?/, '')));
    if (!order || actor?.role === 'kitchen' && !inService(order.status)) fail(404, 'Commande introuvable.');
    return orderData(order);
  }

  function updateOrder(id, input, actor) {
    const permissions = capabilities(actor.role);
    return transaction(() => {
      const order = orderFor(id);
      if (!order) fail(404, 'Commande introuvable.');
      if (input.action === 'pay' && !permissions.cashier) fail(403, 'L’encaissement est réservé à la caisse.');
      if (input.action === 'pay' && order.paid_at) return orderData(order);
      if (input.revision !== order.revision) fail(409, 'Cette commande a changé. Rouvrez-la avant de réessayer.');
      let status = order.status;
      let lines = orderLines(order);
      const active = inService(status);
      let detail = {};
      switch (input.action) {
        case 'edit': {
          if (!permissions.floor) fail(403, 'La modification des articles est réservée à la salle.');
          if (!active) fail(409, 'Cette commande est clôturée.');
          const before = lines;
          lines = modifyLines(lines, input);
          status = servingStatus(lines);
          detail = { before, after: lines };
          break;
        }
        case 'ready':
        case 'serve':
        case 'deduct': {
          if (!active) fail(409, 'Cette commande est clôturée.');
          const action = input.action;
          if (action === 'ready' && !permissions.kitchen) fail(403, 'La cuisine confirme la préparation.');
          if (action === 'serve' && !permissions.floor) fail(403, 'La salle confirme le service.');
          if (action === 'deduct' && !permissions.cashier) fail(403, 'La caisse enregistre les articles non reçus.');
          const reason = action === 'deduct' ? clean(input.reason, 300, 'Indiquez pourquoi le client n’a pas reçu cet article.') : undefined;
          const line = lines.find(item => item.id === input.lineId);
          if (!line) fail(400, 'Choisissez un article.');
          const progress = lineProgress(line);
          const maximum = action === 'ready' ? progress.pending : action === 'serve' ? progress.ready : progress.quantity - progress.served;
          const quantity = input.quantity;
          if (!Number.isInteger(quantity) || quantity < 1 || quantity > maximum) fail(400, 'La quantité sélectionnée dépasse la quantité disponible.');
          if (action === 'ready') line.prepared += quantity;
          if (action === 'serve') line.served += quantity;
          if (action === 'deduct') {
            line.deducted += quantity;
            line.prepared = Math.min(line.prepared, line.quantity - line.deducted);
            line.total = (line.quantity - line.deducted) * unitPrice(line);
          }
          status = servingStatus(lines);
          detail = { lineId: line.id, quantity, reason, ...(reason && { amount: quantity * unitPrice(line) }) };
          break;
        }
        case 'cancel':
          if (!permissions.floor) fail(403, 'L’annulation est réservée à la salle.');
          if (!active || lines.some(line => line.served > 0)) fail(409, 'Cette commande a déjà été servie en tout ou en partie.');
          detail.reason = clean(input.reason, 300, 'Indiquez le motif de l’annulation.');
          status = 'annulee';
          break;
        case 'pay': {
          if (status !== 'servie') fail(409, 'Servez tous les articles restants avant de confirmer le paiement.');
          const now = Date.now();
          run('INSERT INTO payments(order_id,amount,paid_by,paid_at,paid_day) VALUES (?,?,?,?,?)',
            id, order.total, actor.id, now, dayFormat.format(now));
          detail.amount = order.total;
          break;
        }
        case 'reverse':
          if (!permissions.manage) fail(403, 'Seul le gérant peut corriger un encaissement.');
          if (!order.payment_id) fail(409, 'Aucun encaissement à corriger.');
          detail.reason = clean(input.reason, 300, 'Indiquez le motif de la correction.');
          run('UPDATE payments SET reversed_at=?,reversed_by=?,reason=? WHERE id=?', Date.now(), actor.id, detail.reason, order.payment_id);
          break;
        default:
          fail(400, 'Action inconnue.');
      }
      run('UPDATE orders SET lines=?,total=?,status=?,revision=revision+1,updated_at=? WHERE id=?',
        JSON.stringify(lines), totalFor(lines), status, Date.now(), id);
      record(id, actor, input.action, detail);
      return orderData(orderFor(id));
    });
  }

  function overview(actor) {
    const manage = capabilities(actor.role).manage;
    const rooms = all('SELECT * FROM rooms ORDER BY id');
    const tables = all('SELECT id,room_id,label,active' + (manage ? ',token' : '') + ' FROM dining_tables ORDER BY room_id,id');
    const orders = all(orderSql + `
      WHERE o.status IN ('preparation','partiellement_prete','prete','partiellement_servie') OR (o.status='servie' AND p.id IS NULL)
      OR o.updated_at > ?
      ORDER BY o.id DESC`, Date.now() - 24 * 60 * 60 * 1000)
      .filter(order => actor.role !== 'kitchen' || inService(order.status)).map(orderData);
    return { rooms, tables, orders, ...(manage && {
      catalogue: [...products().values()], categories: catalog.categories, settings: settings(),
      accounts: all('SELECT id,email,name,role,active FROM accounts ORDER BY id')
    }) };
  }

  function stats(query) {
    const today = dayFormat.format(Date.now());
    const from = query.from || today;
    const to = query.to || from;
    if (![from, to].every(day => /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0,10) === day) || from > to) {
      fail(400, 'Vérifiez les dates de la période.');
    }
    const paid = all(`SELECT p.amount,p.paid_day,o.id,o.lines,t.label AS table_label
      FROM payments p JOIN orders o ON o.id=p.order_id JOIN dining_tables t ON t.id=o.table_id
      WHERE p.reversed_at IS NULL AND p.paid_day BETWEEN ? AND ? ORDER BY p.paid_at DESC`, from, to);
    const items = new Map();
    const supplements = new Map();
    for (const order of paid) {
      for (const line of parse(order.lines)) {
        const quantity = lineProgress(line).quantity;
        if (!quantity) continue;
        const item = items.get(line.itemId) ?? { id: line.itemId, category: line.category, name: line.fr, qty: 0, total: 0 };
        item.qty += quantity;
        item.total += line.total;
        items.set(line.itemId, item);
        for (const extra of line.extras) {
          const key = line.itemId + ':' + extra.id;
          const detail = supplements.get(key) ?? { item: line.fr, name: extra.fr, qty: 0, total: 0 };
          detail.qty += quantity;
          detail.total += quantity * extra.price;
          supplements.set(key, detail);
        }
      }
    }
    return {
      today, from, to, total: paid.reduce((sum, item) => sum + item.amount, 0),
      orders: paid.map(row => ({ number: orderNumber(row.id), tableLabel: row.table_label, day: row.paid_day, total: row.amount })),
      items: [...items.values()].sort((a, b) => b.qty - a.qty), supplements: [...supplements.values()]
    };
  }

  function managerAction(input, actor) {
    if (!capabilities(actor.role).manage) fail(403, 'Accès réservé au gérant.');
    switch (input.action) {
      case 'dish':
      case 'archive':
      case 'stock':
        return transaction(() => updateDish(input));
      case 'room': {
        const name = clean(input.name, 40, 'Indiquez le nom de la salle.');
        if (get('SELECT id FROM rooms WHERE name=?', name)) fail(409, 'Cette salle existe déjà.');
        run('INSERT INTO rooms(name) VALUES (?)', name);
        break;
      }
      case 'table': {
        if (!Number.isInteger(input.roomId) || !get('SELECT id FROM rooms WHERE id=?', input.roomId)) fail(400, 'Choisissez une salle.');
        const label = clean(input.label, 30, 'Indiquez le numéro de table.');
        if (get('SELECT id FROM dining_tables WHERE room_id=? AND label=?', input.roomId, label)) fail(409, 'Cette table existe déjà dans la salle.');
        addTable(input.roomId, label);
        break;
      }
      case 'table-active':
        if (!Number.isInteger(input.id) || typeof input.active !== 'boolean') fail(400, 'Table invalide.');
        run('UPDATE dining_tables SET active=? WHERE id=?', Number(input.active), input.id);
        break;
      case 'account': {
        const email = clean(input.email, 150, 'Indiquez une adresse électronique.').toLowerCase();
        const name = clean(input.name, 90, 'Indiquez un nom.');
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !roles.includes(input.role)) fail(400, 'Adresse ou rôle invalide.');
        if (typeof input.password !== 'string' || input.password.length < 12 || input.password.length > 128) fail(400, 'Utilisez un mot de passe de 12 à 128 caractères.');
        if (get('SELECT id FROM accounts WHERE email=?', email)) fail(409, 'Ce compte existe déjà.');
        run('INSERT INTO accounts(email,name,role,password) VALUES (?,?,?,?)', email, name, input.role, passwordHash(input.password));
        break;
      }
      case 'account-active':
        if (!Number.isInteger(input.id) || input.id === actor.id || typeof input.active !== 'boolean') fail(400, 'Vous ne pouvez pas modifier ce compte.');
        transaction(() => {
          run('UPDATE accounts SET active=? WHERE id=?', Number(input.active), input.id);
          if (!input.active) run('DELETE FROM sessions WHERE account_id=?', input.id);
        });
        break;
      case 'settings': {
        const result = Object.fromEntries(['hours', 'phone', 'directions', 'instagram'].map(key => [key, String(input[key] ?? '').trim().slice(0, 500)]));
        for (const key of ['directions', 'instagram']) {
          if (result[key] && !/^https:\/\/[^\s]+$/i.test(result[key])) fail(400, 'Utilisez une adresse HTTPS valide.');
        }
        if (result.phone && !/^\+?[0-9 ()-]{5,24}$/.test(result.phone)) fail(400, 'Numéro de téléphone invalide.');
        run('UPDATE settings SET data=? WHERE id=1', JSON.stringify(result));
        break;
      }
      default:
        fail(400, 'Action inconnue.');
    }
    return { ok: true };
  }

  return {
    photo: hash => get('SELECT jpeg FROM menu_photos WHERE hash=?', hash)?.jpeg,
    close: () => db.close(),
    signIn, signInDemo, userFor, signOut: token => token && run('DELETE FROM sessions WHERE token_hash=?', digest(token)),
    menu, createTicket, invalidateTicket, ticket: token => ticketData(get('SELECT * FROM tickets WHERE token=?', token)),
    scan, launch, findOrder, updateOrder, overview, stats, managerAction
  };
}
