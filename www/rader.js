// Hittar de skrivna raderna i ett foto av en lapp och skriver rent dem, utan att läsa dem.
// Textläsningen klarar rena rader på vitt papper mycket bättre än ett foto, och hoppar annars ibland över hela rader.
// Steg: hitta papperet, skilj pennan från papper, linjer och tryck, följ varje rad och skriv rent den.
// Inget gränssnitt här, så det går att testa i Node.
(root => {
const pct = (a, p) => a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0;
const sorted = a => Float32Array.from(a).sort();

/* Största (sign 1) eller minsta (sign -1) värde inom r i båda led */
function extreme(a, W, H, r, sign) {
  const t = new Float32Array(a.length), o = new Float32Array(a.length);
  const pass = (src, dst, n, m, at) => { for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { let v = src[at(i, j)]; for (let d = Math.max(0, i - r); d <= Math.min(n - 1, i + r); d++) { const q = src[at(d, j)]; if ((q - v) * sign > 0) v = q; } dst[at(i, j)] = v; } };
  pass(a, t, W, H, (i, j) => j * W + i); pass(t, o, H, W, (i, j) => i * W + j);
  return o;
}
function blur(a, W, H, r) {
  const S = new Float64Array((W + 1) * (H + 1)), out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) { let s = 0; for (let x = 0; x < W; x++) { s += a[y * W + x]; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + s; } }
  for (let y = 0; y < H; y++) {
    const t = Math.max(0, y - r) * (W + 1), b = Math.min(H, y + r + 1) * (W + 1), hh = (b - t) / (W + 1);
    for (let x = 0; x < W; x++) { const l = Math.max(0, x - r), q = Math.min(W, x + r + 1); out[y * W + x] = (S[b + q] - S[t + q] - S[b + l] + S[t + l]) / (hh * (q - l)); }
  }
  return out;
}

/* Papperet i grov skala: den största ljusa ytan utan skarpa kanter. Skuggor går bra eftersom de ändras långsamt.
   Svar: { f, w, h, on, bg } där bg är papperets färg per kanal, även under bläcket. */
function paper(px, W, H) {
  const f = Math.max(1, Math.round(W / 300)), w = Math.ceil(W / f), h = Math.ceil(H / f), ch = [0, 1, 2].map(() => new Float32Array(w * h));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) {
    // Ljusa sidan av rutan, men inte enstaka ljusa punkter: tunna streck försvinner
    const v5 = []; for (let v = y * f; v < Math.min(H, y * f + f); v++) for (let u = x * f; u < Math.min(W, x * f + f); u++) v5.push(px[4 * (v * W + u) + c]);
    v5.sort((a, b) => a - b); ch[c][y * w + x] = pct(v5, 0.7);
  }
  const bg = ch.map(a => { const o = extreme(extreme(a, w, h, 1, -1), w, h, 1, 1); return extreme(extreme(o, w, h, 3, 1), w, h, 3, -1); });
  const L = new Float32Array(w * h); for (let i = 0; i < L.length; i++) L[i] = bg[0][i] * 0.3 + bg[1][i] * 0.5 + bg[2][i] * 0.2;
  const id = new Int32Array(w * h), zones = [{}], top = pct(sorted(L), 0.97);
  const order = [...L.keys()].filter(i => L[i] > top * 0.35).sort((a, b) => L[b] - L[a]);
  for (const s of order) {
    if (id[s]) continue;
    const n = zones.length, st = [s], all = []; id[s] = n; let sum = 0;
    while (st.length) {
      const i = st.pop(), x = i % w, y = (i - x) / w; all.push(i); sum += L[i];
      for (const [u, v] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        const j = v * w + u; if (u < 0 || v < 0 || u >= w || v >= h || id[j]) continue;
        if (Math.abs(L[j] - L[i]) < L[i] * 0.035 && L[j] > top * 0.35) { id[j] = n; st.push(j); }
      }
    }
    zones.push({ n: all.length, L: sum / all.length, all });
  }
  const best = zones.slice(1).reduce((a, b) => b.n * b.L ** 2 > a.n * a.L ** 2 ? b : a);
  // Fyll hål: en ruta är papper om det finns papper åt alla fyra håll
  const p = new Uint8Array(w * h), on = new Uint8Array(w * h); for (const i of best.all) p[i] = 1;
  const l = new Int32Array(h).fill(w), r = new Int32Array(h).fill(-1), t = new Int32Array(w).fill(h), b = new Int32Array(w).fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p[y * w + x]) { if (x < l[y]) l[y] = x; if (x > r[y]) r[y] = x; if (y < t[x]) t[x] = y; if (y > b[x]) b[x] = y; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) on[y * w + x] = x >= l[y] && x <= r[y] && y >= t[x] && y <= b[x] ? 1 : 0;
  // Papperets färg under bläck och fläckar tas från papperet runt omkring
  const fill = bg.map(a => { const v = new Float32Array(w * h), m = new Float32Array(w * h); for (let i = 0; i < v.length; i++) if (p[i]) { v[i] = a[i]; m[i] = 1; }
    const out = new Float32Array(w * h); let left = null; for (const rad of [2, 6, 14, 40, 120, 400]) { const V = blur(v, w, h, rad), M = blur(m, w, h, rad); for (let i = 0; i < out.length; i++) if (!out[i] && M[i] > (rad < 400 ? 0.12 : 0)) out[i] = V[i] / M[i]; } return out; });
  return { f, w, h, on, bg: fill };
}

/* Bläck: d är hur mycket mörkare än papperet punkten är (0–1), blue om den drar åt blått. */
function inkMap(px, W, H, pg) {
  const d = new Float32Array(W * H), hue = new Float32Array(W * H);
  const { f, w, h, on, bg } = pg;
  for (let y = 0; y < H; y++) {
    const gy = Math.min(h - 1, Math.max(0, (y + 0.5) / f - 0.5)), y0 = gy | 0, y1 = Math.min(h - 1, y0 + 1), fy = gy - y0;
    for (let x = 0; x < W; x++) {
      const cell = Math.min(h - 1, y / f | 0) * w + Math.min(w - 1, x / f | 0); if (!on[cell]) continue;
      const gx = Math.min(w - 1, Math.max(0, (x + 0.5) / f - 0.5)), x0 = gx | 0, x1 = Math.min(w - 1, x0 + 1), fx = gx - x0;
      const q = [0, 1, 2].map(c => 0); let i = y * W + x;
      for (let c = 0; c < 3; c++) { const B = bg[c], v = (B[y0 * w + x0] * (1 - fx) + B[y0 * w + x1] * fx) * (1 - fy) + (B[y1 * w + x0] * (1 - fx) + B[y1 * w + x1] * fx) * fy; q[c] = 1 - px[4 * i + c] / Math.max(1, v); }
      d[i] = Math.max(0, q[0] * 0.55 + q[1] * 0.35 + q[2] * 0.1); hue[i] = q[0] - q[2];
    }
  }
  return { d, hue };
}

/* Långa räta linjer (linjering, ramar) tas bort där de inte korsas av pennan. dir 'h' eller 'v'. Svar: linjebitarna. */
function dropLines(ink, W, H, dir, d, hue, raw) {
  const s = 2, w = W / s | 0, h = H / s | 0, a = new Uint8Array(w * h), mark = new Uint8Array(w * h);
  for (let y = 0; y < h * s; y++) for (let x = 0; x < w * s; x++) if (ink[y * W + x]) a[(y / s | 0) * w + (x / s | 0)] = 1;
  const N = dir === 'h' ? w : h, M = dir === 'h' ? h : w, at = dir === 'h' ? (n, m) => m * w + n : (n, m) => n * w + m;
  const len = Math.round(w * (dir === 'h' ? 0.12 : 0.28)), need = len * 0.93, buf = new Uint8Array(N);
  for (let k = -0.2; k <= 0.2001; k += 0.0125) for (let c = -Math.round(N * 0.2); c < M + N * 0.2; c++) {
    let sum = 0;
    for (let n = 0; n < N; n++) {
      const m = Math.round(c + k * n); buf[n] = m >= 0 && m < M ? a[at(n, m)] : 0; sum += buf[n]; if (n >= len) sum -= buf[n - len];
      if (sum >= need && n >= len - 1) for (let q = n - (sum - buf[n] >= need && n > len ? 0 : len - 1); q <= n; q++) { const v = Math.round(c + k * q); if (v >= 0 && v < M) mark[at(q, v)] = 1; }
    }
  }
  // Linjens tjocklek tvärs över
  const run = (x, y) => { let n = 1; const dx = dir === 'h' ? 0 : 1, dy = 1 - dx; for (const g of [-1, 1]) for (let u = x + g * dx, v = y + g * dy; u >= 0 && v >= 0 && u < W && v < H && ink[v * W + u]; u += g * dx, v += g * dy) if (++n > 60) return n; return n; };
  const hits = [], thick = [];
  for (let y = 0; y < h * s; y++) for (let x = 0; x < w * s; x++) { const i = y * W + x; if (!ink[i]) continue; const X = x / s | 0, Y = y / s | 0; if (mark[Y * w + X] || (dir === 'h' ? (Y && mark[(Y - 1) * w + X]) || (Y < h - 1 && mark[(Y + 1) * w + X]) : (X && mark[Y * w + X - 1]) || (X < w - 1 && mark[Y * w + X + 1]))) { const r = run(x, y); hits.push(i, r); if (hits.length % 14 === 0) thick.push(r); } }
  if (!hits.length) return;
  const t = pct(sorted(thick), 0.5), thin = [], hues = []; for (let q = 0; q < hits.length; q += 2) if (hits[q + 1] <= t * 1.3 && q % 14 === 0) { thin.push(d[hits[q]]); hues.push(hue[hits[q]]); }
  // Linjens och pennans utseende: punkter som liknar pennan mer än linjen får vara kvar
  const ld = pct(sorted(thin), 0.6), lh = pct(sorted(hues), 0.5), po = [], ph = []; for (let i = 0; i < ink.length; i += 7) if (ink[i] && d[i] > ld * 1.05) { po.push(d[i]); ph.push(hue[i]); }
  const pd = pct(sorted(po), 0.6), phm = pct(sorted(ph), 0.5), clear = Math.hypot(pd - ld, phm - lh) > 0.12;
  const gone = []; for (let q = 0; q < hits.length; q += 2) { const i = hits[q]; if (hits[q + 1] <= Math.max(t * 1.7, 3) && (!clear || Math.hypot(d[i] - ld, hue[i] - lh) < Math.hypot(d[i] - pd, hue[i] - phm) || d[i] < ld)) gone.push(i); }
  for (const i of gone) { ink[i] = 0; raw[i] *= 0.15; }
}

function parts(ink, W, H, d, hue, pg) {
  const { f, w, h, on } = pg, edge = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (x + u >= 0 && x + u < w && y + v >= 0 && y + v < h && !on[(y + v) * w + x + u]) edge[y * w + x] = 1;
  const seen = new Uint8Array(W * H), out = [], st = [];
  for (let s = 0; s < ink.length; s++) {
    if (!ink[s] || seen[s]) continue;
    let x0 = W, x1 = 0, y0 = H, y1 = 0, D = 0, C = 0, rim = 0, rand = 0; const px = []; st.push(s); seen[s] = 1;
    while (st.length) {
      const i = st.pop(), x = i % W, y = (i - x) / W; px.push(i); D += d[i]; C += hue[i]; rand += edge[(y / f | 0) * w + (x / f | 0)];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (!ink[i - 1] || !ink[i + 1] || !ink[i - W] || !ink[i + W]) rim++;
      for (let v = Math.max(0, y - 1); v <= Math.min(H - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(W - 1, x + 1); u++) { const j = v * W + u; if (ink[j] && !seen[j]) { seen[j] = 1; st.push(j); } }
    }
    out.push({ x0, x1, y0, y1, w: x1 - x0 + 1, h: y1 - y0 + 1, n: px.length, px, d: D / px.length, hue: C / D, thick: px.length / rim, edge: rand > 3 });
  }
  return out;
}

/* px: RGBA. Svar: { rows, ink } med rows [{ x, y, w, h, ink, wide }] uppifrån och ner, i delar av bilden. */
function find(px, W, H, dbg) {
  const pg = paper(px, W, H), { d, hue } = inkMap(px, W, H, pg), none = { rows: [], d, pen: 1 };
  const soft = blur(d, W, H, 1), some = []; for (let i = 0; i < soft.length; i += 3) if (soft[i] > 0.16) some.push(soft[i]);
  if (some.length < 30) return none;
  const pen = pct(sorted(some), 0.8), ink = new Uint8Array(W * H), cut = Math.max(0.1, pen * 0.36); for (let i = 0; i < ink.length; i++) ink[i] = soft[i] > cut ? 1 : 0;
  const tint = blur(hue, W, H, 1); dropLines(ink, W, H, 'h', soft, tint, d); dropLines(ink, W, H, 'v', soft, tint, d);
  let all = parts(ink, W, H, soft, hue, pg).filter(p => p.n > W * W / 90000 && p.h < Math.max(W * 0.22, H * 0.17) && p.w < W * 0.8 && p.n < W * W / 60);
  if (!all.length) return none;
  // Pennan: vanligaste färg och tjocklek bland bokstavsstora streck
  const letters = all.filter(p => p.h > W * 0.012 && p.w > W * 0.008), mass = letters.reduce((s, p) => s + p.n, 0), blue = letters.filter(p => p.hue > 0.12).reduce((s, p) => s + p.n, 0) > mass * 0.4;
  const tone = pct(sorted(letters.map(p => p.hue)), 0.5);
  const own = blue ? letters.filter(p => p.hue > 0.12) : letters, th = pct(sorted(own.map(p => p.thick)), 0.5), dark = pct(sorted(own.map(p => p.d)), 0.5);
  if (dbg) Object.assign(dbg, { pen, blue: tone, th, dark, page: pg, all });
  const straight = p => { if (p.w < W * 0.08) return false; let n = p.n, sx = 0, sy = 0, xx = 0, xy = 0, yy = 0; for (const i of p.px) { const x = i % W - p.x0, y = (i - i % W) / W - p.y0; sx += x; sy += y; xx += x * x; xy += x * y; yy += y * y; } const a = (n * xy - sx * sy) / (n * xx - sx * sx), v = (yy - sy * sy / n - a * (xy - sx * sy / n)) / n; return Math.sqrt(Math.max(0, v)) < th * 2.4; };
  const solid = p => p.n > p.w * p.h * 0.72 && Math.min(p.w, p.h) > th * 3.5;
  all = all.filter(p => !straight(p) && !solid(p) && p.thick < th * 2.2 && p.d > dark * 0.5 && (p.hue > tone - 0.22 || p.hue > 0.02 && p.d > dark) && (!p.edge || p.hue > Math.max(0.2, tone - 0.15)) && !(p.w > p.h * 14));
  return { rows: lines(all, W, H, dbg), d, pen };
}

/* Följer raderna: bläcket smetas ut i sidled och varje rad blir en ås som får luta och svänga. */
function lines(all, W, H, dbg) {
  const s = Math.max(1, Math.round(W / 500)), w = Math.ceil(W / s), h = Math.ceil(H / s), m = new Float32Array(w * h);
  for (const p of all) for (const i of p.px) { const x = i % W; m[((i - x) / W / s | 0) * w + (x / s | 0)] += 1 / (s * s); }
  // Lutning och radavstånd mäts i smala remsor, så att de tål att lappen är sned
  const big = all.filter(p => p.h > W * 0.01), size = pct(sorted(big.map(p => p.h)), 0.7) / s || 10, strip = Math.round(size * 3);
  let tilt = 0, top = 0;
  for (let k = -0.2; k <= 0.201; k += 0.01) { let sc = 0; for (let x0 = 0; x0 < w; x0 += strip * 3) { const P = new Float32Array(h + 2 * w); for (let x = x0; x < Math.min(w, x0 + strip * 3); x++) for (let y = 0; y < h; y++) if (m[y * w + x]) P[Math.round(y + k * x) + w] += m[y * w + x]; for (const v of P) sc += v * v; } sc *= 1 - Math.abs(k) * 0.4; if (sc > top) { top = sc; tilt = k; } }
  const like = []; for (let g = Math.round(size * 0.7); g <= size * 3; g++) like.push([g, 0, 0]);
  for (let x0 = 0; x0 < w; x0 += strip) {
    const P = new Float32Array(h), Q = new Float32Array(h); for (let x = x0; x < Math.min(w, x0 + strip); x++) for (let y = 0; y < h; y++) if (m[y * w + x]) { const v = Math.round(y + tilt * (x - x0)); if (v >= 0 && v < h) P[v] += m[y * w + x]; }
    const r = Math.max(1, Math.round(size * 0.12)); for (let y = 0; y < h; y++) { let a = 0; for (let j = -r; j <= r; j++) a += P[y + j] || 0; Q[y] = a; }
    const a = Q.findIndex(v => v), b = h - 1 - [...Q].reverse().findIndex(v => v); if (a < 0 || b - a < size * 2) continue;
    let mean = 0; for (let y = a; y <= b; y++) mean += Q[y] / (b - a + 1);
    for (const l of like) for (let y = a; y + l[0] <= b; y++) { l[1] += (Q[y] - mean) * (Q[y + l[0]] - mean); l[2]++; }
  }
  const val = like.map(l => l[2] ? l[1] / l[2] : 0), sm = val.map((_, i) => ((val[i - 1] ?? val[i]) + 2 * val[i] + (val[i + 1] ?? val[i])) / 4), best = Math.max(...sm);
  const hi = sm.findIndex((v, i) => i && i < sm.length - 1 && v > best * 0.45 && v > 0 && v >= sm[i - 1] && v >= sm[i + 1]), gap = hi > 0 ? like[hi][0] : size * 1.4;
  if (dbg) Object.assign(dbg, { tilt, gap: gap * s, size: size * s });
  // Smeta ut längs lutningen
  const sx = gap * 0.75, sy = gap * 0.17, G = (r, sg) => Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sg * sg))), rx = Math.ceil(sx * 2), ry = Math.ceil(sy * 2.5), gx = G(rx, sx), gy = G(ry, sy);
  const t = new Float32Array(w * h), S = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = Math.min(1, m[y * w + x]); if (v) for (let j = -rx; j <= rx; j++) { const u = x + j, q = Math.round(y - tilt * j); if (u >= 0 && u < w && q >= 0 && q < h) t[q * w + u] += v * gx[j + rx]; } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0; for (let j = -ry; j <= ry; j++) if (y + j >= 0 && y + j < h) a += t[(y + j) * w + x] * gy[j + ry]; S[y * w + x] = a; }
  const strong = pct(sorted(S.filter(v => v > 0.01)), 0.9), ridges = [], live = [];
  const near = Math.max(1, Math.round(gap * 0.3));
  for (let x = 0; x < w; x++) {
    const tops = [];
    for (let y = 1; y < h - 1; y++) { const v = S[y * w + x]; if (v < strong * 0.12) continue; let ok = true; for (let j = -near; j <= near && ok; j++) if (j && y + j >= 0 && y + j < h && (S[(y + j) * w + x] > v || (S[(y + j) * w + x] === v && j < 0))) ok = false; if (ok) tops.push(y); }
    for (const y of tops) {
      let r = null, bd = Math.max(1.6, gap * 0.12); for (const q of live) if (q.end === x - 1) { const e = Math.abs(q.ys.at(-1) - y); if (e <= bd) { bd = e; r = q; } }
      if (r) { r.ys.push(y); r.end = x; r.sum += S[y * w + x]; } else { r = { start: x, end: x, ys: [y], sum: S[y * w + x] }; live.push(r); ridges.push(r); }
    }
  }
  // Bitar av samma rad fogas ihop
  const L = ridges.filter(r => r.end - r.start > gap * 0.35).sort((a, b) => b.end - b.start - a.end + a.start).map(r => ({ segs: [r], a: r.start, b: r.end, sum: r.sum }));
  const yAt = (l, x) => { let r = l.segs[0], dd = 1e9; for (const q of l.segs) { const e = x < q.start ? q.start - x : x > q.end ? x - q.end : 0; if (e < dd) { dd = e; r = q; } } const c = Math.round(Math.max(r.start, Math.min(r.end, x))); return r.ys[c - r.start] - tilt * (x - c); };
  for (;;) {
    let bc = 1e9, hit = null;
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const A = L[i], B = L[j], left = A.a < B.a ? A : B, right = left === A ? B : A, hole = right.a - left.b; if (hole > gap * 2 || hole < -gap * 0.5) continue;
      const x = (left.b + right.a) / 2, dy = Math.abs(yAt(left, x) - yAt(right, x)); if (dy > gap * 0.32) continue;
      const c = Math.max(0, hole) + dy * 2; if (c < bc) { bc = c; hit = [i, j]; }
    }
    if (!hit) break;
    const [A, B] = hit.map(i => L[i]); A.segs.push(...B.segs); A.a = Math.min(A.a, B.a); A.b = Math.max(A.b, B.b); A.sum += B.sum; L.splice(hit[1], 1);
  }
  // Varje streck går till närmaste rad. Streck som sträcker sig över flera rader delas.
  const rows = L.map(() => []), g = gap * s, pick = (x, y, reach) => { let bi = -1, bd = gap * 0.75; for (let i = 0; i < L.length; i++) { const l = L[i], off = Math.max(l.a - x, x - l.b, 0); if (off > gap * reach) continue; const e = Math.abs(yAt(l, x) - y) + off * 0.08; if (e < bd) { bd = e; bi = i; } } return bi; };
  const put = (r, q) => { rows[r].push(q); L[r].a = Math.min(L[r].a, q.x0 / s); L[r].b = Math.max(L[r].b, q.x1 / s); };
  const piece = (p, px) => { let x0 = W, x1 = 0, y0 = H, y1 = 0; for (const i of px) { const x = i % W, y = (i - x) / W; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x0, x1, y0, y1, px, h: y1 - y0 + 1 }; };
  const later = [], dot = Math.min(g * 0.3, size * s * 0.42); // mindre än så är det en prick, inte en bokstav
  for (const p of [...all].sort((a, b) => b.n - a.n)) {
    if (p.h < dot && p.w < dot * 1.5) { later.push(p); continue; }
    const hit = new Map(), who = new Int16Array(p.px.length); p.px.forEach((i, q) => { const x = i % W, r = pick(x / s, (i - x) / W / s, 1.3); who[q] = r; if (r >= 0) hit.set(r, (hit.get(r) || 0) + 1); });
    const best = [...hit].sort((a, b) => b[1] - a[1]); if (!best.length) continue;
    // En underslinga (g, j, p) slutar mitt i raden under men hör till raden där den börjar
    if (best.length > 1 && p.w < g * 1.1) { const c = r => yAt(L[r], (p.x0 + p.x1) / 2 / s) * s, [up, low] = [best[0][0], best[1][0]].sort((a, b) => c(a) - c(b)); if (p.y0 > c(up) - g * 0.4 && p.y0 < c(up) + g * 0.25 && p.y1 < c(low) + g * 0.12) { put(up, p); continue; } }
    const keep = p.h < g * 1.1 ? best.slice(0, 1) : best.filter(([, n]) => n > p.n * 0.3 || (p.h > g * 1.5 && n > g * p.thick * 1.5));
    if (keep.length < 2) put(best[0][0], p);
    else for (const [r] of keep) put(r, piece(p, p.px.filter((_, q) => who[q] === r || (r === best[0][0] && !keep.some(k => k[0] === who[q])))));
  }
  // Prickar och ringar hör till bokstaven under, inte till raden ovanför
  for (const p of later) {
    let bi = -1, bc = g * 0.7;
    rows.forEach((list, r) => { for (const q of list) { if (q.small || q.x1 < p.x0 - g * 0.25 || q.x0 > p.x1 + g * 0.25) continue; const c = p.y1 < q.y0 ? q.y0 - p.y1 : p.y0 > q.y1 ? p.y0 - q.y1 + g * 0.3 : (p.y0 + p.y1) / 2 > (q.y0 + q.y1) / 2 + g * 0.35 ? g * 0.35 : 0; const e = c + Math.abs(yAt(L[r], p.x0 / s) * s - p.y1) * 0.12; if (e < bc) { bc = e; bi = r; } } });
    if (bi < 0) bi = pick((p.x0 + p.x1) / 2 / s, (p.y0 + p.y1) / 2 / s, 0.6);
    if (bi >= 0) rows[bi].push({ ...p, small: true });
  }
  const out = [];
  // En stor lucka betyder en ny spalt, alltså en egen vara
  const bits = rows.flatMap((list, r) => { const big = list.filter(p => !p.small).sort((a, b) => a.x0 - b.x0), cut = []; let end = 0; for (const p of big) { if (cut.length && p.x0 - end > g * 1.3) cut.push(p.x0); else if (!cut.length) cut.push(p.x0); end = Math.max(end, p.x1); }
    return cut.map((x, k) => [list.filter(p => { const c = p.small ? (p.x0 + p.x1) / 2 + g * 0.3 : p.x0; return (k === 0 || c >= x) && (k === cut.length - 1 || c < cut[k + 1]); }), r]); });
  bits.forEach(([list, r]) => {
    // Lösa småprickar långt från orden är skräp
    const real = list.filter(p => !p.small); if (!real.some(p => p.h > dot * 1.1)) return;
    list = list.filter(p => !p.small || real.some(q => p.x1 > q.x0 - g * 0.7 && p.x0 < q.x1 + g * 0.7));
    const ink = list.flatMap(p => p.px); if (ink.length < (size * s) ** 2 * 0.12 || !list.some(p => !p.small)) return;
    let x0 = W, x1 = 0; const cols = new Uint8Array(W); for (const i of ink) { const x = i % W; cols[x] = 1; if (x < x0) x0 = x; if (x > x1) x1 = x; }
    if (x1 - x0 < gap * s * 0.35) return;
    let run = 0, wide = 0; for (let x = x0; x <= x1; x++) { run = cols[x] ? 0 : run + 1; if (run > wide) wide = run; }
    const ya = yAt(L[r], x0 / s) * s, yb = yAt(L[r], x1 / s) * s, a = Math.max(0, Math.min(ya, yb) - gap * s * 0.6), b = Math.min(H, Math.max(ya, yb) + gap * s * 0.6);
    out.push({ slope: x1 - x0 > gap * s * 1.5 ? (yb - ya) / (x1 - x0) : -tilt, x: x0 / W, y: a / H, w: (x1 - x0 + 1) / W, h: (b - a) / H, wide: wide / (gap * s), pitch: gap * s / H, ink });
  });
  return out.sort((a, b) => a.y + a.h / 2 - b.y - b.h / 2);
}
/* Skriver rent raderna på vitt papper: uträtade, med luft emellan och utan linjer, skuggor och grannradernas bokstäver.
   Svar: { gray, W, H, bands: [{ row, y, h }] } i samma skala som bilden. */
function sheet({ rows, d, pen }, W, H) {
  const step = Math.round(pct(sorted(rows.map(r => r.pitch)), 0.5) * H), pad = Math.round(step * 0.45), bands = [];
  let y = pad, wide = 0;
  for (const row of rows) {
    const cx = Math.round((row.x + row.w / 2) * W), at = i => { const x = i % W; return Math.round((i - x) / W - row.slope * (x - cx)); };
    let x0 = W, x1 = 0, y0 = 1e9, y1 = -1e9;
    for (const i of row.ink) { const x = i % W, v = at(i); if (x < x0) x0 = x; if (x > x1) x1 = x; if (v < y0) y0 = v; if (v > y1) y1 = v; }
    bands.push({ row, x: x0, y, top: y0, h: y1 - y0 + 1, cx }); y += y1 - y0 + 1 + pad; wide = Math.max(wide, x1 - x0 + 1);
  }
  const w = wide + 2 * pad, out = new Uint8ClampedArray(w * y).fill(255), R = Math.max(1, Math.round(step / 60));
  for (const b of bands) for (const i of b.row.ink) {
    const x = i % W, v = (i - x) / W, off = Math.round(-b.row.slope * (x - b.cx)) - b.top + b.y;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const u = x + dx, t = v + dy; if (u < 0 || t < 0 || u >= W || t >= H) continue;
      const k = (t + off) * w + u - b.x + pad, g = 255 * (1.12 - d[t * W + u] / pen);
      if (k >= 0 && k < out.length && g < out[k]) out[k] = g;
    }
  }
  return { gray: out, W: w, H: y, step, bands: bands.map(({ row, y, h }) => ({ row, y, h })) };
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
const zoom = (sh, size = 60) => Math.min(size / sh.step, 4500 / sh.H, 4000 / sh.W);
const api = { find, sheet, attach, zoom };
if (typeof module !== 'undefined') module.exports = api; else root.Rader = api;
})(globalThis);
