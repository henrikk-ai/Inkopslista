// Hittar de skrivna raderna i en bild av en lapp utan att läsa dem.
// Textläsningen hoppar ibland över hela rader. Med raderna härifrån kan de läsas en och en, och det som ändå inte går att läsa kan visas.
// Inget gränssnitt här, så det går att testa i Node.
(root => {
/* Glidande medelvärde i båda led med integralbild. */
function blur(a, W, H, r) {
  const S = new Float64Array((W + 1) * (H + 1)), out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) { let s = 0; for (let x = 0; x < W; x++) { s += a[y * W + x]; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + s; } }
  for (let y = 0; y < H; y++) {
    const t = Math.max(0, y - r) * (W + 1), b = Math.min(H, y + r + 1) * (W + 1), hh = (b - t) / (W + 1);
    for (let x = 0; x < W; x++) { const l = Math.max(0, x - r), q = Math.min(W, x + r + 1); out[y * W + x] = (S[b + q] - S[t + q] - S[b + l] + S[t + l]) / (hh * (q - l)); }
  }
  return out;
}
/* gray: ljushet 0–255 per punkt. Svar: [{ x, y, w, h, ink }] uppifrån och ner, i delar av bilden. ink är radens bläckpunkter. */
function find(gray, W, H) {
  // Bläck är tydligt mörkare än papperet runt omkring, även i skugga
  const paper = blur(gray, W, H, Math.round(W / 24)), ink = new Uint8Array(W * H), soft = blur(gray, W, H, 1);
  for (let i = 0; i < ink.length; i++) ink[i] = soft[i] < paper[i] * 0.8 && paper[i] > 45 ? 1 : 0;
  // Sammanhängande streck. Prickar, linjer på papperet och stora mörka ytor är inte handstil.
  const seen = new Uint8Array(W * H), stack = [], found = [];
  for (let s = 0; s < ink.length; s++) {
    if (!ink[s] || seen[s]) continue;
    let x0 = W, x1 = 0, y0 = H, y1 = 0; const px = []; stack.push(s); seen[s] = 1;
    while (stack.length) {
      const i = stack.pop(), x = i % W, y = (i - x) / W; px.push(i);
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const u = x + dx, v = y + dy, j = v * W + u;
        if (u >= 0 && v >= 0 && u < W && v < H && ink[j] && !seen[j]) { seen[j] = 1; stack.push(j); }
      }
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, edge = x0 < 2 || y0 < 2 || x1 > W - 3 || y1 > H - 3;
    if (px.length < W * W / 40000 || h > Math.max(W, H) * 0.2 || w > W * 0.9 || (w > h * 12) || (edge && px.length > W * W / 400)) continue;
    let rim = 0; for (const i of px) if (!ink[i - 1] || !ink[i + 1] || !ink[i - W] || !ink[i + W]) rim++;
    found.push({ x0, x1, y0, y1, w, h, px, thick: px.length / rim });
  }
  // Pennan är ungefär lika tjock överallt. Mycket tjockare fläckar är tryck på papperet eller bakgrund.
  const pen = found.map(p => p.thick).sort((a, b) => a - b)[found.length >> 1], parts = found.filter(p => p.thick < pen * 2.5);
  if (!parts.length) return [];
  const big = parts.map(p => p.h).sort((a, b) => a - b), size = big[Math.floor(big.length * 0.7)];
  // Lutningen är den vinkel där raderna blir som skarpast
  const profile = k => { const P = new Float32Array(H + 2 * W); for (const p of parts) for (const i of p.px) { const x = i % W; P[Math.round((i - x) / W + k * x) + W]++; } return P; };
  let tilt = 0, top = 0;
  for (let k = -0.16; k <= 0.161; k += 0.01) { const P = profile(k); let s = 0; for (const v of P) s += v * v; s *= 1 - Math.abs(k) * 0.3; if (s > top) { top = s; tilt = k; } }
  // Radavståndet är den kortaste förskjutning där bläcket tydligt liknar sig självt. Dubbla avståndet liknar också, men då slås rader ihop.
  const raw = profile(tilt), smooth = (P, r) => { const o = new Float32Array(P.length); for (let i = 0; i < P.length; i++) { let s = 0, n = 0; for (let j = -2 * r; j <= 2 * r; j++) { const g = Math.exp(-j * j / (2 * r * r)); s += g * Math.min(P[i + j] || 0, 1e9); n += g; } o[i] = s / n; } return o; };
  const base = smooth(raw, Math.max(1, Math.round(size * 0.12))), mean = base.reduce((a, b) => a + b, 0) / base.length;
  const like = [];
  for (let d = Math.round(size * 0.8); d <= size * 3.2; d++) { let s = 0; for (let i = 0; i + d < base.length; i++) s += (base[i] - mean) * (base[i + d] - mean); like.push([d, s / (base.length - d)]); }
  const best = Math.max(...like.map(l => l[1])), hill = like.find(([, s], i) => i && i < like.length - 1 && s > best * 0.5 && s >= like[i - 1][1] && s >= like[i + 1][1]);
  const gap = hill ? hill[0] : size * 1.5; // ingen upprepning: troligen en enda rad
  const P = smooth(raw, Math.max(1, Math.round(gap * 0.13))), max = Math.max(...P), tops = [];
  for (let i = 1; i < P.length - 1; i++) if (P[i] > P[i - 1] && P[i] >= P[i + 1] && P[i] > max * 0.08) tops.push(i);
  // Två toppar för nära varandra är samma rad: behåll den starkaste
  tops.sort((a, b) => P[b] - P[a]);
  const mid = []; for (const t of tops) if (mid.every(m => Math.abs(m - t) > gap * 0.6)) mid.push(t);
  mid.sort((a, b) => a - b);
  // Varje streck hör till den rad där det mesta av dess bläck ligger
  const rows = mid.map(() => []);
  const near = i => { const x = i % W, y = (i - x) / W + tilt * x + W; let b = 0; for (let r = 1; r < mid.length; r++) if (Math.abs(mid[r] - y) < Math.abs(mid[b] - y)) b = r; return b; };
  // Bokstäver från två rader som rör vid varandra delas mitt emellan raderna
  const slice = (p, r) => { const px = p.px.filter(i => near(i) === r); let x0 = W, x1 = 0; for (const i of px) { const x = i % W; if (x < x0) x0 = x; if (x > x1) x1 = x; } return { x0, x1, px }; };
  for (const p of parts) {
    const hits = new Map();
    for (const i of p.px) { const b = near(i); hits.set(b, (hits.get(b) || 0) + 1); }
    for (const [r, n] of hits) if (n === Math.max(...hits.values()) || n > p.px.length * 0.3) { rows[r].push(n === p.px.length || n > p.px.length * 0.7 ? p : slice(p, r)); }
  }
  const out = [];
  rows.forEach((list, r) => {
    // En lucka på en femtedel av bilden är en ny spalt
    list.sort((a, b) => a.x0 - b.x0);
    const groups = []; for (const p of list) { const g = groups.at(-1); if (g && p.x0 - g.x1 < W * 0.2) { g.x1 = Math.max(g.x1, p.x1); g.list.push(p); } else groups.push({ x0: p.x0, x1: p.x1, list: [p] }); }
    for (const g of groups) {
      const n = g.list.reduce((s, p) => s + p.px.length, 0);
      if (g.x1 - g.x0 < gap * 0.5 || n < size * size * 0.1) continue;
      const c = mid[r] - W - tilt * (g.x0 + g.x1) / 2, half = gap * 0.62 + Math.abs(tilt) * (g.x1 - g.x0) / 2;
      const y0 = Math.max(0, c - half), y1 = Math.min(H, c + half);
      out.push({ x: g.x0 / W, y: y0 / H, w: (g.x1 - g.x0 + 1) / W, h: (y1 - y0) / H, ink: g.list.flatMap(p => p.px) });
    }
  });
  // Raderna på en lapp börjar ungefär lika långt in. Småbitar långt utanför är inte text.
  const left = out.map(b => b.x).sort((a, b) => a - b)[out.length >> 1];
  return out.filter(b => b.x + b.w > left - 0.02 && (b.w > 0.12 || Math.abs(b.x - left) < 0.15 || out.some(c => c !== b && Math.abs(c.y - b.y) < b.h * 0.4)));
}
/* Skriver rent raderna på vitt papper med luft emellan, utan linjer, skuggor och grannradernas bokstäver.
   Svar: { gray, W, H, bands: [{ row, y, h, x }] } i samma skala som bilden. */
function sheet(gray, W, H, rows) {
  const paper = blur(gray, W, H, Math.round(W / 24)), bands = [], pad = Math.round(Math.max(...rows.map(r => r.h * H)) * 0.4);
  let y = pad, wide = 0;
  for (const row of rows) {
    let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (const i of row.ink) { const x = i % W, v = (i - x) / W; if (x < x0) x0 = x; if (x > x1) x1 = x; if (v < y0) y0 = v; if (v > y1) y1 = v; }
    bands.push({ row, x: x0, y, top: y0, h: y1 - y0 + 1 }); y += y1 - y0 + 1 + pad; wide = Math.max(wide, x1 - x0 + 1);
  }
  const w = wide + 2 * pad, out = new Uint8ClampedArray(w * y).fill(255), R = Math.max(1, Math.round(W / 700));
  for (const b of bands) for (const i of b.row.ink) {
    const x = i % W, v = (i - x) / W;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const u = x + dx, t = v + dy; if (u < 0 || t < 0 || u >= W || t >= H) continue;
      const j = t * W + u, k = (t - b.top + b.y) * w + u - b.x + pad;
      if (k >= 0 && k < out.length) out[k] = Math.max(0, Math.min(255, (gray[j] / paper[j] - 0.45) * 460));
    }
  }
  return { gray: out, W: w, H: y, bands: bands.map(({ row, x, y, h }) => ({ row, x, y, h })) };
}
/* Läsningar av ett ark, med 0–1 som läge, får veta vilken rad de hör till. */
function attach(lines, sh, rows) {
  return lines.map(l => {
    const c = (l.y + l.h / 2) * sh.H;
    let hit = sh.bands[0]; for (const b of sh.bands) if (Math.abs(b.y + b.h / 2 - c) < Math.abs(hit.y + hit.h / 2 - c)) hit = b;
    return { ...l, row: rows.indexOf(hit.row) };
  });
}
/* Hur mycket arket ska skalas för att raderna ska bli lagom stora för textläsningen */
const zoom = (sh, H, rows) => { const h = rows.map(r => r.h * H / 1.24).sort((a, b) => a - b)[rows.length >> 1]; return Math.min(60 / h, 4500 / sh.H, 4000 / sh.W); };
const api = { find, sheet, attach, zoom };
if (typeof module !== 'undefined') module.exports = api; else root.Rader = api;
})(globalThis);
