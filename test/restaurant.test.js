import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStore, demoAccounts, demoPassword } from '../server/store.js';

function open(t, filename = ':memory:') {
  const db = createStore({ filename, demo:true });
  t.after(() => db.close());
  const accounts = db.overview({role:'manager'}).accounts;
  const role = name => accounts.find(account => account.role === name);
  const table = db.menu().demoTable;
  const ticket = (items, requestId = randomUUID()) => db.createTicket({table, items, requestId});
  return { db, table, ticket, manager:role('manager'), floor:role('floor'), kitchen:role('kitchen'), cashier:role('cashier') };
}
const get = (db, id) => db.menu().products.find(row => row.id === id);
const rejects = (status, action) => assert.throws(action, error => error.status === status);
const burger = { itemId:'burger', quantity:2, extras:['fromage'] };

test('manager changes survive reopening and stay isolated from other restaurants', t => {
  const folder = mkdtempSync(join(tmpdir(), 'comptoir-'));
  const filename = join(folder, 'menu.sqlite');
  t.after(() => rmSync(folder, { recursive:true, force:true }));
  const initial = createStore({filename, demo:true});
  const owner = initial.overview({role:'manager'}).accounts.find(row => row.role === 'manager');
  const dish = {
    action:'dish', fr:'Poulet aux olives', ar:'دجاج بالزيتون', price:950, category:'plats',
    featured:false, available:true, extras:[{fr:'Riz',ar:'أرز',price:80}]
  };
  const { id } = initial.managerAction(dish,owner);
  initial.close();
  const { db, manager, ticket } = open(t, filename);
  let saved = get(db, id);
  assert.equal(saved.ar, dish.ar);
  assert(!get(open(t).db,id));
  const line = { itemId:id, quantity:2, extras:[saved.extras[0].id], revision:saved.revision };
  assert.equal(ticket([line]).total,2060);
  db.managerAction({...saved, action:'dish', itemId:id, price:990}, manager);
  rejects(409, () => db.managerAction({...saved, action:'dish', itemId:id, price:980}, manager));
  rejects(409, () => ticket([line]));
  saved = get(db,id);
  assert.equal(saved.price,990);
  const archive = archived => db.managerAction({action:'archive',itemId:id,revision:db.overview(manager).catalogue.find(p=>p.id===id).revision, archived},manager);
  archive(true);
  assert(!get(db,id));
  rejects(409, () => ticket([line]));
  archive(false);
  assert.equal(get(db,id).extras[0].id, saved.extras[0].id);
});

test('edits are restricted, validated and atomic', t => {
  const {db, manager, kitchen, floor, cashier} = open(t);
  const existing = get(db,'burger');
  const update = { ...existing, action:'dish',itemId:'burger' };
  for (const user of [floor,kitchen,cashier]) {
    assert.equal(db.overview(user).catalogue,undefined);
    assert(!db.overview(user).tables[0].token);
    for (const action of ['stock','dish','archive']) rejects(403,() => db.managerAction({...update,action},user));
  }
  for (const invalid of [{fr:' '},{ar:''},{category:'unknown'},{price:-1},{price:2.5},{price:1000000},
    {available:1},{extras:[existing.extras[0],existing.extras[0]]},{photo:'data:image/jpeg;base64,eA=='},{featured:true,photo:null}]) {
    rejects(400,() => db.managerAction({...update,...invalid},manager));
  }
  assert.deepEqual(get(db,'burger'),existing);
});

test('issued ticket preserves original price and extras, staff additions use the current menu', t => {
  const {db, manager, floor, ticket} = open(t);
  const draft = ticket([burger]);
  const saved = get(db,'burger');
  db.managerAction({...saved,itemId:'burger',action:'dish',price:920,extras:[]},manager);
  const scanned = db.scan(draft.code).ticket;
  assert.equal(scanned.total,1900);
  assert.equal(scanned.lines[0].extras[0].price,100);
  const { order } = db.launch({ token:draft.token, add:[{itemId:'burger',quantity:1}], remove:[{lineId:scanned.lines[0].id,quantity:1}] },floor);
  assert.equal(order.total,1870);
  assert.equal(db.scan('STF-T:' + draft.token).order.number,order.number);
  assert.equal(db.launch({token:draft.token},floor).existing,true);
  assert.equal(db.findOrder(order.number,floor).total,1870);
});

test('partial preparation, service, deductions, receipts and reversals respect roles and snapshots', t => {
  const {db, manager, floor, kitchen, cashier, ticket} = open(t);
  const req = randomUUID();
  const { token } = ticket([burger],req);
  assert.equal(ticket([burger],req).token,token);
  rejects(403,() => db.launch({token},cashier));
  let { order } = db.launch({token},floor);
  const action = (actor,action,extra={}) => {
    order = db.updateOrder(order.id,{revision:order.revision, action,lineId:order.lines[0].id,quantity:1,...extra},actor);
  };
  rejects(403,() => action(floor,'ready'));
  rejects(409,() => action(cashier,'pay'));
  action(kitchen,'ready');
  assert.equal(order.status,'partiellement_prete');
  rejects(409,() => action(kitchen,'ready',{revision:0}));
  action(floor,'serve');
  assert.equal(order.status,'partiellement_servie');
  rejects(409,() => action(floor,'cancel',{reason:'Trop tard'}));
  action(cashier,'deduct',{reason:'Plat non reçu'});
  assert.equal(order.status,'servie');
  assert.equal(order.total,950);
  action(cashier,'pay');
  action(cashier,'pay');
  assert.equal(db.stats({}).total,950);
  assert.equal(db.stats({}).supplements[0].total,100);
  assert.equal(db.ticket(token).order.paidAmount,950);
  rejects(403,() => action(cashier,'reverse',{reason:'Erreur'}));
  action(manager,'reverse',{reason:'Erreur de caisse'});
  assert.equal(db.stats({}).total,0);
  action(cashier,'pay');
  assert.equal(db.stats({}).orders.length,1);
});

test('unavailable items, replaced tickets, cancellation and table activation', t => {
  const {db, manager, floor, table, ticket} = open(t);
  const first = ticket([burger]);
  db.invalidateTicket(first.token);
  rejects(409,() => db.scan(first.code));
  const current = ticket([burger]);
  const stock = available => db.managerAction({action:'stock',itemId:'burger',available},manager);
  stock(false);
  assert.equal(db.scan(current.code).ticket.lines[0].available,false);
  rejects(409,() => ticket([burger]));
  rejects(400,() => db.launch({token:current.token},floor));
  stock(true);
  const {order} = db.launch({token:current.token},floor);
  const revised = db.updateOrder(order.id,{action:'edit',revision:order.revision,remove:[order.lines[0].id],add:[{itemId:'cafe',quantity:1}]},floor);
  assert.equal(revised.total,get(db,'cafe').price);
  const cancelled = db.updateOrder(order.id,{action:'cancel',revision:revised.revision,reason:'Doublon'},floor);
  assert.equal(cancelled.status,'annulee');
  db.managerAction({action:'table-active',id:db.menu(table).table.id,active:false},manager);
  assert.equal(db.menu().demoTableLabel,'02');
  rejects(400,() => ticket([burger]));
});

test('rooms, tables, contacts, team access and deactivation', t => {
  const {db, manager} = open(t);
  const change = input => db.managerAction(input,manager);
  change({action:'room',name:'Terrasse'});
  const roomId = db.overview(manager).rooms.at(-1).id;
  change({action:'table',roomId,label:'T1'});
  const {token} = db.overview(manager).tables.at(-1);
  assert.equal(db.menu(token).table.room,'Terrasse');
  change({action:'settings',hours:'11h – 23h',phone:'+213 555 123 456',directions:'https://example.org',instagram:'https://example.org/cafe'});
  assert.equal(db.menu().settings.hours,'11h – 23h');
  const email = 'test@modern-menu.test';
  change({action:'account',email,role:'both',password:demoPassword + 'test',name:'Accueil'});
  const session = db.signIn(email,demoPassword+'test').token;
  const staff = db.userFor(session);
  assert.equal(staff.role,'both');
  change({action:'account-active',id:staff.id,active:false});
  assert.equal(db.userFor(session),undefined);
  assert.equal(db.overview(manager).accounts.length,demoAccounts.length+1);
});
