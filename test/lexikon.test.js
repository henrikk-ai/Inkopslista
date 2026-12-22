const test = require('node:test'), assert = require('node:assert');
const { guess, splitQty, parse, fix } = require('../www/lexikon.js');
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
