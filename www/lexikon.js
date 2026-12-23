// Vet vilken avdelning en vara hör till och tolkar rader från en fotad lista. Inget gränssnitt här, så det går att testa i Node.
(root => {
const OTHER = 'Övrigt';
const WORDS = {
'Frukt & grönt': 'potatis tomat tomater gurka sallad isbergssallad ruccola spenat lök rödlök vitlök purjo purjolök morot morötter paprika avokado banan bananer äpple äpplen päron apelsin apelsiner clementin clementiner citron lime druvor vindruvor melon mango kiwi ananas bär jordgubbar hallon blåbär svamp champinjoner broccoli blomkål kål grönkål vitkål rödkål brysselkål rödbetor palsternacka rotselleri selleri zucchini aubergine squash majskolv ingefära chilifrukt jalapeño basilika persilja dill gräslök koriander mynta rosmarin timjan sparris rädisor pumpa granatäpple dadlar fikon frukt grönsaker örter blommor tulpaner hyacint nektariner persikor plommon aprikoser körsbär björnbär vattenmelon honungsmelon grapefrukt pomelo passionsfrukt papaya litchi kastanjer rucola machesallad romansallad hjärtsallad babyspenat spetskål savojkål mangold fänkål rättika jordärtskocka jordärtskockor kronärtskocka sötpotatis färskpotatis bakpotatis mandelpotatis salladslök schalottenlök silverlök charlottenlök körsbärstomater kvisttomater cocktailtomater kantareller portabello shiitake ostronskivling sockerärtor salvia oregano citrongräs chili pepparrot alfalfa groddar solrosskott julgran amaryllis krukväxt satsumas gullök avocado avokador citroner limefrukter morotsstavar rotfrukter bladspenat cocktailtomat plommontomater kryddgurka småpotatis delikatesspotatis endive radicchio bönskott edamame ramslök rabarber krusbär vinbär granatäpplen passionsfrukter kiwifrukt satsuma blodapelsin mandariner nätmelon nypon snacktomater snackpaprika spetspaprika barnmorötter salladsmix snittblommor',
'Mejeri & ägg': 'mjölk fil yoghurt kvarg grädde vispgrädde smör margarin ägg fraiche keso halloumi mozzarella ricotta mascarpone gräddfil smördeg pizzadeg pajdeg jäst juice havredryck havremjölk matlagningsgrädde bregott risifrutti pudding tofu lättmjölk mellanmjölk standardmjölk filmjölk lättfil vaniljyoghurt kesella matfett brieost gräddost sojamjölk mandelmjölk vaniljsås smörgåsmargarin apelsinjuice äppeljuice smoothie filodeg proteinpudding havregurt sojayoghurt kokosyoghurt vaniljkvarg jos lättmargarin crème cremefraiche kaffegrädde havregrädde sojagrädde mosarella buffelmozzarella burrata tzatziki äggvita mellanfil proteinmjölk proteindryck chokladmjölk',
'Frys': 'glass fryspizza pommes fiskpinnar isbitar sorbet glasspinnar strips potatisbullar potatisgratäng klyftpotatis pyttipanna spenatbullar vårrullar fiskgratäng kroppkakor råraka ärtor vaniljglass chokladglass jordgubbsglass isglass glasstrutar glasstårta frysbär wokgrönsaker frysgrönsaker lasagne piroger pirog pannkakor pytten pytt laxpaj dumplings gyoza',
'Ost & chark': 'ost feta fetaost vitost färskost getost philadelphia cheddar brie gouda parmesan camembert gruyere prästost herrgård herrgårdsost ädelost dessertost skinka salami korv falukorv prosciutto chorizo bacon leverpastej pastej pålägg kaltbach hummus tapenade rostbiff prinskorv julskinka hushållsost grevé greve västerbotten västerbottensost mjukost messmör grillost blåmögelost gorgonzola roquefort emmentaler gruyère manchego pecorino chevre chèvre mortadella pepperoni salsiccia kabanoss isterband wienerkorv varmkorv grillkorv prinskorvar medvurst blodpudding kassler pancetta serrano serranoskinka parmaskinka kalkonpålägg leverpastejer aioli pastrami svartpepparost kryddost salladsost philadelphiaost svecia kvibille ostskivor hamburgerost cheddarost pizzaost gratängost lunchkorv chorizokorv smörgåspålägg parmesanost mozzarellaost dessertostar färskostar bacontärningar kalkonbacon',
'Kött': 'kött köttfärs blandfärs nötfärs färs biff kyckling kycklingfilé entrecote entrecôte fläsk fläskfilé filé revben revbensspjäll högrev lamm kalkon kotlett karré köttbullar vilt älg stek lax torsk fisk räkor sill skaldjur kaviar rom gravlax kycklingbröst kycklinglår kycklingklubbor kycklingfiléer fläskkotletter fläskytterfilé fläskkarré oxfilé ryggbiff lövbiff grytbitar kalvfärs lammfärs högrevsfärs hamburgare rådjur vildsvin kalv anka gås lutfisk laxfilé torskfilé sej kolja rödspätta böckling matjessill löjrom stenbitsrom kräftor krabba musslor hummer hovmästarsås fläskfärs kycklingfärs stekfläsk minutkyckling minutfilé grillkött nötkött entrecôter grillspett kebabkött högrevsburgare oxkind märgben lever kycklingspett kycklingvingar kycklinglårfilé kalkonfilé kalkonfärs älgfärs renskav fläskkött lammkotletter lammstek biffar pannbiff wallenbergare fiskfilé regnbågslax skagenröra sushi bläckfisk',
'Skafferi': 'pasta spaghetti makaroner ris nudlar mjöl vetemjöl socker strösocker florsocker salt peppar svartpeppar krydda kryddor kanel kardemumma tortilla tortillabröd taco tacos kaka kakor kaffe te kakao müsli flingor havregryn gryn couscous quinoa linser olja olivolja rapsolja vinäger soja ketchup senap majonnäs sås sylt hjortronsylt marmelad honung sirap buljong fond bakpulver vaniljsocker ströbröd mandel russin saffran pepparkakor dragon choklad mjölkchoklad blockchoklad pesto soppa salsa glögg pepparkaksdeg jordnötssmör risgrynsgröt pulver potatismos mos lasagneplattor penne fusilli tagliatelle bandpasta gnocchi jasminris basmatiris risottoris äggnudlar risnudlar bulgur matvete polenta grahamsmjöl rågmjöl dinkelmjöl potatismjöl maizena havremjöl kikärtsmjöl rismjöl råsocker farinsocker pärlsocker havssalt flingsalt örtsalt vitpeppar chilipeppar paprikapulver curry spiskummin gurkmeja ingefärspulver kryddnejlika nejlika muskot muskotnöt lagerblad vitlökspulver lökpulver grillkrydda tacokrydda tacosås tacoskal cayennepeppar mejram vaniljstång vaniljpulver bikarbonat gelatin kokosflingor kokosmjöl valnötter hasselnötter pinjenötter sesamfrön solrosfrön pumpafrön chiafrön linfrön psyllium cornflakes granola havrekuddar välling gröt snabbkaffe bryggkaffe kaffebönor kaffefilter tepåsar chokladpulver oboy nutella jordgubbssylt lingonsylt lingon hallonsylt blåbärssylt äppelmos solrosolja sesamolja kokosolja balsamvinäger ättika ättiksprit vitvinsvinäger fisksås ostronsås sojasås teriyaki sriracha tabasco worcestershiresås bearnaisesås hollandaisesås gräddsås brunsås kalvfond hönsbuljong grönsaksbuljong köttbuljong remouladsås dressing krutonger bostongurka pickles pastasås tomatsås kakdekor strössel marsipan mandelmassa smörkräm glasyr pepparkakshus polkagrissmak kondenserad citronpeppar gochujang gochujangpasta currypasta misopasta tahini pulvermos chilisås bbqsås grillsås hamburgerdressing karamellfärg kebabkrydda köttkrydda pizzakrydda grillolja hönsfond pannkaksmix sockerkaksmix brownie chokladknappar nonstop knäckformar ljussirap mörksirap glukossirap bakchoklad kokos sötmandel bittermandel fullkornspasta snabbmakaroner köttfärssås glasnudlar rispapper sushiris arborio müslibar proteinbar proteinpulver kaffekapslar espresso rooibos sötningsmedel spagetti risvinäger sambal majonäs mayonnaise mayonäs vitlökssås',
'Bröd': 'bröd knäckebröd limpa baguette bulle bullar fralla frallor levain toast skorpor lussekatt lussekatter lussebulle lussebullar kex korvbröd hamburgerbröd surdegsbröd rågbröd fullkornsbröd formfranska rostbröd lantbröd tunnbröd polarbröd hönökaka pitabröd naanbröd ciabatta focaccia croissant croissanter baguetter kanelbullar kardemummabullar wienerbröd digestive smörgåskex smörgåsrån finncrisp grissini wasa vörtbröd vörtlimpa julbröd brödsmulor scones frukostbröd tortillia tortillas minitortillas bagels bagel majsbröd pajskal tartletter surdegslimpa rågkusar tekakor småfranska grahamsbröd havrebröd',
'Konserv': 'konserv konserver oliver tonfisk makrill sardiner ansjovis bönor kikärtor majs passata tomatpuré kokosmjölk kapris kidneybönor ananasringar fruktcocktail kronärtskockshjärtan saltgurka ättiksgurka cornichons syltlök kalamata surkål fiskbullar tomatkross smågurkor pressgurka jalapeños chipotle ajvar kokosgrädde',
'Husdjur': 'kattmat kattsand kattgodis kattströ hundmat hundgodis hundben tuggben hundpåsar fågelfrö fågelmat talgbollar kaninmat hö kattlåda hundfoder kattfoder våtfoder torrfoder hundsnacks kattsnacks fågelfoder hösnack strö saltsten biotin hästfoder hästgodis hönsfoder tuggpinne valpfoder',
'Hem': 'tandkräm tandborste schampo balsam tvål duschkräm deodorant toalettpapper toapapper hushållspapper servetter servett tvättmedel tvättpulver sköljmedel diskmedel disktabletter maskindiskmedel rengöring svamptrasa disktrasa påsar soppåsar fryspåsar plastpåsar folie plastfolie bakplåtspapper blöjor bindor tamponger plåster batteri batterier glödlampa glödlampor ljus värmeljus tändstickor muggar tallrikar presentpapper tops bomullstops bomullspads rakblad hårspray tandborstar tandtråd munskölj munvatten duschtvål handtvål bodylotion hudkräm handkräm solkräm rakhyvel rakhyvlar raklödder trosskydd nattbindor mensbindor kondomer bomull näsdukar pappersnäsdukar våtservetter blöja läppbalsam hårfärg alvedon ipren nässpray vitaminer fläckborttagning klorin toarengöring fönsterputs allrengöring såpa diskborste diskborstar tvättsvamp svampar skurborste moppar dammsugarpåsar sopsäckar avfallspåsar aluminiumfolie smörpapper bakformar muffinsformar gladpack papperstallrikar plastmuggar sugrör stearinljus blockljus kronljus gravljus tändare tändvätska grillkol lampor tejp lim pennor julklappspapper snören presentsnöre etiketter bestick engångsbestick kulörtvättmedel vittvättmedel shampoo schampoo hårbalsam binda gasol tändved grillbriketter braständare lampa tvättkapslar blekmedel fläckmedel toarulle hushållsrulle bakpapper matlådor blixtlåspåsar halstabletter panodil hudlotion ansiktskräm hårgummi hårborste handdiskmedel maskinsalt',
'Dryck': 'läsk cola fanta sprite pepsi vatten bubbelvatten mineralvatten must julmust öl lättöl cider vin saft energidryck tonic loka ramlösa dryck trocadero läskedryck päronläsk apelsinläsk citronläsk sockerdricka champis zingo julöl påskmust folköl alkoholfri alkoholfritt rödvin bubbel nocco fruktsoda blandsaft oatly lingondricka flädersaft hallonsaft svartvinbärssaft kombucha festis sodavatten smakvatten cocacola sportdryck vitaminvatten måltidsdryck',
'Snacks': 'chips dipp dippmix popcorn nötter cashewnötter jordnötter ostbågar godis lösgodis lakrits polkagrisar praliner chokladkartong tuggummi snacks saltpinnar grillchips sourcream dillchips lantchips tortillachips nachos dippa ostkrokar cashew pistagenötter pistagenöt nötmix jordnötsringar micropopcorn lösviktsgodis chokladkaka chokladkakor marabou daim aladdin paradis kexchoklad skumtomtar skumgodis geléhallon kola knäck ischoklad marsipangrisar bilar ahlgrens lakritsbåtar tablettask pringles bubs dödskallar marshmallows marsmallows skumbananer linschips nötblandning studenthavre fruktgodis fredagsmys'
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

const EXTRA = 'mjölig färskt flagad hackad hackade krämig små lilla asiatiska asiatisk kvällsmat helgen middag lunch frukost hinkar två tre röd grön blå rosa ljusblå vingar topping protein ale autumn baked bean blandat bull choi cottage creme crisp crème flytande fraîche frysta färsk ginger gott gravad grekisk gröna grönt haricots inlagd inlagda kallrökt kokt krossade laktosfri ljus lufttorkad max mörk naturell pak passerade pork pulled pytt red rimmad riven rostad rostade rökt salta saltade skalade soltorkade svarta sweet torkad turkisk varmrökt vita vitamin vitt well zero zip'.split(' ');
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
const bare = s => fold(s).replace(/[^\p{L}\d]/gu, '');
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
/* ---------- inlärd handstil ----------
   HAND är räknat på riktiga lappar: n = hur ofta en bokstav skrevs, c = hur ofta den lästes som något annat ("läst>skrivet").
   Rättningar i appen räknas in på samma sätt, så tolkningen lär sig handstilen. */
const HAND = {"n":{"k":157,"r":245,"o":166,"p":78,"a":233,"s":187,"t":225,"e":139,"f":67,"l":188,"ä":54,"m":106,"ö":95,"y":45,"i":129,"n":132,"g":109,"b":61,"d":101,"u":55,"c":59,"v":34,"h":46,"å":24,"z":2,"j":28,"w":2,"q":4},"c":{"ll>k":1.5,"h>k":17,"ke>k":3,"o>ö":17,"e>o":13,"lon>brö":1,"l>b":3,"a>ä":8,"t>l":4,"n>ri":1.5,"r>rt":1.5,"o>g":2.5,"n>y":1.5,"u>r":2,"te>k":1,"s>r":4,"a>g":3,"n>r":4,"u>n":2.5,"u>k":3.5,"q>g":2.5,"o>yt":1,"a>e":1,"a>å":13.5,"e>ö":1.5,"ls>b":1,"r>rk":1,"lau>bur":1.5,"a>u":1.5,"n>h":1,"le>k":4.5,"г>r":1,"l>t":1.5,"i>il":2,"p>pr":1.5,"n>k":2,"p>fr":2.5,"s>o":1,"l>k":2,"lo>b":1,"r>ra":1,"p>f":2.5,"t>ch":1,"a>ö":1,"r>k":1,"o>a":2.5,"o>ä":3,"a>al":1,"m>mj":2,"t>r":2,"e>ef":1,"h>tt":1.5,"l>li":1,"m>ni":1,"f>t":1.5,"d>a":1,"ng>n":1,"ö>öt":5,"y>j":2,"ft>tl":1,"å>ä":2,"a>o":1.5,"u>y":1,"t>k":1,"o>jö":1,"r>v":2,"ä>ät":1,"o>e":4.5,"w>m":1,"y>lj":1.5,"od>o":1,"ä>å":3.5,"ar>a":1,"t>f":1.5,"a>at":1,"an>a":1,"n>ng":1,"a>af":1.5,"h>ti":1,"d>al":1,"es>or":1,"ti>k":1.5,"os>o":1,"ho>ka":1.5,"h>t":1,"h>m":1,"h>li":1,"li>k":1,"t>i":1,"o>b":2,"p>d":2,"io>jö":1.5,"i>j":1.5,"m>gr":1.5,"u>ur":1.5,"u>i":1.5,"o>om":1.5,"d>p":1.5,"d>di":1,"o>öt":2,"ha>flä":1,"e>q":1,"o>q":1,"o>or":1.5,"ne>hu":1,"ter>ky":1,"h>r":1,"l>d":1,"i>ö":1.5,"ha>kos":1,"i>ä":1,"a>os":1,"f>fr":1,"v>r":1,"u>ö":1,"l>lj":2.5,"ö>o":1,"a>p":1,"z>g":1,"b>t":1,"u>a":1,"u>fly":1,"a>lå":1,"i>v":1,"e>a":1,"h>hj":1,"nu>rik":1,"d>ell":1}};
let LEARNED = new Map(), learnedFrom = '';
/* Jämför läst med skrivet och ger de bitar som skiljer, högst tre bokstäver långa: [['h', 'k'], ...] */
function chunks(a, b) {
  const D = [], cost = (x, y) => x === y ? 0 : SUB.get(x + y) ?? 1;
  for (let i = 0; i <= a.length; i++) { D.push([]); for (let j = 0; j <= b.length; j++) D[i].push(!i ? j * 0.9 : !j ? i * 0.9 : Math.min(D[i - 1][j - 1] + cost(a[i - 1], b[j - 1]), D[i - 1][j] + 0.9, D[i][j - 1] + 0.9)); }
  if (D[a.length][b.length] > Math.max(a.length, b.length) * 0.5) return null;
  const out = [], same = (x, y) => Math.abs(x - y) < 1e-9; let i = a.length, j = b.length, x = '', y = '';
  const cut = () => { if (x || y) { if ((!x || !y) && i && j) { x = a[i - 1] + x; y = b[j - 1] + y; } if (x.length < 4 && y.length < 4) out.push([x, y]); x = y = ''; } };
  while (i || j) {
    if (i && j && a[i - 1] === b[j - 1] && same(D[i][j], D[i - 1][j - 1])) { cut(); i--; j--; }
    else if (i && j && same(D[i][j], D[i - 1][j - 1] + cost(a[i - 1], b[j - 1]))) { x = a[--i] + x; y = b[--j] + y; }
    else if (i && same(D[i][j], D[i - 1][j] + 0.9)) x = a[--i] + x;
    else y = b[--j] + y;
  }
  cut();
  return out.filter(([p, q]) => p && q);
}
/* pairs: [[läst, skrivet, vikt]] → räkneverk */
function count(pairs, into = { n: {}, c: {} }) {
  const plus = (o, k, v) => { o[k] = (o[k] || 0) + v; };
  for (const [r, w, k = 1] of pairs) {
    const a = bare(r), b = bare(w), ch = chunks(a, b); if (!ch) continue;
    for (const x of b) plus(into.n, x, k);
    for (const [p, q] of ch) {
      plus(into.c, p + '>' + q, k);
      if (p.length === q.length && p.length > 1) for (let i = 0; i < p.length; i++) if (p[i] !== q[i]) plus(into.c, p[i] + '>' + q[i], k * 0.5);
    }
  }
  return into;
}
/* Räkneverk → vad det kostar att läsa p när q var skrivet. Vanliga förväxlingar blir billiga. */
function costs(h) {
  const m = new Map();
  for (const [k, c] of Object.entries(h.c)) {
    if (c < 2) continue;
    const [p, q] = k.split('>'), seen = Math.min(...[...q].map(x => h.n[x] || 1)), single = p.length === 1 && q.length === 1;
    const v = Math.max(0.12, Math.min(1.2, -0.24 * Math.log(c / (seen + 4)))) + (p.length + q.length > 3 ? 0.1 : 0);
    if (v < (single ? SUB.get(p + q) ?? 1 : 0.9 * Math.max(p.length, q.length))) { const key = p.at(-1) + q.at(-1); (m.get(key) ?? m.set(key, []).get(key)).push([p, q, v]); }
  }
  return m;
}
/* Räknar in rättningarna { läst: rättat } ovanpå HAND */
function study(fixes, base = HAND) {
  const key = JSON.stringify([fixes, base === HAND]); if (key === learnedFrom) return;
  learnedFrom = key; seen.clear();
  LEARNED = costs(count(Object.entries(fixes).map(([r, w]) => [r, w, 3]), { n: { ...base.n }, c: { ...base.c } }));
}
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
      const l = LEARNED.get(x + y);
      if (l) for (const [p, q, v] of l) if (i >= p.length && j >= q.length && a.startsWith(p, i - p.length) && b.startsWith(q, j - q.length)) c = Math.min(c, D[i - p.length][j - q.length] + v);
      row.push(c); if (c < low) low = c;
    }
    if (low > max + 1) return 99;
    D.push(row);
  }
  return D[a.length][b.length];
}
const limit = n => n < 4 ? 0.4 : n < 5 ? 0.8 : n < 7 ? 1.4 : n < 10 ? 2.2 : n * 0.25;
// Fraser läses som en helhet, även när mellanslagen hamnat fel
const PHRASES = 'chips & dipp|creme fraiche|baby ribs|mjölig potatis|fast potatis|flagad mandel|hackad mandel|färskt bröd|torkad mango|frysta lingon|frysta hallon|frysta blåbär|frysta räkor|räkor frysta|små tortillas|små tortilla|shish kebab|shish kebab krydda|bbq sås|gochujang pasta|köttfärs kyckling|små gurkor|krämig salladsost|salladsost krämig|grillad kyckling|cottage cheese|pulled pork|red bull|pak choi|ginger ale|coca cola|pepsi max|corn flakes|autumn crisp|gröna druvor|röda druvor|hård getost|riven ost|rökt lax|gravad lax|lufttorkad skinka|kokt skinka|rökt skinka|krossade tomater|passerade tomater|gröna ärtor|röd lök|gul lök|grekisk yoghurt|turkisk yoghurt|naturell yoghurt|lätt creme fraiche|salt & peppar|söt senap|svarta bönor|vita bönor|gröna äpplen|flytande tvål|chili cheese|sweet chili|sour cream|tortilla chips|glutenfritt bröd|flytande smör|flytande margarin|malen svartpeppar|hel svartpeppar|långa bindor|tunna bindor'.split('|');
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
const FULL = LEX.filter(e => KNOWN.has(e.w) || e.w.includes(' '));
/* Alla läsningar av samma vara vägs mot varje känd vara samtidigt: [{ w, c }] där c är avståndet per bokstav */
function pool(reads, extra) {
  const rs = reads.map(c => c.slice(0, 3).map(bare).filter(t => t.length > 1)).filter(c => c.length); if (!rs.length) return [];
  const len = rs.map(c => c[0].length).sort((a, b) => a - b)[rs.length >> 1], out = [];
  for (const { w, f, plus = 0 } of [...extra, ...FULL]) {
    if (Math.abs(f.length - len) > 2 + len * 0.2) continue;
    const top = Math.max(1.2, f.length * 0.45), cs = rs.map(c => Math.min(top, ...c.map((t, k) => dist(t, f, top) + k * 0.12))).sort((a, b) => a - b);
    // De bästa läsningarna väger mest: en dålig läsning ska inte fälla ordet
    const n = Math.max(1, Math.ceil(cs.length * 0.6)), avg = l => l.reduce((a, b) => a + b, 0) / l.length, c = (avg(cs.slice(0, n)) * 2 + avg(cs)) / 3;
    if (c < top * 0.95) out.push({ w, c: Math.max(0, c + plus) / Math.max(4, f.length) });
  }
  out.sort((a, b) => a.c - b.c);
  return out.filter((x, i) => out.findIndex(y => lc(y.w) === lc(x.w)) === i).slice(0, 6);
}
// Ord som kan bilda sammansättningar när de skrivits isär
const HEAD = new Set('färs bröd sås ost papper krydda mjölk korv lök kål filé mjöl socker medel kött fläsk soppa pasta glass sylt juice formar färg buljong skinka gurka bindor påsar potatis kakor'.split(' '));
const glue = s => s.replace(/(\p{L}+) (\p{L}+)/gu, (m, a, b) => HEAD.has(b.toLowerCase()) && KNOWN.has((a + b).toLowerCase()) ? a + b.toLowerCase() : m);
// Efter de här kommer ofta en smak eller sort ("te citron"), så då är det en enda vara
const TASTE = /(juice|jos|te|saft|sylt|soppa|yoghurt|glass|läsk|chips|kex|sås|krydda|färs|kvarg|ost|choklad|vatten|fil|gröt|must|buljong|chutney|räkor|bönor)$/;
/* "Gurka sallad" är två varor, men "Te citron" och "Grekisk yoghurt" är en */
function apart(s) {
  const t = s.split(' '); if (t.length !== 2) return [s];
  const [a, b] = t.map(x => x.toLowerCase());
  return KNOWN.has(a) && KNOWN.has(b) && !PLAIN.has(a) && !PLAIN.has(b) && !(TASTE.test(a) && /grönt|Skafferi|Dryck/.test(guess(b))) && !HEAD.has(b) && !FULL.some(e => e.w === a + ' ' + b) ? [t[0], cap(t[1])] : [s];
}
// Vanliga stavningar och kortformer
const ALIAS = { avocado: 'avokado', spagetti: 'spaghetti', mosarella: 'mozzarella', cremefraiche: 'creme fraiche', gullök: 'gul lök', marsmallows: 'marshmallows', shampoo: 'schampo', schampoo: 'schampo', bbqsås: 'bbq-sås', 'bbq sås': 'bbq-sås', mayonäs: 'majonnäs', majonäs: 'majonnäs', mayonnaise: 'majonnäs', tortillia: 'tortilla', gochujangpasta: 'gochujang pasta', 'små tortilla': 'små tortillas', 'små tortillia': 'små tortillas' };
// Tryckt text på lappen som inte är varor
const PRINT = /^(mån|tis|ons|tors|fre|lör|sön)dag$|^veckomeny$|^övrigt$|^att handla$|^inköpslista$|^handla$/i;
function pieces(t) {
  return t.split(/,(?!\d)|;/).flatMap(p => {
    const q = p.split(/\s*(?:&|\+|\soch\s)\s*/);
    if (q.length > 1 && q.every(x => x.trim() && known(fix(x)))) return q;
    const plus = p.split(/\s*\+\s*/); // "pizzadeg + topping"
    return plus.length === 2 && plus.every(x => /^\p{L}{3,}( \p{L}+)?$/u.test(x.trim())) && plus.some(x => known(fix(x))) ? plus : [p];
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
  study(fixes);
  const extra = [...new Set([...past, ...Object.values(fixes)])].map(w => ({ w, f: bare(w), plus: -0.3 }));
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
          for (const e of fixF) { const k = dist(f, e.f, 1); if (k <= Math.min(1, n * 0.15) && k * 0.5 <= best.cost) best = { text: e.w, cost: k * 0.5, fix: true }; }
          for (const e of pastF) { const k = dist(f, e.f, limit(e.f.length)) * 0.8; if (k <= limit(e.f.length) * 0.8 && k < best.cost) best = { text: e.w, cost: k }; }
          cost += best.cost; size += n;
          const q = best.cost / Math.max(3, n), two = best.text.split(' & ');
          if (two.length === 2 && two.every(known)) return two.map(x => ({ name: cap(x), qty: '', read: cap(x), q }));
          return { name: cap(best.text), qty, read: cap(name), q, fix: best.fix };
        });
        if (!items.length) return;
        const key = items.map(i => i.name.toLowerCase()).join('|'), w = [1, 0.6, 0.5, 0.4, 0.3][rank] * Math.exp(-9 * cost / Math.max(4, size));
        const v = votes.get(key) || { w: 0, top: 0 };
        v.w += w; (v.reads ??= []).push(items.map(i => i.read)); if (w > v.top) Object.assign(v, { top: w, items, head });
        votes.set(key, v);
      });
    }
    const order = [...votes.values()].sort((a, b) => b.w - a.w);
    const box = { x: row.x, y: row.y, w: row.w, h: row.h, tight: !!row.mark, n: row.reads.length };
    if (!order.length) { if (row.mark) out.push({ name: '', qty: '', read: '', dept: '', box, alt: [], sure: false }); continue; }
    const win = order[0], total = order.reduce((s, v) => s + v.w, 0);
    const same = order.filter(v => v.items.length === win.items.length);
    win.items.forEach((it, k) => {
      const alt = [];
      // Väg alla läsningar av just den här varan mot kända varor
      const reads = win.items.length === 1 ? row.reads.map(x => (x.candidates?.length ? x.candidates : [x]).map(c => pieces(strip(c.text)).length === 1 ? splitQty(pieces(strip(c.text))[0]).name.replace(/(\S) ?\(.*$/, '$1') : '').filter(Boolean)).filter(c => c.length) : same.flatMap(v => v.reads.map(t => [t[k]]));
      const best = pool(reads, extra), own = best.find(b => lc(b.w) === lc(it.name)), b = best[0];
      if (it.fix) it.q = 0; // en tidigare rättning gäller före allt annat
      else if (b && !own && b.c < (known(it.name) ? Math.min(0.24, it.q + 0.06) : 0.24) || b && own && b !== own && b.c < own.c - 0.02) { it.name = cap(b.w); it.q = b.c; it.close = b.c > 0.15 || best[1] && best[1].c < b.c + 0.05; }
      else if (own) { it.q = Math.min(it.q, own.c); it.close = best.some(x => x !== own && x.c < own.c + 0.05); }
      const push = n => { if (n && alt.length < 3 && n.toLowerCase() !== it.name.toLowerCase() && !alt.some(a => a.toLowerCase() === n.toLowerCase())) alt.push(n); };
      for (const v of order.slice(1, 8)) if (v.items.length === win.items.length && v.items[k].q < 0.2) push(v.items[k].name);
      for (const m of best) push(cap(m.w));
      if (!/\s/.test(it.read)) for (const m of near(fold(it.read))) push(cap(m.w));
      // Antal kan finnas i en annan läsning än den vinnande
      const qty = it.qty || order.find(v => v.items.length === win.items.length && v.items[k].qty && v.w > total * 0.15)?.items[k].qty || '';
      it.name = glue(it.name).replace(/ (\p{L}|[^\p{L}\d] ?\p{L}{1,2})$/u, m => /[Ll]/.test(m) ? m : '');
      if (ALIAS[lc(it.name)]) it.name = cap(ALIAS[lc(it.name)]);
      if (PRINT.test(it.name)) return;
      for (const n of apart(it.name)) {
        const d = guess(n);
        out.push({ name: n, qty, read: it.read, dept: d === OTHER && win.head && win.head !== OTHER ? win.head : '', box, alt, sure: it.q < 0.12 && !it.close && (win.w > total * 0.5 || !!own || lc(it.name) === lc(b?.w ?? '')) });
      }
    });
  }
  const ink = out.filter(r => r.box.tight);
  if (ink.length > 2) {
    const x0 = Math.min(...ink.map(r => r.box.x)) - 0.03, x1 = Math.max(...ink.map(r => r.box.x + r.box.w)) + 0.03, y0 = Math.min(...ink.map(r => r.box.y)) - 0.04, y1 = Math.max(...ink.map(r => r.box.y + r.box.h)) + 0.04;
    for (let i = out.length; i--;) { const r = out[i], b = r.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2; if (!b.tight && !(r.sure && b.n > 1 && KNOWN.has(lc(r.name)) && cx > x0 && cx < x1 && cy > y0 && cy < y1)) out.splice(i, 1); }
  }
  const got = out.filter(r => r.name);
  return out.length - got.length > got.length ? got : out;
}
const api = { count, study, HAND, bare, OTHER, DEPTS: Object.keys(WORDS), VOCAB, guess, splitQty, parse, cap, fold, dist };
if (typeof module !== 'undefined') module.exports = api; else root.Lexikon = api;
})(globalThis);
