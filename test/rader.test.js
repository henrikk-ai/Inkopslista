const test = require('node:test'), assert = require('node:assert');
const { find, sheet, attach } = require('../www/rader.js');
const { parse } = require('../www/lexikon.js');
const rgba = g => { const o = new Uint8ClampedArray(g.length * 4); g.forEach((v, i) => o.set([v, v, v, 255], i * 4)); return o; };
// Ritar rader av krumelurer på ett skuggat, linjerat papper
function page(rows, W = 600, H = 60 * rows + 80) {
  const g = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g[y * W + x] = (y % 60 === 12 ? 190 : 215) - 110 * x / W;
  for (let r = 0; r < rows; r++) for (let n = 0; n < 5 + r % 4; n++) for (let a = 0; a < 300; a++) {
    const cx = 60 + n * 26 + 11 * Math.cos(a / 48), cy = 50 + r * 60 + 13 * Math.sin(a / 48);
    for (let d = 0; d < 9; d++) g[(Math.round(cy) + (d / 3 | 0)) * W + Math.round(cx) + d % 3] = 25;
  }
  return [rgba(g), W, H];
}
test('alla rader hittas trots linjer och skugga', () => { for (const n of [1, 3, 9, 18]) assert.equal(find(...page(n)).rows.length, n); });
test('tomt papper ger inga rader', () => assert.equal(find(rgba(new Uint8Array(90000).fill(200)), 300, 300).rows.length, 0));
test('läsningar av arket hamnar på rätt rad och olästa rader finns kvar', () => {
  const [g, W, H] = page(4), found = find(g, W, H), rows = found.rows, sh = sheet(found, W, H);
  const at = (i, text) => ({ text, x: 0.1, w: 0.3, y: sh.bands[i].y / sh.H, h: sh.bands[i].h / sh.H });
  const r = parse([attach([at(0, 'Mjölk'), at(1, 'Pepsi'), at(3, 'papila')], sh, rows)], { marks: rows });
  assert.deepEqual(r.map(x => x.name), ['Mjölk', 'Pepsi', '', 'Paprika']);
});
