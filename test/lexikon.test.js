const test = require('node:test'), assert = require('node:assert');
const { guess, splitQty, parse, study, dist } = require('../www/lexikon.js');
const fix = t => parse([{ text: t, x: 0, y: 0, w: .3, h: .03 }])[0].name;
test('avdelningar', () => {
  for (const [v, d] of Object.entries({ 'Mjölk': 'Mejeri & ägg', 'Vitost eller feta': 'Ost & chark', 'Färskost': 'Ost & chark', 'Oliver': 'Konserv', 'Olivolja': 'Skafferi', 'Kex': 'Bröd', 'Hundmat': 'Husdjur', 'Frysta ärtor': 'Frys', 'Krossade tomater': 'Konserv', 'Te': 'Skafferi', 'Lakrits': 'Snacks', 'Köttbullar': 'Kött', 'Bomullstops': 'Hem', 'Ost till tacos': 'Ost & chark', 'Paprikapulver': 'Skafferi', 'Xyz': 'Övrigt' })) assert.equal(guess(v), d, v);
});
test('antal', () => {
  assert.deepEqual(splitQty('Cheddar x2'), { name: 'Cheddar', qty: '×2' });
  assert.deepEqual(splitQty('smördegx2'), { name: 'smördeg', qty: '×2' });
  assert.deepEqual(splitQty('2 x mjölk'), { name: 'mjölk', qty: '×2' });
  assert.deepEqual(splitQty('Mjölk 3 liter'), { name: 'Mjölk', qty: '3 liter' });
  assert.deepEqual(splitQty('1,5 l läsk'), { name: 'läsk', qty: '1,5 l' });
  assert.deepEqual(splitQty('Lax'), { name: 'Lax', qty: '' });
});
test('rättar handstil men inte vanliga ord', () => {
  assert.equal(fix('Reuben'), 'Revben'); assert.equal(fix('kattsaud'), 'Kattsand'); assert.equal(fix('gronkal'), 'Grönkål');
  assert.equal(fix('Jalapenjo'), 'Jalapeño'); assert.equal(fix('Hård getost'), 'Hård getost'); assert.equal(fix('Kola'), 'Kola');
});
test('en hel lapp', () => {
  const L = ['Reuben', 'Potatis', 'dragon fryst & torkad', 'Ost: Cheddar x2, hård getost', 'gröna druvor gärna atum crisp', 'Smör, smördeg x2', 'Chips & dipp.', '- 2 st Mjölk', '...'];
  const r = parse(L.map((text, i) => ({ text, x: .3, y: i / 10, w: .3, h: .05 })));
  assert.deepEqual(r.map(x => x.name + x.qty), ['Revben', 'Potatis', 'Dragon fryst & torkad', 'Cheddar×2', 'Hård getost', 'Gröna druvor gärna atum crisp', 'Smör', 'Smördeg×2', 'Chips', 'Dipp', 'Mjölk2 st']);
  assert.equal(r[0].read, 'Reuben');
});
const rad = (text, y, ...andra) => ({ text, x: .3, y, w: .3, h: .03, candidates: [text, ...andra].map(t => ({ text: t, confidence: 1 })) });
test('tydligt skrivna ord som inte finns i ordlistan lämnas ifred', () => {
  const L = ['Kimchi', 'Glitter', 'Tahini', 'Lampskärm', 'Present till Saga', 'Batteri AAA', 'Harissa', 'Vindruvor', 'Panko'];
  const en = L.map((t, i) => rad(t, i / 20));
  assert.deepEqual(parse([en, en, en]).map(r => r.name), L);
});
test('flera läsningar av samma rad vägs ihop', () => {
  const r = parse([[rad('Latisand', .1, 'Katisand'), rad('Halt bach, brie', .2)], [rad('Kattsanc', .101), rad('Haltbach, brie', .2)], [rad('satisanc', .1), rad('creme fraihe', .4)]]);
  assert.deepEqual(r.map(x => x.name), ['Kattsand', 'Kaltbach', 'Brie', 'Creme fraiche']);
});
test('lär sig av rättningar och tidigare varor', () => {
  const L = [[rad('Besorpepur', .1), rad('grona dinvor gama atum crisp', .3)]];
  const r = parse(L, { fixes: { besorpepar: 'Svartpepparost' }, known: ['Gröna druvor gärna autumn crisp'] });
  assert.deepEqual(r.map(x => x.name), ['Svartpepparost', 'Gröna druvor gärna autumn crisp']);
});

test('rättningar lär tolkningen handstilen, så att även andra ord blir rätt', () => {
  const avstånd = f => { study(f); return dist('qaqrika', 'paprika'); }, före = avstånd({});
  // Ingen av rättningarna gäller paprika, men alla visar att p ser ut som q
  const f = { 'qotatis': 'Potatis', 'qepsi': 'Pepsi', 'qommes': 'Pommes' };
  assert.ok(avstånd(f) < före * 0.6);
  assert.equal(parse([[rad('qaqrika', .1)], [rad('qaqrika', .1)]], { fixes: f })[0].name, 'Paprika');
  assert.equal(parse([[rad('Besk fil', .1)]], { fixes: { 'besk fil': 'Filmjölk' } })[0].name, 'Filmjölk');
});
test('två varor på samma rad delas, men inte en vara med smak', () => {
  const namn = t => parse([[rad(t, .1)], [rad(t, .1)]]).map(r => r.name);
  assert.deepEqual(namn('Gurka sallad'), ['Gurka', 'Sallad']); assert.deepEqual(namn('pizzadeg + topping'), ['Pizzadeg', 'Topping']);
  assert.deepEqual(namn('Te citron'), ['Te citron']); assert.deepEqual(namn('Kyckling färs'), ['Kycklingfärs']); assert.deepEqual(namn('Måndag'), []);
});
