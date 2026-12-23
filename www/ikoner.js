// Avdelningarnas ikoner och färger, samt butikernas färger.
const Utseende = (() => {
  const D = {
    'Frukt & grönt': ['#4c8f22', 'M12 8c-2.2-2-6.5-1.2-6.5 3.300C5.5 15.8 8 20 10 20c.8 0 1.2-.5 2-.5s1.2.5 2 .5c2 0 4.5-4.2 4.5-8.700C18.5 6.8 14.2 6 12 8zM12 8c0-2.2.9-4 3-4.8'],
    'Mejeri & ägg': ['#2f74c0', 'M8 9.500L10 4h4l2 5.500V20H8zM8 9.500h8M8 14.500h8'],
    'Frys': ['#1787a6', 'M12 3v18M4.2 7.500l15.6 9M19.8 7.500l-15.6 9M9.7 4.500L12 6.800l2.3-2.300M9.7 19.500l2.3-2.3 2.3 2.3'],
    'Ost & chark': ['#b07300', 'M3.5 13L15 5.500c3 .3 5.5 3.7 5.5 7.500zM3.5 13v6h17v-6M8.5 16h.01M15 16.300h.01'],
    'Kött': ['#b9413a', 'M14.5 4C10.5 4 7.5 8 7.5 11.500c0 1.3.5 2.3 1.2 3L5.6 17.600a1.7 1.7 0 1 0 .8 .8 1.7 1.7 0 1 0 .8 .8L10 16c.7.5 1.6.8 2.5.8 4 0 7.5-3 7.5-7S18.5 4 14.5 4z'],
    'Bröd': ['#a0622a', 'M5.5 11.500C2.8 10 3.5 6 7.5 6h9c4 0 4.7 4 2 5.500V19h-13zM10 10.500v3M14 10.500v3'],
    'Husdjur': ['#80589f', 'M12 12.500c-2.8 0-4.8 2.6-4.8 4.600S9 19.5 12 19.500s4.8-.4 4.8-2.4-2-4.6-4.8-4.600zM6 10.500v1M9.5 6v1.500M14.5 6v1.500M18 10.500v1'],
    'Skafferi': ['#8a6d1d', 'M7.5 4h9v3h-9zM8 7c-1.7.8-2 1.8-2 3.500V20h12v-9.500C18 8.8 17.7 7.8 16 7M6 12h12M6 16h12'],
    'Konserv': ['#5f6f7e', 'M6 6.500C6 4.4 18 4.4 18 6.500S6 8.6 6 6.500zM6 6.500v11c0 2.1 12 2.1 12 0v-11M6 12c0 2.1 12 2.1 12 0'],
    'Dryck': ['#0f7f78', 'M10 3h4v4c0 2 2.5 3 2.5 6v8h-9v-8c0-3 2.5-4 2.5-6zM7.5 14.500h9'],
    'Snacks': ['#c2407a', 'M12 7.500a4.5 4.5 0 1 0 0 9 4.5 4.5 0 1 0 0-9zM8 10L3.5 7.500v9L8 14M16 10l4.5-2.500v9L16 14'],
    'Hem': ['#4a62c0', 'M9 10h6l1.5 4v7h-9v-7zM10 10V5.500h5M15 3.800v3.400M18.5 4h.01M18.5 7h.01']
  };
  const REST = ['#77706a', 'M4 10h16l-2 9.500H6zM8 10l3-6M16 10l-3-6M10 13.500v3M14 13.500v3'];
  const COLORS = { green: ['Grön', '#0b7a43'], red: ['Röd', '#cf1f2e'], blue: ['Blå', '#1c5fbd'], orange: ['Orange', '#bd4d08'], purple: ['Lila', '#7440ad'], teal: ['Turkos', '#0b7280'] };
  const NS = 'http://www.w3.org/2000/svg';
  function svg(d, cls) {
    const s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls);
    p.setAttribute('d', d); s.append(p); return s;
  }
  function icon(dept) { const [c, d] = D[dept] || REST, s = svg(d, 'ic'); s.style.setProperty('--d', c); return s; }
  // Vald färg gäller. Annars grön för Coop, röd för ICA och nästa lediga för övriga.
  function color(store, stores) {
    if (COLORS[store.color]) return store.color;
    if (/\bcoop\b/i.test(store.name)) return 'green';
    if (/\bica\b/i.test(store.name)) return 'red';
    const free = ['blue', 'orange', 'purple', 'teal'], other = stores.filter(s => !COLORS[s.color] && !/\b(coop|ica)\b/i.test(s.name));
    return free[Math.max(0, other.indexOf(store)) % free.length];
  }
  return { icon, svg, color, COLORS, TICK: 'M5 12.500l4.5 4.500L19 7.5' };
})();
