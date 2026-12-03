'use strict';

// Vzorová zápočtová písomka (opakujúci). Výsledky sa počítajú z dát.
THEORY.push((() => {
  const { div, table, row, sol, mx, graph, havel, dist, lap, incidence, bounds } = Blocks;
  const set = a => a.length ? '{' + a.join(', ') + '}' : '∅';
  const f = s => fm(Logic.str(Logic.parse(s)));
  const ys = b => b ? 'áno' : 'nie';

  // ---------- 1. relácie ----------
  const A1 = [2, 4, 8, 10, 12];
  const rels = [
    ['R₁', 'y − x ≤ 4', (x, y) => y - x <= 4],
    ['R₂', 'y > x', (x, y) => y > x],
    ['R₃', '|x − y| ≤ 3', (x, y) => Math.abs(x - y) <= 3],
    ['R₄', 'x | y alebo y | x', (x, y) => y % x === 0 || x % y === 0]
  ];
  const reasons = {
    'R₁': { refl: 'x − x = 0 ≤ 4', anti: '', sym: '', trans: '' },
    'R₂': { refl: '', anti: 'y > x a x > y nemôžu platiť naraz, predpoklad nie je nikdy splnený', sym: '', trans: 'z y > x a z > y vyplýva z > x' },
    'R₃': { refl: '|x − x| = 0 ≤ 3', sym: '|x − y| = |y − x|', anti: '', trans: '' },
    'R₄': { refl: 'x | x', sym: 'podmienka „x | y alebo y | x“ je rovnaká pre (x, y) aj (y, x)', anti: '', trans: '' }
  };
  const pair = (a, b) => `(${a}, ${b})`;
  const why = (name, k, p) => {
    if (p.ok) return 'platí: ' + (reasons[name][k] || 'overené pre všetky prvky');
    const w = p.w;
    return 'neplatí, KP: ' + {
      refl: () => `${pair(w[0], w[0])} ∉ ${name}`,
      sym: () => `${pair(w[0], w[1])} ∈ ${name}, ale ${pair(w[1], w[0])} ∉ ${name}`,
      anti: () => `${pair(w[0], w[1])} ∈ ${name} aj ${pair(w[1], w[0])} ∈ ${name}, pričom ${w[0]} ≠ ${w[1]}`,
      trans: () => `${pair(w[0], w[1])} ∈ ${name} a ${pair(w[1], w[2])} ∈ ${name}, ale ${pair(w[0], w[2])} ∉ ${name}`
    }[k]();
  };
  const sol1 = rels.map(([name, cond, fn]) => {
    const R = [];
    A1.forEach(x => A1.forEach(y => { if (fn(x, y)) R.push([x, y]); }));
    const p = Rel.props(A1, R);
    const M = A1.map(x => A1.map(y => +fn(x, y)));
    return `<h4>${name}: ${cond}</h4>` + row(mx(M, name, A1)) +
      `<p class="muted">${name} = {${R.map(([a, b]) => pair(a, b)).join(', ')}}</p><ul>` +
      [['refl', 'reflexívna'], ['sym', 'symetrická'], ['anti', 'antisymetrická'], ['trans', 'tranzitívna']]
        .map(([k, n]) => `<li><b>${n}:</b> ${why(name, k, p[k])}</li>`).join('') + '</ul>';
  }).join('');

  // ---------- 2. zväzy ----------
  const hasseOf = P => Draw.hasse(P.labels, P.level, P.covers);
  const A2a = div([2, 4, 6, 10, 12, 30, 60]);
  const ix = (P, x) => P.labels.indexOf(String(x));
  const op = (P, kind, x, y) => { const r = P[kind](ix(P, x), ix(P, y)); return r < 0 ? 'neexistuje' : P.labels[r]; };
  const ops2a = [[2, 10], [4, 10], [12, 30]];
  const A2b = div([1, 2, 4, 5, 20, 25, 50, 100]);
  const q2b = [['sup', [2, 25, 50]], ['sup', [2, 4, 20]], ['sup', [2, 5]], ['inf', [4, 20, 50]], ['inf', [5, 25, 50]], ['inf', [20, 50]]];
  const Dn = n => U.range(n).map(k => k + 1).filter(k => n % k === 0);
  const [D12, D32, D50] = [12, 32, 50].map(n => div(Dn(n)));
  const iso = [[1, 1], [2, 5], [3, 2], [4, 25], [6, 10], [12, 50]];
  const A2d = [1, 2, 4, 9, 12, 18, 36], P2d = div(A2d);
  const gcd = (a, b) => b ? gcd(b, a % b) : a;

  // ---------- 3. vyplývanie ----------
  const t3 = [
    [['(x => y) | z', 'x <=> !z', '(x & y) => z', '!y & z'], '(x | y) => z'],
    [['(x <=> y) | z', 'x => !z', '(x & y) => z', '!y & z'], '(x & y) => z']
  ];
  const sol3 = t3.map(([Ms, al], k) => {
    const M = Ms.map(Logic.parse), a = Logic.parse(al), ok = v => M.every(x => Logic.ev(x, v));
    const cols = [...M.map(x => ({ h: Logic.str(x), fn: v => Logic.ev(x, v) })), { h: 'α', main: true, fn: v => Logic.ev(a, v) }];
    const sat = Logic.satisfiable(M), ent = Logic.entails(M, a);
    return `<h4>${'ab'[k]})</h4>` + Logic.table(['x', 'y', 'z'], cols, v => ok(v) ? 'hl' : '', (c, v, val) => c.main && ok(v) && !val ? 'bad' : '') +
      `<p>Zvýraznený riadok (x = 0, y = 0, z = 1) je jediný, kde sú pravdivé všetky formuly z M, preto je M <b>${sat ? 'splniteľná' : 'nesplniteľná'}</b>. ` +
      `V ňom je α = 1, preto <b>M ⊨ α ${ent ? 'platí' : 'neplatí'}</b>.</p>` +
      `<p class="muted">Rýchlejšie: z ¬y ∧ z je y = 0 a z = 1. Potom ${k ? 'x ⇒ ¬z dáva x = 0' : 'x ⇔ ¬z dáva x = 0'}.</p>`;
  }).join('');

  // ---------- 4. boolovské funkcie ----------
  const vs = ['x', 'y', 'z'];
  const bitsOf = s => { const g = Logic.parse(s); return U.range(8).map(m => +Logic.ev(g, { x: !!(m & 4), y: !!(m & 2), z: !!(m & 1) })).join(''); };
  const lit = (m, i, dnf) => { const b = (m >> (2 - i)) & 1; return dnf ? (b ? vs[i] : '¬' + vs[i]) : (b ? '¬' + vs[i] : vs[i]); };
  const ndt = bits => U.range(8).filter(m => bits[m] === '1').map(m => '(' + [0, 1, 2].map(i => lit(m, i, true)).join(' ∧ ') + ')').join(' ∨ ');
  const nkt = bits => U.range(8).filter(m => bits[m] === '0').map(m => '(' + [0, 1, 2].map(i => lit(m, i, false)).join(' ∨ ') + ')').join(' ∧ ');
  const minForms = bits => {
    const mask = U.range(8).reduce((s, m) => s + (bits[m] === '1' ? 1 << m : 0), 0);
    return {
      mdt: minimize(mask, 3, true).cubes.map(c => cubeStr(c, vs, true)).join(' ∨ '),
      mkt: minimize(mask, 3, false).cubes.map(c => cubeStr(c, vs, false)).join(' ∧ ')
    };
  };
  const t4 = [
    ['a', '(x & !y & !z) | (!x & y & z) | (x & y & z) | (!x & y & !z)', 'úplný KNT'],
    ['b', '(x | !y | !z) & (!x | y | z) & (x | y | z) & (!x | y | !z)', 'úplný DNT'],
    ['c', '(x | (y & z)) => !(y <=> !z)', 'úplný DNT aj KNT']
  ];
  const sol4 = t4.map(([k, s, ask]) => {
    const bits = bitsOf(s), m = minForms(bits);
    const zero = U.range(8).filter(i => bits[i] === '0').map(i => i.toString(2).padStart(3, '0'));
    const one = U.range(8).filter(i => bits[i] === '1').map(i => i.toString(2).padStart(3, '0'));
    return `<h4>${k})</h4><p>f = 1 pre ${one.join(', ')} a f = 0 pre ${zero.join(', ')}.` +
      (k === 'c' ? ' Pomôcka: ¬(y ⇔ ¬z) |=| y ⇔ z, teda pravá strana je 1, keď y = z.' : '') + '</p>' +
      Blocks.kmap(bits) +
      `<p><b>Úplný DNT:</b> ${fm(ndt(bits))}<br><b>Úplný KNT:</b> ${fm(nkt(bits))}</p>` +
      `<p><b>MDT:</b> ${fm(m.mdt)}<br><b>MKT:</b> ${fm(m.mkt)}</p>`;
  }).join('');

  // ---------- 5. Havel ----------
  const s5 = [[8, 4, 5, 7, 3, 2, 4, 1], [8, 4, 5, 7, 3, 2, 4, 1, 5], [8, 4, 5, 7, 3, 2, 4, 1, 4, 4]];
  const h5 = havel(s5[2]);
  const k5 = [6, 6, 5, null, 3, 2, 2, 2];
  const withK = k => havel(k5.map(x => x ?? k));

  // ---------- 6. grafy ----------
  const lab6 = U.range(6).map(i => `v${i + 1}`);
  const B6a = [[0, 1, 1, 0, 0, 1], [1, 0, 1, 0, 0, 0], [1, 1, 0, 1, 0, 0], [0, 0, 1, 0, 1, 1], [0, 0, 0, 1, 0, 0], [1, 0, 0, 1, 0, 0]];
  const edgesOf = M => { const e = []; M.forEach((r, i) => r.forEach((v, j) => { if (v && i < j) e.push([i, j]); })); return e; };
  const d6a = dist(6, edgesOf(B6a));
  const A6 = [[1, 0, 0, 1, 0, 1, 0, 0], [0, 0, 0, 1, 0, 0, 1, 1], [0, 1, 0, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 0, 0, 0], [0, 0, 1, 0, 1, 0, 0, 0], [1, 0, 1, 0, 0, 0, 1, 0]];
  const E6b = U.range(8).map(j => U.range(6).filter(i => A6[i][j]));
  const d6b = dist(6, E6b), k6b = lap(6, E6b);
  const pos6b = [[40, 40], [170, 40], [210, 120], [170, 200], [40, 200], [0 + 10, 120]].map(([x, y]) => [x + 10, y]);
  // prvé tri kostry v poradí podmnožín hrán
  const trees = (n, E, cnt) => {
    const out = [];
    const isTree = S => { const D = Graph.dist(n, S); return !D[0].includes(Infinity); };
    const rec = (start, S) => {
      if (out.length >= cnt) return;
      if (S.length === n - 1) { if (isTree(S)) out.push([...S]); return; }
      for (let i = start; i < E.length; i++) { S.push(E[i]); rec(i + 1, S); S.pop(); if (out.length >= cnt) return; }
    };
    rec(0, []);
    return out;
  };
  const lab7 = ['a', 'b', 'c', 'd', 'e', 'f', 's'];
  const E6c = [[0, 1], [1, 2], [2, 5], [5, 4], [4, 3], [3, 0], [1, 6], [6, 4], [0, 6], [6, 5], [3, 6], [6, 2]];
  const pos6c = [[20, 20], [110, 20], [200, 20], [20, 120], [110, 120], [200, 120], [110, 70]];
  const k6c = lap(7, E6c);
  const B6d = [[0, 0, 1, 0, 0, 0], [0, 0, 0, 1, 0, 0], [1, 0, 0, 0, 0, 1], [0, 1, 0, 0, 0, 0], [0, 0, 0, 0, 0, 1], [0, 0, 1, 0, 1, 0]];
  const pw6d = Graph.boolPowers(B6d);

  const task = (n, title, body, solution) => `<h3>Úloha ${n}. ${title}</h3>${body}${sol(solution)}`;

  return {
    id: 'vzor-opak', zp: 2, zps: [1], topic: 'vzor', title: 'Vzorová písomka (opakujúci)',
    practice: ['relation-props', 'lattice', 'bounds', 'entail', 'boolean-min', 'havel', 'matrix-dist', 'connected', 'spanning'],
    html: `
<p>Vzorová zápočtová písomka pre opakujúcich. Pokrýva celý semester: úlohy 2, 5 a 6 sú látka zápočtu 2, úlohy 1, 3 a 4 zápočtu 1. Najprv rieš na papieri, potom si otvor riešenie.</p>
<p class="muted">Pruh nad premennou (x̄) znamená negáciu ¬x. Zväzové operácie ∧̇ a ∨̇ tu píšeme ako ∧ a ∨.</p>

${task(1, 'Vlastnosti relácií', `<p>Je daná množina A = {2, 4, 8, 10, 12}. Zistite, ktoré z vlastností reflexívnosť, symetrickosť, antisymetrickosť a tranzitívnosť platia v binárnej relácii</p>
<ol type="a">${rels.map(([n, c]) => `<li>${n} = {(x, y) ∈ A × A; ${c}}</li>`).join('')}</ol>
<p><b>Ku každej vlastnosti je potrebné napísať jej definíciu, rozhodnúť, či platí, a tvrdenie odôvodniť.</b></p>`,
`<p><b>Definície</b> (pre všetky a, b, c ∈ A):</p><ul>
<li><b>reflexívnosť:</b> (a, a) ∈ R</li><li><b>symetrickosť:</b> (a, b) ∈ R ⇒ (b, a) ∈ R</li>
<li><b>antisymetrickosť:</b> ((a, b) ∈ R ∧ (b, a) ∈ R) ⇒ a = b</li><li><b>tranzitívnosť:</b> ((a, b) ∈ R ∧ (b, c) ∈ R) ⇒ (a, c) ∈ R</li></ul>
<p class="muted">KP je kontrapríklad. Pri vlastnosti, ktorá platí, stačí overiť definíciu pre všetky dvojice, napríklad v matici.</p>` + sol1)}

${task(2, 'Zväzy', `<p><b>(a)</b> Nech A = {2, 4, 6, 10, 12, 30, 60}. Znázornite Hasseho diagram čiastočne usporiadanej množiny (A, |). Určte ${ops2a.map(([x, y]) => `${x} ∧ ${y}, ${x} ∨ ${y}`).join('; ')}. Ku každému prvku nájdite všetky komplementy, ak existujú, a rozhodnite, či (A, |) je komplementárny zväz.</p>
<p><b>(b)</b> Nech A = {1, 2, 4, 5, 20, 25, 50, 100}. Znázornite Hasseho diagram (A, |). Určte ${q2b.map(([k, M]) => `${k}{${M.join(', ')}}`).join(', ')}. Rozhodnite, či (A, |) je zväz.</p>
<p><b>(c)</b> Rozhodnite, ktoré zo zväzov (D₁₂, |), (D₃₂, |), (D₅₀, |) sú izomorfné. Ak sú izomorfné, popíšte izomorfizmus.</p>
<p><b>(d)</b> Rozhodnite, či zväz (A, |), kde A = {1, 2, 4, 9, 12, 18, 36}, je podzväzom zväzu (D₃₆, |).</p>`,
`<h4>(a)</h4>${hasseOf(A2a)}
${table(['', ...ops2a.map(([x, y]) => `${x} a ${y}`)], [
  ['priesek ∧', ...ops2a.map(([x, y]) => op(A2a, 'inf', x, y))],
  ['spojenie ∨', ...ops2a.map(([x, y]) => op(A2a, 'sup', x, y))]])}
<p>Pozor: NSN(4, 10) = 20, ale 20 ∉ A. Jediné spoločné horné ohraničenie v A je 60, preto <b>4 ∨ 10 = 60</b>.</p>
<p><b>Komplementy</b> (0 = 2, I = 60):</p>${Blocks.compl(A2a)}
<p>Prvok 6 nemá komplement, preto zväz <b>nie je komplementárny</b>. Prvok 4 má dva komplementy (10 aj 30), takže nie je ani distributívny.</p>
<h4>(b)</h4>${hasseOf(A2b)}
${table(['', 'horné / dolné ohraničenia', 'výsledok'], q2b.map(([k, M]) => {
  const r = bounds(A2b, M.map(x => ix(A2b, x))), L = A2b.labels;
  const hs = (k === 'sup' ? r.h : r.d).map(i => L[i]), v = k === 'sup' ? r.sup : r.inf;
  return [`${k}{${M.join(', ')}}`, `${k === 'sup' ? 'h' : 'd'}(M) = ${set(hs)}`, v < 0 ? '<b class="badtxt">neexistuje</b>' : `<b>${L[v]}</b>`];
}))}
<p>sup{2, 5} neexistuje, lebo 20 a 50 sú dve najmenšie horné ohraničenia a sú neporovnateľné. Podobne inf{20, 50} neexistuje kvôli 2 a 5. Preto (A, |) <b>nie je zväz</b>.</p>
<h4>(c)</h4>${row(hasseOf(D12) + '<p class="muted">D₁₂</p>', hasseOf(D32) + '<p class="muted">D₃₂</p>', hasseOf(D50) + '<p class="muted">D₅₀</p>')}
<p>D₃₂ = {1, 2, 4, 8, 16, 32} je <b>reťazec</b>, každé dva prvky sú porovnateľné. D₁₂ a D₅₀ majú neporovnateľné prvky (napr. 2 a 3), preto D₃₂ nie je izomorfný ani s jedným z nich.</p>
<p>12 = 2² · 3 a 50 = 2 · 5². Diagramy D₁₂ a D₅₀ majú rovnaký tvar, <b>(D₁₂, |) ≅ (D₅₀, |)</b>. Izomorfizmus vymení úlohy prvočísel: 2<sup>a</sup> · 3<sup>b</sup> ↦ 5<sup>a</sup> · 2<sup>b</sup>.</p>
${table(['x ∈ D₁₂', ...iso.map(p => p[0])], [['f(x) ∈ D₅₀', ...iso.map(p => p[1])]])}
<p>f je bijekcia a zachováva deliteľnosť: x | y ⇔ f(x) | f(y).</p>
<h4>(d)</h4>${hasseOf(P2d)}
<p>(A, |) <b>je zväz</b>, každá dvojica má v A spojenie aj priesek. <b>Podzväz</b> však musí mať rovnaké operácie ako (D₃₆, |), teda NSD a NSN dvojice musia ležať v A.</p>
<p>NSD(12, 18) = 6 ∉ A. V A je 12 ∧ 18 = ${op(P2d, 'inf', 12, 18)}, ale v D₃₆ je 12 ∧ 18 = ${gcd(12, 18)}. Preto (A, |) <b>nie je podzväzom</b> (D₃₆, |). Rovnako NSD(9, 12) = 3 ∉ A.</p>`)}

${task(3, 'Splniteľnosť a vyplývanie', `<p>Rozhodnite, či množina M je splniteľná a či formula α vyplýva z M, ak</p><ol type="a">
${t3.map(([Ms, al]) => `<li>M = ${fm('{' + Ms.map(s => Logic.str(Logic.parse(s))).join(', ') + '}')}, α: ${f(al)}</li>`).join('')}</ol>`, sol3)}

${task(4, 'Boolovské funkcie', `<p><b>(a)</b> Daná je formula v úplnom disjunktívnom tvare ${f(t4[0][1])}. Napíšte úplný konjunktívny normálny tvar, minimálny KNT a minimálny DNT.</p>
<p><b>(b)</b> Daná je formula v úplnom konjunktívnom tvare ${f(t4[1][1])}. Napíšte úplný disjunktívny normálny tvar, minimálny KNT a minimálny DNT.</p>
<p><b>(c)</b> Nájdite úplný DNT a úplný KNT boolovskej funkcie realizovanej formulou ${fm('[x ∨ (y ∧ z)] ⇒ ¬(y ⇔ ¬z)')}. Obidva tvary minimalizujte.</p>`, sol4)}

${task(5, 'Grafové postupnosti', `<p><b>(a)</b> Určte, či sú grafové postupnosti ${s5.map(s => s.join(', ')).join('; ')}. V oboch prípadoch (áno aj nie) tvrdenie zdôvodnite. Ak je postupnosť grafová, znázornite diagram grafu.</p>
<p><b>(b)</b> Určte, pre aké hodnoty k je postupnosť 6, 6, 5, k, 3, 2, 2, 2 grafová. Zdôvodnite a znázornite diagram grafu.</p>`,
`<h4>(a)</h4><ul><li><b>${s5[0].join(', ')}:</b> 8 vrcholov, ale stupeň 8 &gt; 7 = n − 1. <b>Nie je grafová.</b></li>
<li><b>${s5[1].join(', ')}:</b> súčet stupňov je 39, nepárny. <b>Nie je grafová.</b></li>
<li><b>${s5[2].join(', ')}:</b> 10 vrcholov, najväčší stupeň 8 ≤ 9 a súčet 42 je párny. Havlova veta:</li></ul>
${h5.html}${row(h5.final('Graf má 21 hrán. Písmeno je vrchol, číslo stupeň.'))}
<h4>(b)</h4><p>8 vrcholov, preto k ≤ 7. Súčet 26 + k musí byť párny, preto k ∈ {0, 2, 4, 6}. Dva vrcholy stupňa 6 nestačia na záver, že k ≥ 1 (vrcholov je 8), preto overíme všetky:</p>
<div class="havel-grid">${[0, 2, 4, 6].map(k => `<div class="card-mini"><b>k = ${k}</b>${withK(k).html}</div>`).join('')}</div>
<p><b>Postupnosť je grafová pre k = 2 a k = 4.</b></p>${row(withK(2).final('k = 2, 14 hrán'), withK(4).final('k = 4, 15 hrán'))}`)}

${task(6, 'Grafy a matice', `<p><b>(a)</b> Graf G je zadaný maticou susednosti B. Bez kreslenia určte dvojice vrcholov so vzdialenosťou 2, dvojice so vzdialenosťou väčšou ako 2, polomer a stred.</p>
${row(mx(B6a, 'B', lab6))}
<p><b>(b)</b> Graf G je zadaný maticou incidencie A. Znázornite graf, určte excentricity, polomer, priemer a stred, vypočítajte počet kostier a načrtnite tri kostry.</p>
${row('<figure class="bl-mxf"><figcaption>A</figcaption>' + U.matrix(A6, lab6, U.range(8).map(i => `h${i + 1}`)) + '</figure>')}
<p><b>(c)</b> Vypočítajte počet kostier grafu na obrázku a znázornite aspoň 3 kostry.</p>
${row(graph(7, E6c, U.range(7).map(() => ''), { w: 220, h: 140, pos: pos6c }))}
<p><b>(d)</b> Bez kreslenia určte, či je súvislý graf zadaný maticou susednosti B.</p>
${row(mx(B6d, 'B', lab6))}`,
`<h4>(a)</h4>${d6a.mats}
<ul><li>Vzdialenosť 2 (0 v B<sup>(1)</sup>, 1 v B<sup>(2)</sup>): ${d6a.pr(x => x === 2)}</li><li>Vzdialenosť väčšia ako 2 (0 v B<sup>(2)</sup>): ${d6a.pr(x => x > 2)}</li></ul>${d6a.eccT}
<h4>(b)</h4><p>Každý stĺpec matice A je hrana: ${E6b.map((e, i) => `h${i + 1} = v${e[0] + 1}v${e[1] + 1}`).join(', ')}.</p>
${row(graph(6, E6b, lab6, { w: 240, h: 240, pos: pos6b }))}${d6b.mats}${d6b.eccT}
<p>Všetky vrcholy majú excentricitu 2, preto je <b>stredom celý graf</b>.</p>
${row(mx(k6b.Q, 'D − B', lab6), mx(k6b.del(0), 'bez v1', lab6.slice(1)))}
<p>det = <b>${k6b.count}</b>, graf má <b>${k6b.count} kostier</b>. Tri z nich (každá má 5 hrán):</p>
${row(...trees(6, E6b, 3).map((T, i) => graph(6, T, lab6, { w: 170, h: 170, pos: pos6b.map(([x, y]) => [x * 0.7, y * 0.7]), cap: `${i + 1}. kostra` })))}
<h4>(c)</h4><p>Vonkajší obdĺžnik je kružnica a, b, c, f, e, d so 6 vrcholmi. Stred s je spojený so všetkými šiestimi. Takýto graf sa volá <b>koleso</b>.</p>
${row(graph(7, E6c, lab7, { w: 220, h: 140, pos: pos6c }))}
${row(mx(k6c.Q, 'D − B', lab7), mx(k6c.del(6), 'bez stredu s', lab7.slice(0, 6)))}
<p>Determinant matice 6 × 6 je <b>${k6c.count}</b>, graf má <b>${k6c.count} kostier</b>. Ručne to rátaj rozvojom podľa riadka s nulami alebo pričítavaním riadkov, ktoré determinant nemení.</p>
${row(...trees(7, E6c, 3).map((T, i) => graph(7, T, lab7, { w: 170, h: 110, pos: pos6c.map(([x, y]) => [x * 0.75 + 5, y * 0.75 + 5]), cap: `${i + 1}. kostra` })))}
<h4>(d)</h4>${Blocks.powers(B6d, lab6)}
<p>B<sup>(${pw6d.length})</sup> = B<sup>(${pw6d.length - 1})</sup> a sú v nej nuly, preto graf <b>nie je súvislý</b>. Komponenty: {v1, v3, v5, v6} a {v2, v4}.</p>`)}
`
  };
})());
