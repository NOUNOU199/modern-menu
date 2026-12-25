import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, utimesSync } from 'node:fs';
import { join } from 'node:path';
import { AppError, createStore } from './store.js';

const pattern = /^[a-f0-9]{20}$/;
export const isSpace = value => typeof value === 'string' && pattern.test(value);
export const newSpace = () => randomBytes(10).toString('hex');

// The public demo gives every visitor a separate restaurant. A space id opens that restaurant only,
// and table links and ticket QR codes start with it so a second phone reaches the same one.
export function createSpaces({ dir, idleMs = 24 * 60 * 60 * 1000, maxSpaces = 300, maxOpen = 40, maxBytes = 300 * 1024 * 1024 }) {
  mkdirSync(dir, { recursive: true });
  const open = new Map();
  const fileFor = id => join(dir, id + '.sqlite');
  const exists = id => isSpace(id) && (open.has(id) || existsSync(fileFor(id)));

  function close(id) {
    const entry = open.get(id);
    if (!entry) return;
    open.delete(id);
    entry.store.close();
    utimesSync(fileFor(id), new Date(entry.usedAt), new Date(entry.usedAt));
  }

  function remove(id) {
    close(id);
    for (const suffix of ['', '-wal', '-shm']) rmSync(fileFor(id) + suffix, { force: true });
  }

  function sweep(incoming = 0) {
    const files = readdirSync(dir).filter(name => name.endsWith('.sqlite') && isSpace(name.slice(0, -7))).map(name => {
      const id = name.slice(0, -7);
      const { size, mtimeMs } = statSync(join(dir, name));
      return { id, size, usedAt: open.get(id)?.usedAt ?? mtimeMs };
    }).sort((a, b) => a.usedAt - b.usedAt);
    let count = files.length + incoming;
    let bytes = files.reduce((sum, file) => sum + file.size, 0);
    for (const file of files) {
      if (file.usedAt > Date.now() - idleMs && count <= maxSpaces && bytes <= maxBytes) break;
      remove(file.id);
      count--;
      bytes -= file.size;
    }
  }

  function get(id, beforeCreate) {
    if (!isSpace(id)) throw new AppError(400, 'Rechargez la page pour ouvrir la démonstration.');
    let entry = open.get(id);
    if (!entry) {
      if (!exists(id)) {
        beforeCreate?.();
        sweep(1);
      }
      entry = { store: createStore({ filename: fileFor(id), demo: true, space: id }) };
      if (open.size >= maxOpen) close(open.keys().next().value);
    }
    // Map order doubles as the least recently used order.
    open.delete(id);
    entry.usedAt = Date.now();
    open.set(id, entry);
    return entry.store;
  }

  sweep();
  const timer = setInterval(sweep, 10 * 60 * 1000);
  timer.unref();
  return { get, exists, sweep, close: () => { clearInterval(timer); for (const id of [...open.keys()]) close(id); } };
}
