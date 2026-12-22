// Vet vilken avdelning en vara hör till och tolkar rader från en fotad lista. Inget gränssnitt här, så det går att testa i Node.
(root => {
const OTHER = 'Övrigt';
const WORDS = {
'Frukt & grönt': 'potatis tomat tomater gurka sallad isbergssallad ruccola spenat lök rödlök vitlök purjo purjolök morot morötter paprika avokado banan bananer äpple äpplen päron apelsin apelsiner clementin clementiner citron lime druvor vindruvor melon mango kiwi ananas bär jordgubbar hallon blåbär svamp champinjoner broccoli blomkål kål grönkål vitkål rödkål brysselkål rödbetor palsternacka rotselleri selleri zucchini aubergine squash majskolv ingefära chilifrukt jalapeño basilika persilja dill gräslök koriander mynta rosmarin timjan sparris rädisor pumpa granatäpple dadlar fikon frukt grönsaker örter blommor tulpaner hyacint',
'Mejeri & ägg': 'mjölk fil yoghurt kvarg grädde vispgrädde smör margarin ägg fraiche keso halloumi mozzarella ricotta mascarpone gräddfil smördeg pizzadeg pajdeg jäst juice havredryck havremjölk matlagningsgrädde bregott risifrutti pudding tofu',
'Frys': 'glass fryspizza pommes fiskpinnar isbitar sorbet',
'Ost & chark': 'ost feta fetaost vitost färskost getost philadelphia cheddar brie gouda parmesan camembert gruyere prästost herrgård herrgårdsost ädelost dessertost skinka salami korv falukorv prosciutto chorizo bacon leverpastej pastej pålägg kaltbach hummus tapenade rostbiff prinskorv julskinka',
'Kött': 'kött köttfärs blandfärs nötfärs färs biff kyckling kycklingfilé entrecote entrecôte fläsk fläskfilé filé revben revbensspjäll högrev lamm kalkon kotlett karré köttbullar vilt älg stek lax torsk fisk räkor sill skaldjur kaviar rom gravlax',
'Skafferi': 'pasta spaghetti makaroner ris nudlar mjöl vetemjöl socker strösocker florsocker salt peppar svartpeppar krydda kryddor kanel kardemumma tortilla tortillabröd taco tacos kaka kakor kaffe te kakao müsli flingor havregryn gryn couscous quinoa linser olja olivolja rapsolja vinäger soja ketchup senap majonnäs sås sylt hjortronsylt marmelad honung sirap buljong fond bakpulver vaniljsocker ströbröd mandel russin saffran pepparkakor dragon choklad mjölkchoklad blockchoklad pesto soppa salsa glögg pepparkaksdeg jordnötssmör risgrynsgröt pulver potatismos mos',
'Bröd': 'bröd knäckebröd limpa baguette bulle bullar fralla frallor levain toast skorpor lussekatt lussekatter lussebulle lussebullar kex korvbröd hamburgerbröd',
'Konserv': 'konserv konserver oliver tonfisk makrill sardiner ansjovis bönor kikärtor majs passata tomatpuré kokosmjölk kapris',
'Husdjur': 'kattmat kattsand kattgodis kattströ hundmat hundgodis hundben tuggben hundpåsar fågelfrö fågelmat talgbollar kaninmat hö',
'Hem': 'tandkräm tandborste schampo balsam tvål duschkräm deodorant toalettpapper toapapper hushållspapper servetter servett tvättmedel tvättpulver sköljmedel diskmedel disktabletter maskindiskmedel rengöring svamptrasa disktrasa påsar soppåsar fryspåsar plastpåsar folie plastfolie bakplåtspapper blöjor bindor tamponger plåster batteri batterier glödlampa glödlampor ljus värmeljus tändstickor muggar tallrikar presentpapper tops bomullstops bomullspads rakblad hårspray',
'Dryck': 'läsk cola fanta sprite pepsi vatten bubbelvatten mineralvatten must julmust öl lättöl cider vin saft energidryck tonic loka ramlösa dryck trocadero',
'Snacks': 'chips dipp dippmix popcorn nötter cashewnötter jordnötter ostbågar godis lösgodis lakrits polkagrisar praliner chokladkartong tuggummi snacks saltpinnar'
};
const KEYS = Object.entries(WORDS).flatMap(([d, t]) => t.split(' ').map(k => ({ k, d, re: new RegExp(k, 'g') })));
const VOCAB = [...new Set(KEYS.map(x => x.k))];
const KNOWN = new Set(VOCAB);
// Vanliga ord som inte är varor och aldrig ska "rättas"
const PLAIN = new Set('gärna gröna gröt röda gula vita svart stora stor liten små hård hårda fryst frysta torkad torkade färsk färska riven rivet rökt rökta saker till eller och med utan samt bara extra lite hela malda malet mellan mild stark light laktosfri glutenfri vegansk ekologisk lufttorkad kola paket burk burkar flaska'.split(' '));

/* Svenska sammansättningar: ordet längst bak avgör, sedan längsta träffen. */
function guess(name) {
  const t = name.toLowerCase();
  if (/(^|\s)(fryst|frysta)/.test(t)) return 'Frys';
  if (/krossade|passerade|soltorkade|(^|\s)burk/.test(t)) return 'Konserv';
  for (const u of [t.split(/\s(?:till|med|i|för)\s|[,(]/)[0], t]) {
    let best = null;
    for (const { k, d, re } of KEYS) for (const m of u.matchAll(re)) {
      const end = m.index + k.length, after = u.slice(end).match(/^\p{L}*/u)[0];
      if (k.length < 3 && (after || /\p{L}$/u.test(u.slice(0, m.index)))) continue;
      if (k.length < 5 && !/^(ar|er|or|en|n|et|r|s)?$/.test(after)) continue;
      if (!best || end > best.end || (end === best.end && k.length > best.len)) best = { end, len: k.length, d };
    }
    if (best) return best.d;
  }
  return OTHER;
}

// Avstånd mellan ord där bokstäver som liknar varandra i handstil kostar mindre
const ALIKE = ['uvn', 'aåäo', 'oöå', 'ecé', 'ilj1t', 'rnv', 'gqy', 'hkb', 'mn', 'ñn', 'zs', 'pg', 'dcl', 'fst'];
const swap = (a, b) => a === b ? 0 : ALIKE.some(g => g.includes(a) && g.includes(b)) ? 0.5 : 1;
function dist(a, b) {
  let p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + swap(a[i - 1], b[j - 1]));
    p = c;
  }
  return p[b.length];
}
function fixWord(w) {
  const l = w.toLowerCase();
  if (l.length < 4 || KNOWN.has(l) || PLAIN.has(l) || /\d/.test(l)) return w;
  const max = l.length < 5 ? 0.5 : l.length < 7 ? 1 : l.length < 10 ? 1.5 : 2;
  let best = null, tie = false;
  for (const v of VOCAB) {
    if (v.length < 4 || Math.abs(v.length - l.length) > max) continue;
    const d = dist(l, v);
    if (d > max) continue;
    if (!best || d < best.d) { best = { v, d }; tie = false; } else if (d === best.d) tie = true;
  }
  return best && !tie ? best.v : w;
}
const cap = s => s && s[0].toUpperCase() + s.slice(1);
const fix = s => cap(s.replace(/\p{L}+/gu, fixWord));

const UNIT = 'st|pkt|paket|förp|l|liter|cl|dl|kg|g|gram|hg|burkar|burk|påsar|påse|flaskor|flaska|askar';
/* "Cheddar x2" → { name: 'Cheddar', qty: '×2' } */
function splitQty(s) {
  s = s.trim().replace(/\s+/g, ' ');
  let m;
  if ((m = s.match(/^(.*\S)\s*(?:\s|(?<=\p{L}))[x×*]\s?(\d{1,2})$/iu))) return { name: m[1], qty: '×' + m[2] };
  if ((m = s.match(/^(\d{1,2})\s?[x×*]\s?(\D.*)$/i))) return { name: m[2], qty: '×' + m[1] };
  if ((m = s.match(new RegExp(`^(\\d+(?:[.,]\\d+)?)\\s?(${UNIT})\\s+(.+)$`, 'i')))) return { name: m[3], qty: m[1] + ' ' + m[2] };
  if ((m = s.match(new RegExp(`^(.+?)\\s+(\\d+(?:[.,]\\d+)?)\\s?(${UNIT})$`, 'i')))) return { name: m[1], qty: m[2] + ' ' + m[3] };
  if ((m = s.match(/^(\d{1,2})\s+(\p{L}.*)$/u))) return { name: m[2], qty: '×' + m[1] };
  if ((m = s.match(/^(.*\p{L})\s+(\d{1,2})$/u))) return { name: m[1], qty: '×' + m[2] };
  return { name: s, qty: '' };
}

const known = s => guess(s) !== OTHER;
function pieces(t) {
  return t.split(/,(?!\d)|;/).flatMap(p => {
    const q = p.split(/\s*(?:&|\+|\soch\s)\s*/);
    return q.length > 1 && q.every(x => x.trim() && known(fix(x))) ? q : [p];
  }).map(p => p.trim().replace(/^[\s.\-–:]+|[\s.\-–:]+$/g, '')).filter(p => (p.match(/\p{L}/gu) || []).length > 1);
}
// Välj den av Apples gissningar som innehåller flest kända varor
function pick(line) {
  const c = line.candidates?.length ? line.candidates : [{ text: line.text, confidence: 1 }];
  const score = x => {
    const w = x.text.toLowerCase().match(/\p{L}{3,}/gu) || [];
    return x.confidence + (w.length ? w.filter(v => KNOWN.has(v) || PLAIN.has(v)).length / w.length : 0);
  };
  return c.reduce((a, b) => score(b) > score(a) ? b : a).text;
}
/* lines: [{ text, candidates, x, y, w, h }] med 0–1 och origo uppe till vänster.
   Svar: [{ name, qty, read, dept, box }] där read är det som faktiskt lästes. */
function parse(lines) {
  const out = [];
  const rows = [...lines].sort((a, b) => (a.y + a.h / 2) - (b.y + b.h / 2) || a.x - b.x);
  for (const line of rows) {
    let t = pick(line).replace(/^[\s\-–•*·○□☐✓✔[\]()]+/, '').replace(/^\d{1,2}[.)]\s+/, ''), head = '';
    const m = t.match(/^(\p{L}[\p{L} ]{1,18}):\s*(.*)$/u);
    if (m) { head = guess(fix(m[1])); t = m[2]; if (!t) continue; }
    for (const p of pieces(t)) {
      const { name, qty } = splitQty(p), good = fix(name), d = guess(good);
      out.push({ name: good, qty, read: cap(name), dept: d === OTHER && head && head !== OTHER ? head : '', box: { x: line.x, y: line.y, w: line.w, h: line.h } });
    }
  }
  return out;
}
const api = { OTHER, DEPTS: Object.keys(WORDS), VOCAB, guess, fix, splitQty, parse, cap };
if (typeof module !== 'undefined') module.exports = api; else root.Lexikon = api;
})(globalThis);
