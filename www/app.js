'use strict';
const { OTHER, DEPTS, guess, splitQty, parse, cap } = Lexikon;
const $ = id => document.getElementById(id);
const native = !!window.Capacitor?.isNativePlatform?.();
const Bild = native ? Capacitor.registerPlugin('Bildlasare') : null;
const KEY = 'inkopslista-1';

const START = {
  v: 1, cur: 'coop', extra: [], items: [], learned: {},
  stores: [
    { id: 'coop', name: 'Coop Marieberg', order: ['Hem', 'Frukt & grönt', 'Mejeri & ägg', 'Frys', 'Ost & chark', 'Kött', 'Bröd', 'Husdjur', 'Skafferi', 'Konserv', 'Dryck', 'Snacks'] },
    { id: 'ica', name: 'ICA Maxi Boglundsängen', order: ['Hem', 'Bröd', 'Ost & chark', 'Kött', 'Frukt & grönt', 'Mejeri & ägg', 'Skafferi', 'Konserv', 'Husdjur', 'Frys', 'Dryck', 'Snacks'] }
  ]
};
let S = structuredClone(START);
/* Butiker som tillkommit efter första versionen läggs till en gång. Tar man bort dem kommer de inte tillbaka.
   Ordningen utgår från ICA Maxi, så som den är inställd i telefonen. */
const LATER = [
  { id: 'ica-hallsberg', name: 'ICA Hallsberg', like: 'ica' },
  { id: 'ica-kumla', name: 'ICA Maxi Kumla', like: 'ica' },
  { id: 'ica-ekershallen', name: 'ICA Ekershallen Örebro', like: 'ica' }
];
function addLater() {
  S.added ??= [];
  for (const { id, name, like } of LATER) {
    if (S.added.includes(id)) continue;
    S.added.push(id);
    if (S.stores.some(s => s.id === id || s.name.trim().toLowerCase() === name.toLowerCase())) continue;
    const from = S.stores.find(s => s.id === like) || START.stores.find(s => s.id === like);
    S.stores.push({ id, name, order: [...from.order] });
  }
}

/* ---------- lagring ---------- */
const valid = s => s && s.v === 1 && Array.isArray(s.items) && s.stores?.length;
async function load() {
  let raw = null;
  try { raw = native ? (await Bild.loadState()).json : null; } catch {}
  if (!raw) try { raw = localStorage.getItem(KEY); } catch {}
  try { const s = JSON.parse(raw); if (valid(s)) S = s; } catch {}
  addLater();
  S.past ??= S.items.map(i => i.name); // det som redan står på listan är värt att känna igen
}
function save() {
  const json = JSON.stringify(S);
  try { localStorage.setItem(KEY, json); } catch {}
  if (native) Bild.saveState({ json }).catch(() => {});
}
const commit = () => { save(); draw(); };

/* ---------- butik och avdelning ---------- */
const store = () => S.stores.find(s => s.id === S.cur) || S.stores[0];
const depts = () => [...DEPTS, ...S.extra];
const order = (s = store()) => { const d = depts(), o = s.order.filter(x => d.includes(x)); return [...o, ...d.filter(x => !o.includes(x))]; };
const lc = s => s.trim().toLowerCase();
/* Flyttar man en vara minns appen det: först för butiken, sedan från andra butiker, annars gissning. */
function place(name) {
  const k = lc(name), ok = d => d === OTHER || depts().includes(d);
  for (const id of [store().id, ...S.stores.map(s => s.id)]) { const d = S.learned[id]?.[k]; if (d && ok(d)) return d; }
  return guess(name);
}
const learn = (name, d) => { (S.learned[store().id] ??= {})[lc(name)] = d; };
let seq = 0;
/* Appens minne för bildläsningen: varor man haft och hur handstilen lästes förra gången. */
function remember(name) {
  const p = S.past ??= [], k = lc(name), i = p.findIndex(x => lc(x) === k);
  if (i >= 0) p.splice(i, 1);
  p.unshift(cap(name.trim())); p.length = Math.min(p.length, 300);
}
function correct(read, name) {
  const f = S.fixes ??= {}, k = lc(read);
  delete f[k]; f[k] = cap(name);
  const all = Object.keys(f); if (all.length > 300) delete f[all[0]];
}
const newId = () => Date.now().toString(36) + (seq++).toString(36);
function addItem(name, qty) {
  remember(name);
  const same = S.items.find(i => lc(i.name) === lc(name) && i.qty === qty);
  if (same) { same.done = false; return false; }
  S.items.push({ id: newId(), name: cap(name), qty, done: false });
  return true;
}

/* ---------- hjälp ---------- */
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k.startsWith('aria') || k === 'for' ? e.setAttribute(k, v) : (e[k] = v);
  e.append(...kids.filter(x => x != null && x !== ''));
  return e;
}
const fillDepts = (sel, cur) => sel.replaceChildren(...[...order(), OTHER].map(d => new Option(d, d, false, d === cur)));
let tt;
function toast(text, undo) {
  const t = $('toast'), b = t.querySelector('button');
  t.querySelector('span').textContent = text; b.hidden = !undo; t.hidden = false;
  b.onclick = () => { t.hidden = true; undo(); };
  clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, undo ? 6000 : 3000);
}
function undoable(text, fn) {
  const before = JSON.stringify(S);
  fn(); commit();
  toast(text, () => { S = JSON.parse(before); commit(); if ($('dStore').open) drawStore(); });
}

/* ---------- listan ---------- */
function draw() {
  $('storeName').textContent = store().name;
  document.documentElement.dataset.c = Utseende.color(store(), S.stores);
  const groups = Map.groupBy ? Map.groupBy(S.items, i => place(i.name)) : S.items.reduce((m, i) => { const d = place(i.name); m.set(d, [...(m.get(d) || []), i]); return m; }, new Map());
  $('list').replaceChildren(...[...order(), OTHER].filter(d => groups.has(d)).map(d => el('section', {},
    el('h2', {}, Utseende.icon(d), el('span', { textContent: d }), el('em')),
    ...groups.get(d).map(i => {
      const box = el('input', { type: 'checkbox', checked: i.done });
      box.onchange = () => { i.done = box.checked; save(); tally(); };
      const more = el('button', { className: 'more', type: 'button', textContent: '⋯', 'aria-label': 'Ändra ' + i.name });
      more.onclick = () => openItem(i);
      return el('div', { className: 'it' }, el('label', {}, box, el('span', {}, el('b', { textContent: i.name }), i.qty && el('em', { textContent: i.qty }))), more);
    }))));
  tally();
}
function tally() {
  const n = S.items.length, k = S.items.filter(i => i.done).length;
  $('ring').hidden = !n;
  if (n && k === n) { const t = Utseende.svg(Utseende.TICK, 'tick'); t.setAttribute('aria-label', 'Allt är klart'); t.removeAttribute('aria-hidden'); $('left').replaceChildren(t); }
  else $('left').replaceChildren(el('b', { textContent: n - k }), el('small', { textContent: 'kvar' }));
  $('arc').style.strokeDashoffset = n ? 100 - 100 * k / n : 100;
  $('empty').hidden = n > 0; $('foot').hidden = !n; $('clean').hidden = !k;
  for (const s of document.querySelectorAll('section')) {
    const all = s.querySelectorAll('input').length, left = s.querySelectorAll('input:not(:checked)').length;
    s.classList.toggle('all', !left);
    s.querySelector('h2 em').textContent = !left ? 'Klart' : left < all ? `${left} av ${all}` : all > 1 ? all : '';
  }
}
$('add').onsubmit = e => {
  e.preventDefault();
  const v = $('new').value.trim(); if (!v) return;
  $('new').value = '';
  const { name, qty } = splitQty(v), fresh = addItem(name, qty);
  commit();
  toast(fresh ? `${cap(name)} ligger under ${place(name)}.` : `${cap(name)} finns redan på listan.`);
};
$('clean').onclick = () => undoable('Klara varor borttagna.', () => { S.items = S.items.filter(i => !i.done); });
$('wipe').onclick = () => undoable('Listan är tömd.', () => { S.items = []; });

/* ---------- ändra en vara ---------- */
let cur = null;
function openItem(i) {
  cur = i; $('iName').value = i.name; $('iQty').value = i.qty; fillDepts($('iDept'), place(i.name));
  $('dItem').showModal(); document.activeElement?.blur();
}
$('iSave').onclick = () => {
  const name = $('iName').value.trim(), d = $('iDept').value;
  if (!name || !cur) return;
  const was = place(cur.name);
  cur.name = cap(name); cur.qty = $('iQty').value.trim();
  remember(name);
  if (d !== was) learn(name, d);
  commit();
};
$('iDel').onclick = () => { $('dItem').close(); const i = cur; undoable(`${i.name} borttagen.`, () => { S.items = S.items.filter(x => x !== i); }); };

/* ---------- butiker och ordning ---------- */
$('store').onclick = () => { drawStore(); $('dStore').showModal(); $('dStore').scrollTop = 0; document.activeElement?.blur(); };
$('sDone').onclick = () => $('dStore').close();
function drawStore() {
  $('stores').replaceChildren(...S.stores.map(s => {
    const r = el('input', { type: 'radio', name: 'st', checked: s.id === store().id });
    r.onchange = () => { S.cur = s.id; commit(); drawStore(); };
    const dot = el('i', {}, Utseende.svg(Utseende.TICK));
    dot.style.setProperty('--s', Utseende.COLORS[Utseende.color(s, S.stores)][1]);
    const row = el('div', { className: 'st' }, el('label', {}, r, dot, s.name));
    if (S.stores.length > 1) {
      const x = el('button', { className: 'x', type: 'button', textContent: '×', 'aria-label': 'Ta bort ' + s.name });
      x.onclick = () => { $('dStore').close(); undoable(`${s.name} borttagen.`, () => { S.stores = S.stores.filter(y => y.id !== s.id); delete S.learned[s.id]; if (S.cur === s.id) S.cur = S.stores[0].id; }); };
      row.append(x);
    }
    return row;
  }));
  $('hColor').textContent = 'Färg för ' + store().name;
  $('colors').replaceChildren(...Object.entries(Utseende.COLORS).map(([id, [name, hex]]) => {
    const r = el('input', { type: 'radio', name: 'fa', checked: id === Utseende.color(store(), S.stores), 'aria-label': name });
    r.onchange = () => { store().color = id; commit(); drawStore(); };
    const w = el('label', { className: 'sw' }, r); w.style.setProperty('--s', hex);
    return w;
  }));
  $('hOrder').textContent = 'Ordning i ' + store().name;
  $('order').replaceChildren(...order().map(d => {
    const grip = el('button', { className: 'grip', type: 'button', 'aria-label': `Flytta ${d}. Använd piltangenterna.` });
    const row = el('div', { className: 'od' }, Utseende.icon(d), el('span', { textContent: d }));
    row.dataset.d = d;
    if (S.extra.includes(d)) {
      const x = el('button', { className: 'x', type: 'button', textContent: '×', 'aria-label': 'Ta bort ' + d });
      x.onclick = () => { S.extra = S.extra.filter(y => y !== d); commit(); drawStore(); };
      row.append(x);
    }
    row.append(grip); drag(grip, row);
    return row;
  }));
}
function keepOrder() { store().order = [...$('order').children].map(r => r.dataset.d); commit(); }
function drag(grip, row) {
  grip.onpointerdown = e => {
    e.preventDefault(); grip.setPointerCapture(e.pointerId); row.classList.add('drag');
    let y0 = e.clientY; const box = $('dStore');
    let last = e.clientY, raf = requestAnimationFrame(function edge() {
      const r = box.getBoundingClientRect(), v = last < r.top + 60 ? -8 : last > r.bottom - 60 ? 8 : 0;
      if (v) { const b = box.scrollTop; box.scrollTop += v; y0 -= box.scrollTop - b; move(last); }
      raf = requestAnimationFrame(edge);
    });
    function move(y) {
      const h = row.offsetHeight; let dy = y - y0;
      while (dy > h / 2 && row.nextElementSibling) { row.nextElementSibling.after(row); y0 += h; dy -= h; }
      while (dy < -h / 2 && row.previousElementSibling) { row.previousElementSibling.before(row); y0 -= h; dy += h; }
      row.style.transform = `translateY(${dy}px)`;
    }
    // Lyssnar på dokumentet: raden flyttas i DOM:en och kan då tappa sin pekare.
    const mv = e => { last = e.clientY; move(last); };
    const up = () => { cancelAnimationFrame(raf); document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); row.classList.remove('drag'); row.style.transform = ''; keepOrder(); };
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  };
  grip.onkeydown = e => {
    const t = e.key === 'ArrowUp' ? row.previousElementSibling : e.key === 'ArrowDown' ? row.nextElementSibling : null;
    if (!t) return;
    e.preventDefault(); e.key === 'ArrowUp' ? t.before(row) : t.after(row); keepOrder(); grip.focus();
  };
}
$('sAdd').onsubmit = e => {
  e.preventDefault(); const n = $('sNew').value.trim(); if (!n) return;
  $('sNew').value = ''; const id = newId();
  S.stores.push({ id, name: n, order: order() }); S.cur = id; commit(); drawStore();
};
$('oAdd').onsubmit = e => {
  e.preventDefault(); const n = cap($('oNew').value.trim()); if (!n) return;
  if ([...depts(), OTHER].some(d => lc(d) === lc(n))) return toast(`${n} finns redan.`);
  $('oNew').value = ''; S.extra.push(n); commit(); drawStore();
};

/* ---------- läsa en bild ---------- */
let job = 0;
$('file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  const me = ++job;
  $('hScan').textContent = 'Läser bilden …'; $('cHint').hidden = $('cYes').hidden = true; $('rows').replaceChildren();
  $('dScan').showModal(); document.activeElement?.blur();
  try {
    const pic = await toCanvas(f);
    const { passes, marks } = await readLines(pic);
    if (me === job && $('dScan').open) review(pic, parse(passes, { known: S.past, fixes: S.fixes, marks }));
  } catch (err) {
    if (me !== job) return;
    $('dScan').close(); toast(err?.message || 'Bilden gick inte att läsa.');
  }
};
async function toCanvas(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url;
    try { await img.decode(); } catch { throw new Error('Bilden gick inte att öppna.'); }
    const k = Math.min(1, 2800 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = el('canvas', { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c;
  } finally { URL.revokeObjectURL(url); }
}
async function readLines(c) {
  if (!native && !window.testRead) throw new Error('Bilder kan bara läsas i appen på telefonen.');
  let clean = null;
  try { clean = cleanRows(c); } catch (e) { console.warn(e); } // hela bilden läses ändå
  const png = c => c.toDataURL('image/png').split(',')[1];
  const ask = { image: c.toDataURL('image/jpeg', 0.9).split(',')[1], sheets: clean ? clean.sheets.map(png) : [], words: [...Lexikon.VOCAB, ...(S.past || [])] };
  const { passes, sheet = [] } = await (window.testRead || (a => Bild.read(a)))(ask);
  return { passes: clean ? [...passes, ...sheet.map(l => Rader.attach(l, clean.sh, clean.rows))] : passes, marks: clean ? clean.rows : [] };
}
/* Hittar raderna i bilden och skriver rent dem på vita ark, som textläsningen klarar bättre än fotot.
   Arken görs i två storlekar, eftersom läsningen gör fel på olika ställen i dem. */
function cleanRows(pic) {
  const k = 2016 / Math.max(pic.width, pic.height), W = Math.round(pic.width * k), H = Math.round(pic.height * k);
  const c = el('canvas', { width: W, height: H }), g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high'; g.drawImage(pic, 0, 0, W, H);
  const found = Rader.find(g.getImageData(0, 0, W, H).data, W, H), rows = found.rows;
  if (!rows.length) return null;
  const sh = Rader.sheet(found, W, H);
  c.width = sh.W; c.height = sh.H;
  const out = g.createImageData(sh.W, sh.H);
  for (let i = 0; i < sh.gray.length; i++) { out.data[4 * i] = out.data[4 * i + 1] = out.data[4 * i + 2] = sh.gray[i]; out.data[4 * i + 3] = 255; }
  g.putImageData(out, 0, 0);
  const sheets = [60, 80].map(size => {
    const z = Rader.zoom(sh, size), o = el('canvas', { width: Math.round(sh.W * z), height: Math.round(sh.H * z) }), q = o.getContext('2d');
    q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, o.width, o.height);
    return o;
  });
  return { rows, sh, sheets };
}
function review(pic, found) {
  if (!found.length) { $('dScan').close(); return toast('Hittade ingen text. Prova en ljusare bild rakt uppifrån.'); }
  const rows = found.map(r => {
    const on = el('input', { type: 'checkbox', checked: true, 'aria-label': 'Ta med ' + r.name });
    const name = el('input', { value: r.name, 'aria-label': 'Vara', placeholder: r.name ? '' : 'Gick inte att läsa', autocomplete: 'off' });
    const qty = el('input', { value: r.qty, 'aria-label': 'Antal', placeholder: 'Antal', autocomplete: 'off' });
    const sel = el('select', { 'aria-label': 'Avdelning' });
    let chosen = r.dept; // satt av en rubrik på lappen eller av användaren
    const suggest = () => fillDepts(sel, chosen || place(name.value));
    suggest();
    sel.onchange = () => { chosen = sel.value; };
    name.oninput = () => { suggest(); mark(); count(); };
    on.onchange = count;
    // Osäkra rader får tryckbara förslag, så att man slipper skriva
    let note = null;
    if (!r.sure) {
      const opts = [...r.alt.slice(0, 2), r.read].filter((x, i, a) => x && lc(x) !== lc(r.name) && a.findIndex(y => lc(y) === lc(x)) === i);
      if (opts.length) {
        note = el('div', { className: 'opts', role: 'group', 'aria-label': 'Förslag' }, ...opts.map(t => {
          const b = el('button', { type: 'button', textContent: t });
          b.onclick = () => { name.value = t; name.oninput(); };
          return b;
        }));
      }
    }
    const mark = () => { for (const b of note?.children || []) b.setAttribute('aria-pressed', lc(b.textContent) === lc(name.value)); };
    mark();
    const node = el('div', { className: r.sure ? 'sr' : 'sr ask' }, crop(pic, r.box), on, el('div', { className: 'in' }, name, qty), note, sel);
    return { node, on, name, qty, sel, read: r.read };
  });
  function count() { const n = rows.filter(r => r.on.checked && r.name.value.trim()).length; $('cYes').textContent = n === 1 ? 'Lägg till 1 vara' : `Lägg till ${n} varor`; $('cYes').disabled = !n; }
  const got = found.filter(r => r.name).length, lost = found.length - got, ask = got - found.filter(r => r.sure).length;
  $('hScan').textContent = got === 1 ? 'Hittade 1 vara' : `Hittade ${got} varor`;
  $('cHint').textContent = ask ? `${ask === 1 ? '1 rad är osäker och markerad' : `${ask} rader är osäkra och markerade`}. Tryck på rätt förslag eller skriv själv. Appen lär sig av det du rättar.` : 'Kontrollera mot bilden och rätta om något blev fel.';
  if (lost) $('cHint').textContent += lost === 1 ? ' 1 rad gick inte att läsa. Skriv den själv eller lämna tom.' : ` ${lost} rader gick inte att läsa. Skriv dem själv eller lämna tomma.`;
  $('rows').replaceChildren(...rows.map(r => r.node));
  $('cHint').hidden = $('cYes').hidden = false; count(); $('dScan').scrollTop = 0;
  $('cYes').onclick = () => {
    $('dScan').close();
    undoable('Varorna ligger på listan.', () => {
      for (const r of rows) {
        const n = r.name.value.trim(); if (!r.on.checked || !n) continue;
        addItem(n, r.qty.value.trim());
        if (r.read && lc(n) !== lc(r.read)) correct(r.read, n);
        if (r.sel.value !== place(n)) learn(n, r.sel.value);
      }
    });
  };
}
/* Klipper ut raden ur bilden, så att man kan jämföra med handstilen. */
function crop(pic, b) {
  const px = b.tight ? 0 : b.h * 0.25, x = Math.max(0, b.x - 0.01) * pic.width, y = Math.max(0, b.y - px) * pic.height;
  const w = Math.min(pic.width - x, (b.w + 0.02) * pic.width), h = Math.min(pic.height - y, (b.h + 2 * px) * pic.height);
  const k = Math.min(1, 112 / h, 700 / w), c = el('canvas', { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) });
  c.getContext('2d').drawImage(pic, x, y, w, h, 0, 0, c.width, c.height);
  c.setAttribute('aria-hidden', 'true');
  return c;
}
$('cNo').onclick = () => $('dScan').close();
$('dScan').onclose = () => { job++; $('rows').replaceChildren(); };

load().then(draw);
