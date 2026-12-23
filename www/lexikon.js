// Vet vilken avdelning en vara hör till och tolkar rader från en fotad lista. Inget gränssnitt här, så det går att testa i Node.
(root => {
const OTHER = 'Övrigt';
const WORDS = {
'Frukt & grönt': 'potatis tomat tomater gurka sallad isbergssallad ruccola spenat lök rödlök vitlök purjo purjolök morot morötter paprika avokado banan bananer äpple äpplen päron apelsin apelsiner clementin clementiner citron lime druvor vindruvor melon mango kiwi ananas bär jordgubbar hallon blåbär svamp champinjoner broccoli blomkål kål grönkål vitkål rödkål brysselkål rödbetor palsternacka rotselleri selleri zucchini aubergine squash majskolv ingefära chilifrukt jalapeño basilika persilja dill gräslök koriander mynta rosmarin timjan sparris rädisor pumpa granatäpple dadlar fikon frukt grönsaker örter blommor tulpaner hyacint nektariner persikor plommon aprikoser körsbär björnbär vattenmelon honungsmelon grapefrukt pomelo passionsfrukt papaya litchi kastanjer rucola machesallad romansallad hjärtsallad babyspenat spetskål savojkål mangold fänkål rättika jordärtskocka jordärtskockor kronärtskocka sötpotatis färskpotatis bakpotatis mandelpotatis salladslök schalottenlök silverlök charlottenlök körsbärstomater kvisttomater cocktailtomater kantareller portabello shiitake ostronskivling sockerärtor salvia oregano citrongräs chili pepparrot alfalfa groddar solrosskott julgran amaryllis krukväxt satsumas',
'Mejeri & ägg': 'mjölk fil yoghurt kvarg grädde vispgrädde smör margarin ägg fraiche keso halloumi mozzarella ricotta mascarpone gräddfil smördeg pizzadeg pajdeg jäst juice havredryck havremjölk matlagningsgrädde bregott risifrutti pudding tofu lättmjölk mellanmjölk standardmjölk filmjölk lättfil vaniljyoghurt kesella matfett brieost gräddost sojamjölk mandelmjölk vaniljsås smörgåsmargarin apelsinjuice äppeljuice smoothie filodeg proteinpudding',
'Frys': 'glass fryspizza pommes fiskpinnar isbitar sorbet glasspinnar strips potatisbullar potatisgratäng klyftpotatis pyttipanna spenatbullar vårrullar fiskgratäng kroppkakor råraka ärtor',
'Ost & chark': 'ost feta fetaost vitost färskost getost philadelphia cheddar brie gouda parmesan camembert gruyere prästost herrgård herrgårdsost ädelost dessertost skinka salami korv falukorv prosciutto chorizo bacon leverpastej pastej pålägg kaltbach hummus tapenade rostbiff prinskorv julskinka hushållsost grevé greve västerbotten västerbottensost mjukost messmör grillost blåmögelost gorgonzola roquefort emmentaler gruyère manchego pecorino chevre chèvre mortadella pepperoni salsiccia kabanoss isterband wienerkorv varmkorv grillkorv prinskorvar medvurst blodpudding kassler pancetta serrano serranoskinka parmaskinka kalkonpålägg leverpastejer aioli pastrami svartpepparost kryddost',
'Kött': 'kött köttfärs blandfärs nötfärs färs biff kyckling kycklingfilé entrecote entrecôte fläsk fläskfilé filé revben revbensspjäll högrev lamm kalkon kotlett karré köttbullar vilt älg stek lax torsk fisk räkor sill skaldjur kaviar rom gravlax kycklingbröst kycklinglår kycklingklubbor kycklingfiléer fläskkotletter fläskytterfilé fläskkarré oxfilé ryggbiff lövbiff grytbitar kalvfärs lammfärs högrevsfärs hamburgare rådjur vildsvin kalv anka gås lutfisk laxfilé torskfilé sej kolja rödspätta böckling matjessill löjrom stenbitsrom kräftor krabba musslor hummer hovmästarsås',
'Skafferi': 'pasta spaghetti makaroner ris nudlar mjöl vetemjöl socker strösocker florsocker salt peppar svartpeppar krydda kryddor kanel kardemumma tortilla tortillabröd taco tacos kaka kakor kaffe te kakao müsli flingor havregryn gryn couscous quinoa linser olja olivolja rapsolja vinäger soja ketchup senap majonnäs sås sylt hjortronsylt marmelad honung sirap buljong fond bakpulver vaniljsocker ströbröd mandel russin saffran pepparkakor dragon choklad mjölkchoklad blockchoklad pesto soppa salsa glögg pepparkaksdeg jordnötssmör risgrynsgröt pulver potatismos mos lasagneplattor penne fusilli tagliatelle bandpasta gnocchi jasminris basmatiris risottoris äggnudlar risnudlar bulgur matvete polenta grahamsmjöl rågmjöl dinkelmjöl potatismjöl maizena havremjöl kikärtsmjöl rismjöl råsocker farinsocker pärlsocker havssalt flingsalt örtsalt vitpeppar chilipeppar paprikapulver curry spiskummin gurkmeja ingefärspulver kryddnejlika nejlika muskot muskotnöt lagerblad vitlökspulver lökpulver grillkrydda tacokrydda tacosås tacoskal cayennepeppar mejram vaniljstång vaniljpulver bikarbonat gelatin kokosflingor kokosmjöl valnötter hasselnötter pinjenötter sesamfrön solrosfrön pumpafrön chiafrön linfrön psyllium cornflakes granola havrekuddar välling gröt snabbkaffe bryggkaffe kaffebönor kaffefilter tepåsar chokladpulver oboy nutella jordgubbssylt lingonsylt lingon hallonsylt blåbärssylt äppelmos solrosolja sesamolja kokosolja balsamvinäger ättika ättiksprit vitvinsvinäger fisksås ostronsås sojasås teriyaki sriracha tabasco worcestershiresås bearnaisesås hollandaisesås gräddsås brunsås kalvfond hönsbuljong grönsaksbuljong köttbuljong remouladsås dressing krutonger bostongurka pickles pastasås tomatsås kakdekor strössel marsipan mandelmassa smörkräm glasyr pepparkakshus polkagrissmak kondenserad',
'Bröd': 'bröd knäckebröd limpa baguette bulle bullar fralla frallor levain toast skorpor lussekatt lussekatter lussebulle lussebullar kex korvbröd hamburgerbröd surdegsbröd rågbröd fullkornsbröd formfranska rostbröd lantbröd tunnbröd polarbröd hönökaka pitabröd naanbröd ciabatta focaccia croissant croissanter baguetter kanelbullar kardemummabullar wienerbröd digestive smörgåskex smörgåsrån finncrisp grissini wasa vörtbröd vörtlimpa julbröd brödsmulor scones',
'Konserv': 'konserv konserver oliver tonfisk makrill sardiner ansjovis bönor kikärtor majs passata tomatpuré kokosmjölk kapris kidneybönor ananasringar fruktcocktail kronärtskockshjärtan saltgurka ättiksgurka cornichons syltlök kalamata surkål fiskbullar',
'Husdjur': 'kattmat kattsand kattgodis kattströ hundmat hundgodis hundben tuggben hundpåsar fågelfrö fågelmat talgbollar kaninmat hö kattlåda hundfoder kattfoder våtfoder torrfoder hundsnacks kattsnacks fågelfoder hösnack strö',
'Hem': 'tandkräm tandborste schampo balsam tvål duschkräm deodorant toalettpapper toapapper hushållspapper servetter servett tvättmedel tvättpulver sköljmedel diskmedel disktabletter maskindiskmedel rengöring svamptrasa disktrasa påsar soppåsar fryspåsar plastpåsar folie plastfolie bakplåtspapper blöjor bindor tamponger plåster batteri batterier glödlampa glödlampor ljus värmeljus tändstickor muggar tallrikar presentpapper tops bomullstops bomullspads rakblad hårspray tandborstar tandtråd munskölj munvatten duschtvål handtvål bodylotion hudkräm handkräm solkräm rakhyvel rakhyvlar raklödder trosskydd nattbindor mensbindor kondomer bomull näsdukar pappersnäsdukar våtservetter blöja läppbalsam hårfärg alvedon ipren nässpray vitaminer fläckborttagning klorin toarengöring fönsterputs allrengöring såpa diskborste diskborstar tvättsvamp svampar skurborste moppar dammsugarpåsar sopsäckar avfallspåsar aluminiumfolie smörpapper bakformar muffinsformar gladpack papperstallrikar plastmuggar sugrör stearinljus blockljus kronljus gravljus tändare tändvätska grillkol lampor tejp lim pennor julklappspapper snören presentsnöre etiketter bestick engångsbestick',
'Dryck': 'läsk cola fanta sprite pepsi vatten bubbelvatten mineralvatten must julmust öl lättöl cider vin saft energidryck tonic loka ramlösa dryck trocadero läskedryck päronläsk apelsinläsk citronläsk sockerdricka champis zingo julöl påskmust folköl alkoholfri alkoholfritt rödvin bubbel nocco fruktsoda blandsaft oatly lingondricka flädersaft hallonsaft svartvinbärssaft kombucha festis',
'Snacks': 'chips dipp dippmix popcorn nötter cashewnötter jordnötter ostbågar godis lösgodis lakrits polkagrisar praliner chokladkartong tuggummi snacks saltpinnar grillchips sourcream dillchips lantchips tortillachips nachos dippa ostkrokar cashew pistagenötter pistagenöt nötmix jordnötsringar micropopcorn lösviktsgodis chokladkaka chokladkakor marabou daim aladdin paradis kexchoklad skumtomtar skumgodis geléhallon kola knäck ischoklad marsipangrisar bilar ahlgrens lakritsbåtar tablettask pringles'
};
const KEYS = Object.entries(WORDS).flatMap(([d, t]) => t.split(' ').map(k => ({ k, d, re: new RegExp(k, 'g') })));
const VOCAB = [...new Set(KEYS.map(x => x.k))];
const KNOWN = new Set(VOCAB);
// Vanliga ord som inte är varor och aldrig ska "rättas"
const PLAIN = new Set('gärna gröna gröt röda gula vita svart stora stor liten små hård hårda fryst frysta torkad torkade färsk färska riven rivet rökt rökta saker till eller och med utan samt bara extra lite hela malda malet mellan mild stark light laktosfri glutenfri vegansk ekologisk lufttorkad kola burk'.split(' '));

/* Svenska sammansättningar: ordet längst bak avgör, sedan längsta träffen. */
function guess(name) {
  const t = name.toLowerCase();
  if (/(^|\s)(fryst|frysta)/.test(t)) return 'Frys';
  if (/^(saker|grejer|ingredienser) till /.test(t)) return OTHER;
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

const EXTRA = 'ale autumn baked bean blandat bull choi cottage creme crisp crème flytande fraîche frysta färsk ginger gott gravad grekisk gröna grönt haricots inlagd inlagda kallrökt kokt krossade laktosfri ljus lufttorkad max mörk naturell pak passerade pork pulled pytt red rimmad riven rostad rostade rökt salta saltade skalade soltorkade svarta sweet torkad turkisk varmrökt vita vitamin vitt well zero zip'.split(' ');
for (const w of EXTRA) PLAIN.add(w);
const cap = s => s && s[0].toUpperCase() + s.slice(1);

/* ---------- handstil ---------- */
// Samma grundform för alla tecken: kyrilliska och accenter som textläsningen hittar på blir svenska bokstäver
const CYR = { 'к': 'k', 'е': 'e', 'х': 'x', 'н': 'h', 'а': 'a', 'о': 'o', 'р': 'p', 'с': 'c', 'т': 't', 'у': 'y', 'м': 'm', 'в': 'b', 'і': 'i', 'ь': 'b' };
const fold = s => [...s.toLowerCase().normalize('NFC')].map(c => {
  if (CYR[c]) return CYR[c];
  const d = c.normalize('NFD');
  if (d.length < 2 || c === 'å') return c;
  return d[0] === 'o' ? 'ö' : d[0] === 'a' ? 'ä' : d[0];
}).join('');
// Bokstäver som lätt förväxlas i handstil
const SUB = new Map();
const pair = (list, cost) => { for (const g of list.split(' ')) for (const a of g) for (const b of g) if (a !== b) { const k = a + b; SUB.set(k, Math.min(SUB.get(k) ?? 1, cost)); } };
pair('aåä oö', 0.2);
pair('uvn nr ao eo ec hk tf gy gq yj ij lt bh rv mn uy', 0.4);
pair('ae au ou lk kt lh lb it il sr dl da zs pg ci ck sc jg vy oö äo åo öa ue px dt fk js rt cr hn kr bp eö db', 0.6);
pair('8ö 8o 8b 0o 0ö 1l 1i 5s 6b 9g 4a 3e 2z 7t', 0.4);
const PAIRS = [['m', 'rn'], ['m', 'nn'], ['m', 'in'], ['m', 'ni'], ['d', 'cl'], ['d', 'ol'], ['k', 'ch'], ['k', 'lc'], ['h', 'li'], ['u', 'ii'], ['w', 'vv'], ['b', 'lo'], ['n', 'ri'], ['a', 'ci'], ['ks', 'x'], ['tt', 'h'], ['tt', 'lt'], ['ff', 'lf']];
const MULTI = new Map();
for (const [a, b] of PAIRS) for (const [x, y] of [[a, b], [b, a]]) (MULTI.get(x.at(-1) + y.at(-1)) ?? MULTI.set(x.at(-1) + y.at(-1), []).get(x.at(-1) + y.at(-1))).push([x, y]);
/* Hur långt är det läsa ordet a från det tänkta ordet b? Avbryter när det blir längre än max. */
function dist(a, b, max = 99) {
  const D = [Array.from({ length: b.length + 1 }, (_, j) => j * 0.9)];
  for (let i = 1; i <= a.length; i++) {
    const row = [i * 0.9]; let low = row[0];
    for (let j = 1; j <= b.length; j++) {
      const x = a[i - 1], y = b[j - 1];
      let c = D[i - 1][j - 1] + (x === y ? 0 : SUB.get(x + y) ?? 1);
      c = Math.min(c, D[i - 1][j] + (x === a[i - 2] ? 0.4 : 0.9), row[j - 1] + (y === b[j - 2] ? 0.4 : 0.9));
      const m = MULTI.get(x + y);
      if (m) for (const [p, q] of m) if (i >= p.length && j >= q.length && a.startsWith(p, i - p.length) && b.startsWith(q, j - q.length)) c = Math.min(c, D[i - p.length][j - q.length] + 0.5);
      row.push(c); if (c < low) low = c;
    }
    if (low > max + 1) return 99;
    D.push(row);
  }
  return D[a.length][b.length];
}
const limit = n => n < 4 ? 0.4 : n < 5 ? 0.8 : n < 7 ? 1.4 : n < 10 ? 2.2 : n * 0.25;
// Fraser läses som en helhet, även när mellanslagen hamnat fel
const PHRASES = 'chips & dipp|creme fraiche|cottage cheese|pulled pork|red bull|pak choi|ginger ale|coca cola|pepsi max|corn flakes|autumn crisp|gröna druvor|röda druvor|hård getost|riven ost|rökt lax|gravad lax|lufttorkad skinka|kokt skinka|rökt skinka|krossade tomater|passerade tomater|gröna ärtor|röd lök|gul lök|grekisk yoghurt|turkisk yoghurt|naturell yoghurt|lätt creme fraiche|salt & peppar|söt senap|svarta bönor|vita bönor|gröna äpplen|flytande tvål|chili cheese|sweet chili|sour cream|tortilla chips|glutenfritt bröd|flytande smör|flytande margarin|malen svartpeppar|hel svartpeppar|långa bindor|tunna bindor'.split('|');
const LEX = [...VOCAB, ...[...PLAIN].filter(w => !KNOWN.has(w)), ...PHRASES].filter(w => w.length > 2)
  .map(w => ({ w, f: fold(w).replace(/[ &]/g, ''), plus: PLAIN.has(w) && !KNOWN.has(w) ? 0.15 : 0 }));
const seen = new Map();
/* De ord i ordlistan som liknar det lästa mest: [{ w, c }] */
function near(f) {
  let r = seen.get(f);
  if (r) return r;
  r = [];
  const max = limit(f.length);
  for (const { w, f: g, plus } of LEX) {
    if (Math.abs(g.length - f.length) > max + 1) continue;
    const m = Math.min(limit(g.length), max + 0.4), c = dist(f, g, m);
    if (c <= m) r.push({ w, c: c + (c ? plus : 0) });
  }
  r.sort((x, y) => x.c - y.c);
  r = r.slice(0, 6);
  if (seen.size > 4000) seen.clear();
  seen.set(f, r);
  return r;
}
// Så mycket får ett tydligt skrivet ord rättas. Korta ord är ofta namn eller annat som ska stå kvar.
const slack = f => f.length < 6 ? 0.5 : f.length * 0.2;
// Vanliga förkortningar på lappar
const SHORT = { cf: 'creme fraiche', 'c.f': 'creme fraiche', 'c f': 'creme fraiche' }, lc = s => s.trim().toLowerCase().replace(/\.$/, '');
/* Tolkar en fras: varje ord, eller två–tre ord som egentligen är ett ("Halt bach"), mot ordlistan. */
function decode(text, sure) {
  if (SHORT[lc(text)]) return { text: SHORT[lc(text)], cost: 0.5, hit: 0 };
  const tok = text.trim().split(/\s+/).filter(Boolean), n = tok.length, best = [{ c: 0, out: [], hit: 0 }];
  for (let j = 1; j <= n; j++) for (let i = Math.max(0, j - 3); i < j; i++) {
    const from = best[i]; if (!from) continue;
    const raw = tok.slice(i, j), core = raw.join('').replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, ''), f = fold(core).replace(/&/g, ''), join = (j - i - 1) * 0.3;
    const add = (c, w, hit) => { const t = from.c + c; if (!best[j] || t < best[j].c) best[j] = { c: t, out: [...from.out, w], hit: from.hit + hit }; };
    if (/\p{L}/u.test(f) && f.length > 1) {
      const m = near(f)[0];
      if (m && (j - i === 1 || m.w.length > 5) && !(sure?.has(f) && m.c > slack(f))) add(m.c + (m.w.includes(' ') ? 0 : join), m.w, m.w.length);
    }
    if (j - i === 1) {
      const letters = (raw[0].match(/\p{L}/gu) || []).length;
      const m = near(f)[0], close = m && m.c <= slack(f) ? m.c + 0.1 : 0;
      add(!letters ? 0.2 : sure?.has(f) ? Math.max(0.4, close) : 0.5 + letters * 0.3, raw[0], 0);
    }
  }
  const b = best[n] ?? { c: 9, out: [text], hit: 0 };
  return { text: b.out.join(' '), cost: b.c, hit: b.hit };
}
const fix = s => cap(decode(s).text);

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
const strip = t => t.replace(/^[\s\-–•*·○□☐✓✔[\]()]+/, '').replace(/^\d{1,2}[.)]\s+/, '').replace(/\s+([.,:])/g, '$1');

/* Samma rad från flera läsningar hör ihop om de överlappar i höjdled och sidled.
   marks: rader som redan är hittade i bilden (www/rader.js). De finns kvar även om ingen läsning ger något. */
function rowsOf(passes, marks) {
  const rows = marks.map(({ x, y, w, h }) => ({ x, y, w, h, reads: [], mark: true }));
  passes.forEach((lines, p) => {
    // Delar av samma markerade rad i samma läsning sätts ihop från vänster till höger
    const own = new Map();
    for (const l of lines) if (l.row != null) own.set(l.row, [...(own.get(l.row) || []), l]);
    for (const [k, part] of own) {
      part.sort((a, b) => a.x - b.x);
      const text = part.map(l => l.text).join(' ');
      rows[k].reads.push({ text, candidates: part.length === 1 ? part[0].candidates : [{ text, confidence: 1 }], p });
    }
    for (const l of lines) {
      if (l.row != null) continue;
      const mid = l.y + l.h / 2;
      let hit = null, top = 0.3;
      for (const r of rows) {
        const v = Math.min(l.y + l.h, r.y + r.h) - Math.max(l.y, r.y), u = Math.min(l.x + l.w, r.x + r.w) - Math.max(l.x, r.x);
        if (u <= 0 || Math.abs(mid - r.y - r.h / 2) > 0.5 * Math.min(l.h, r.h)) continue;
        const s = v / Math.max(l.h, r.h) * u / Math.min(l.w, r.w);
        if (s > top) { top = s; hit = r; }
      }
      if (!hit) rows.push(hit = { x: l.x, y: l.y, w: l.w, h: l.h, reads: [] });
      hit.reads.push({ ...l, p });
    }
  });
  return rows.sort((a, b) => (a.y + a.h / 2) - (b.y + b.h / 2) || a.x - b.x);
}
/* passes: en eller flera läsningar av samma bild, var och en [{ text, candidates, x, y, w, h }]
   med 0–1 och origo uppe till vänster. known: varor man haft förut. fixes: { läst: rättat }.
   marks: rader hittade i bilden; en läsning med row hör till marks[row]. En rad som inte gick att läsa får name ''.
   Svar: [{ name, qty, read, dept, box, alt, sure }] där read är det som lästes och alt andra förslag. */
function parse(passes, { known: past = [], fixes = {}, marks = [] } = {}) {
  if (!Array.isArray(passes[0])) passes = [passes];
  const pastF = past.map(w => ({ w, f: fold(w) })), fixF = Object.entries(fixes).map(([r, w]) => ({ w, f: fold(r) }));
  const out = [];
  for (const row of rowsOf(passes, marks)) {
    // Ord som alla läsningar är överens om är tydligt skrivna och rättas bara vid små avvikelser
    const count = new Map();
    for (const r of row.reads) for (const w of new Set(strip(r.text).split(/[\s,;:&]+/).map(x => fold(x.replace(/[^\p{L}]/gu, ''))))) count.set(w, (count.get(w) || 0) + 1);
    const sure = new Set([...count].filter(([w, n]) => w.length > 2 && n > 1 && n >= passes.length * 0.8).map(([w]) => w));

    const votes = new Map();
    for (const r of row.reads) {
      const c = r.candidates?.length ? r.candidates : [{ text: r.text, confidence: 1 }];
      c.slice(0, 5).forEach((x, rank) => {
        let t = strip(x.text), head = '';
        const m = t.match(/^(\p{L}[\p{L} ]{1,18}):\s*(.*)$/u);
        if (m) { head = guess(fix(m[1])); t = m[2]; }
        let cost = 0, size = 0;
        const items = pieces(t).flatMap(p => {
          const { name, qty } = splitQty(p), f = fold(name), n = f.length, d = decode(name, sure);
          let best = { text: d.text, cost: d.cost };
          // Tidigare rättningar och varor man haft förut väger tyngre än ordlistan
          for (const e of fixF) { const k = dist(f, e.f, 1); if (k <= Math.min(1, n * 0.15) && k * 0.5 < best.cost) best = { text: e.w, cost: k * 0.5 }; }
          for (const e of pastF) { const k = dist(f, e.f, limit(e.f.length)) * 0.8; if (k <= limit(e.f.length) * 0.8 && k < best.cost) best = { text: e.w, cost: k }; }
          cost += best.cost; size += n;
          const q = best.cost / Math.max(3, n), two = best.text.split(' & ');
          if (two.length === 2 && two.every(known)) return two.map(x => ({ name: cap(x), qty: '', read: cap(x), q }));
          return { name: cap(best.text), qty, read: cap(name), q };
        });
        if (!items.length) return;
        const key = items.map(i => i.name.toLowerCase()).join('|'), w = [1, 0.6, 0.5, 0.4, 0.3][rank] * Math.exp(-9 * cost / Math.max(4, size));
        const v = votes.get(key) || { w: 0, top: 0 };
        v.w += w; if (w > v.top) Object.assign(v, { top: w, items, head });
        votes.set(key, v);
      });
    }
    const order = [...votes.values()].sort((a, b) => b.w - a.w);
    const box = { x: row.x, y: row.y, w: row.w, h: row.h, tight: !!row.mark };
    if (!order.length) { if (row.mark) out.push({ name: '', qty: '', read: '', dept: '', box, alt: [], sure: false }); continue; }
    const win = order[0], total = order.reduce((s, v) => s + v.w, 0);
    win.items.forEach((it, k) => {
      const alt = [];
      const push = n => { if (n && alt.length < 3 && n.toLowerCase() !== it.name.toLowerCase() && !alt.some(a => a.toLowerCase() === n.toLowerCase())) alt.push(n); };
      for (const v of order.slice(1, 8)) if (v.items.length === win.items.length && v.items[k].q < 0.2) push(v.items[k].name);
      if (!/\s/.test(it.read)) for (const m of near(fold(it.read))) push(cap(m.w));
      // Antal kan finnas i en annan läsning än den vinnande
      const qty = it.qty || order.find(v => v.items.length === win.items.length && v.items[k].qty && v.w > total * 0.15)?.items[k].qty || '';
      const d = guess(it.name);
      out.push({ name: it.name, qty, read: it.read, dept: d === OTHER && win.head && win.head !== OTHER ? win.head : '', box, alt, sure: it.q < 0.12 && win.w > total * 0.5 });
    });
  }
  const got = out.filter(r => r.name);
  return out.length - got.length > got.length ? got : out;
}
const api = { OTHER, DEPTS: Object.keys(WORDS), VOCAB, guess, splitQty, parse, cap, fold, dist };
if (typeof module !== 'undefined') module.exports = api; else root.Lexikon = api;
})(globalThis);
