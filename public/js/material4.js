'use strict';

// Planárne grafy a digrafy (cvičenie 2. 12.). Podľa poznámok je to už za rozsahom zápočtu 2.
// Navyše príklad p(T) = 15 z toho istého cvičenia, ktorý do rozsahu patrí.
(() => {
  const { table, row, sol, mx, graph, lap } = Blocks;

  // ---------- p(T) = 15 do kapitoly o kostrách ----------
  const lab = U.range(6).map(i => `v${i + 1}`);
  const E15 = [[0, 1], [0, 4], [1, 2], [1, 5], [2, 3], [3, 5], [4, 5]];
  const L15 = lap(6, E15);
  const M5 = L15.del(5);
  const R5 = M5[4].map((x, j) => x + 2 * M5[0][j]);
  const A4 = [M5[1], M5[2], M5[3], R5].map(r => r.slice(0, 4));
  const R3 = A4[2].map((x, j) => x + 2 * A4[1][j]);
  const A3 = [A4[0], R3, A4[3]].map(r => r.slice(0, 3));
  THEORY.find(t => t.id === 'p3b').html += `
<h3>Príklad z cvičenia (2. 12.): p(T) = 15</h3>
<p>Graf je daný maticou susednosti B. Vypočítaj počet kostier.</p>
${row(mx(L15.B, 'B', lab))}
${sol(row(graph(6, E15, lab, { w: 200, h: 200 }), mx(L15.Q, 'D − B', lab)) +
  `<p>Vynecháme 6. riadok a 6. stĺpec. Determinant 5 × 5 zjednodušíme úpravami riadkov, ktoré ho nemenia (k riadku pričítame násobok iného riadka):</p>` +
  row(mx(M5, 'D₆ − B₆'), mx([...M5.slice(0, 4), R5], 'R₅ + 2R₁')) +
  `<p>V 5. stĺpci ostala jediná nenulová hodnota −1 v 1. riadku. Rozvoj podľa 5. stĺpca: (−1) · (−1)<sup>1+5</sup> · M₁₅ = −M₁₅.</p>` +
  row(mx(A4, 'M₁₅'), mx([A4[0], A4[1], R3, A4[3]], 'R₃ + 2R₂')) +
  `<p>V 4. stĺpci ostala jediná −1 v 2. riadku: M₁₅ = (−1) · (−1)<sup>2+4</sup> · det(A₃) = −det(A₃), teda p(T) = −M₁₅ = det(A₃).</p>` +
  row(mx(A3, 'A₃')) +
  `<p class="bl-m">det(A₃) = [0 + 27 + 0] − [6 + 6 + 0] = 27 − 12 = <b>${Graph.det(A3)}</b></p><p>Graf má <b>${L15.count} kostier</b>.</p>`)}`;

  // ---------- nová skupina: látka po zápočte 2 ----------
  TOPICS.push({ id: 'extra', name: 'Navyše: planárne grafy a digrafy', icon: '➕' });
  const note = `<div class="bl-trap"><p><b>Mimo rozsahu zápočtu 2.</b> V poznámkach je za príkladom p(T) = 15 napísané „PO TADE PÍSOMKA“. Táto látka príde až na skúšku.</p></div>`;

  // graf z trojuholníkov: vonkajší trojuholník, v ňom koleso (šesťuholník so stredom), pás medzi nimi z trojuholníkov
  const tri = (() => {
    const at = (r, deg) => [Math.round(150 + r * Math.cos(deg * Math.PI / 180)), Math.round(165 + r * Math.sin(deg * Math.PI / 180))];
    const outer = [270, 30, 150], hex = [270, 330, 30, 90, 150, 210];
    const P = [...outer.map(d => at(150, d)), ...hex.map(d => at(68, d)), [150, 165]];
    const E = [[0, 1], [1, 2], [2, 0]];
    for (let i = 0; i < 6; i++) E.push([3 + i, 3 + (i + 1) % 6], [3 + i, 9]);
    // každý vonkajší vrchol spojíme s vrcholom šesťuholníka v jeho smere a s jeho dvoma susedmi
    outer.forEach((d, o) => { const k = hex.indexOf(d); [-1, 0, 1].forEach(t => E.push([o, 3 + (k + t + 6) % 6])); });
    return { P, E };
  })();

  const k33 = [[120, 110], [40, 80], [190, 130], [140, 50], [110, 160], [80, 90]];
  const cube = [[20, 20], [200, 20], [200, 180], [20, 180], [50, 70], [110, 80], [110, 120], [70, 130]];
  const cubeE = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  const k5e = { P: [[20, 190], [200, 190], [110, 15], [110, 85], [110, 145]], E: [[0, 1], [0, 2], [1, 2], [0, 3], [1, 3], [2, 3], [0, 4], [1, 4], [3, 4]] };
  const full = n => { const e = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) e.push([i, j]); return e; };
  const k33E = []; [0, 1, 2].forEach(a => [3, 4, 5].forEach(b => k33E.push([a, b])));

  THEORY.push({
    id: 'planarne', zp: 2, topic: 'extra', title: 'Planárne grafy (cvičenie 2. 12.)',
    practice: ['planar-euler'],
    html: note + `
<p>Graf je <b>planárny</b>, ak sa dá nakresliť do roviny tak, že sa hrany nekrížia. Takýto diagram rozdelí rovinu na <b>oblasti</b>, neohraničená je vonkajšia oblasť. Pozor: rozhoduje, či sa to <i>dá</i> nakresliť. Aj planárny graf môže byť nakreslený s kríženiami.</p>
${table(['Veta', 'Kedy ju použiť'], [
  ['<b>Eulerova veta:</b> |H| − |V| + 2 = r (súvislý planárny graf)', 'chýba jeden z údajov |V|, |H|, r'],
  ['Každá oblasť je ohraničená kružnicou s k hranami: |H| = k · (|V| − 2) / (k − 2)', 'graf z trojuholníkov (k = 3), zo štvoruholníkov (k = 4)'],
  ['Súvislý planárny graf: |H| ≤ 3|V| − 6', 'ak to <b>neplatí</b>, graf nie je planárny'],
  ['Súvislý planárny graf bez trojuholníkov: |H| ≤ 2|V| − 4', 'napr. bipartitné grafy'],
  ['Každý planárny graf má vrchol stupňa menšieho ako 6', 'ak majú všetky vrcholy stupeň aspoň 6, graf nie je planárny'],
  ['K₅ a K₃,₃ nie sú planárne', 'najmenšie neplanárne grafy'],
  ['<b>Kuratowského veta:</b> G je planárny ⇔ neobsahuje podgraf homeomorfný s K₅ ani s K₃,₃', 'dôkaz, že graf nie je planárny']])}
<div class="bl-trap"><p><b>Pozor:</b> nerovnosti fungujú iba jedným smerom. Keď |H| ≤ 3|V| − 6 platí, z toho <b>nevyplýva</b>, že graf je planárny (napr. K₃,₃ má 9 ≤ 12, a predsa nie je planárny).</p></div>
<p><b>Homeomorfné grafy:</b> rozpolenie hrany nahradí hranu {u, v} dvoma hranami {u, z} a {z, v}. Grafy sú homeomorfné, ak vzniknú rozpoľovaním hrán z toho istého grafu. Vrcholy stupňa 2 si teda pri hľadaní K₅ alebo K₃,₃ môžeš „vyhladiť“.</p>

<h3>Príklad 1: pravidelný planárny graf</h3>
<p>Diagram súvislého planárneho k-pravidelného grafu s 30 hranami rozdeľuje rovinu na 20 oblastí. Aké sú stupne vrcholov?</p>
${sol(`<p class="bl-m">Eulerova veta: 30 − |V| + 2 = 20, teda |V| = 12.<br>Súčet stupňov: 12 · k = 2 · 30 = 60, teda <b>k = 5</b>.</p><p>Všetky vrcholy majú stupeň 5 (je to dvadsaťsten).</p>`)}

<h3>Príklad 2: oblasti ohraničené trojuholníkmi</h3>
<p>Načrtni súvislý planárny graf s |V| &gt; 6, v ktorom je každá oblasť ohraničená kružnicou dĺžky 3.</p>
${sol(`<p>Do vonkajšieho trojuholníka nakreslíme koleso: šesťuholník so stredom spojeným so všetkými jeho vrcholmi. Každý vrchol vonkajšieho trojuholníka spojíme s troma najbližšími vrcholmi šesťuholníka. Každá oblasť, aj vonkajšia, je trojuholník.</p>` +
  row(graph(10, tri.E, U.range(10).map(() => ''), { w: 300, h: 260, pos: tri.P })) +
  `<p class="bl-m">|V| = 10, |H| = 3 · (10 − 2) / (3 − 2) = 24, r = 24 − 10 + 2 = 16 (vrátane vonkajšej oblasti).</p>`)}

<h3>Príklad 3: Je graf planárny?</h3>
<div class="bl-work">
${row(
  graph(8, cubeE, U.range(8).map(() => ''), { w: 220, h: 200, pos: cube, cap: 'Kocka: je planárna, stačí ju prekresliť ako štvorec v štvorci.' }),
  graph(5, k5e.E, U.range(5).map(() => ''), { w: 220, h: 205, pos: k5e.P, cap: 'K₅ bez jednej hrany: je planárny.' }),
  graph(6, k33E.filter(([a, b]) => !(a === 2 && b === 5)), ['a', 'b', 'c', 'x', 'y', 'z'], { w: 230, h: 200, pos: k33, cap: 'K₃,₃ bez hrany cz: je planárny.' }))}
${row(
  graph(5, full(5), U.range(5).map(() => ''), { w: 170, cap: 'K₅: nie je planárny.' }),
  graph(6, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 3], [1, 4], [2, 5]], U.range(6).map(() => ''), { w: 170, cap: 'Šesťuholník s tromi hlavnými uhlopriečkami je K₃,₃: nie je planárny.' }))}
<ul><li>Ak po odstránení niekoľkých hrán zostane K₅ alebo K₃,₃ (alebo graf s nimi homeomorfný), pôvodný graf <b>nie je planárny</b>. Na tabuli: G − {h₁, h₂} ≅ K₃,₃.</li>
<li>Ak majú všetky vrcholy stupeň aspoň 6, graf <b>nie je planárny</b>. Na tabuli mal každý vrchol stupeň 6 alebo 7.</li>
<li>Ak chceš ukázať, že graf <b>je</b> planárny, prekresli ho bez kríženia.</li></ul></div>`
  });

  // ---------- digrafy ----------
  const vD = ['v1', 'v2', 'v3', 'v4', 'v5', 'v6'];
  const H = [['v1', 'v5'], ['v1', 'v6'], ['v6', 'v1'], ['v1', 'v2'], ['v1', 'v4'], ['v6', 'v5'], ['v6', 'v2'], ['v2', 'v6'], ['v4', 'v2'], ['v3', 'v2']];
  const deg = v => [H.filter(e => e[0] === v).length, H.filter(e => e[1] === v).length];
  const kind = ([o, i]) => o === i ? (o ? 'rovnovážny' : 'izolovaný') : !i ? 'prameň' : !o ? 'ústie' : o > i ? 'zosilňovač' : 'zoslabovač';

  // všetky súvislé neizomorfné digrafy s 3 vrcholmi
  const three = (() => {
    const P = [[0, 1], [1, 0], [0, 2], [2, 0], [1, 2], [2, 1]];
    const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    const seen = new Set(), out = [];
    for (let m = 0; m < 64; m++) {
      const e = P.filter((_, i) => (m >> i) & 1);
      if (new Set(e.map(([a, b]) => Math.min(a, b) + '-' + Math.max(a, b))).size < 2) continue;
      const can = Math.min(...perms.map(p => e.reduce((s, [a, b]) => s | 1 << P.findIndex(([x, y]) => x === p[a] && y === p[b]), 0)));
      if (!seen.has(can)) { seen.add(can); out.push(e); }
    }
    return out.sort((a, b) => a.length - b.length);
  })();

  THEORY.push({
    id: 'digrafy', zp: 2, topic: 'extra', title: 'Digrafy (cvičenie 2. 12.)',
    practice: ['digraph-degrees'],
    html: note + `
<p><b>Digraf</b> má orientované hrany (u, v), slučky nemá. <b>Vonkajší stupeň</b> δ⁺(v) je počet hrán, ktoré z v vychádzajú, <b>vnútorný stupeň</b> δ⁻(v) počet hrán, ktoré do v vchádzajú. Platí Σ δ⁺(v) = Σ δ⁻(v) = |H|.</p>
${table(['Názov vrchola', 'Podmienka'], [['prameň', 'δ⁺ &gt; 0, δ⁻ = 0'], ['ústie', 'δ⁺ = 0, δ⁻ &gt; 0'], ['rovnovážny', 'δ⁺ = δ⁻'], ['zosilňovač', 'δ⁺ &gt; δ⁻ &gt; 0'], ['zoslabovač', '0 &lt; δ⁺ &lt; δ⁻']])}
<ul><li><b>Sled</b> ignoruje orientáciu, <b>spojenie</b> ide po šípkach. <b>Orientovaný ťah</b> neopakuje hrany, <b>dráha</b> neopakuje vrcholy, <b>cyklus</b> je uzavretá dráha.</li>
<li><b>Silne súvislý</b> digraf: z každého vrchola sa dá dostať do každého po šípkach.</li>
<li><b>Acyklický</b> digraf má aspoň jeden prameň a jedno ústie. Vrcholy sa dajú očíslovať tak, aby každá hrana viedla z menšieho čísla do väčšieho.</li>
<li>V matici incidencie je 1 pri začiatočnom a −1 pri koncovom vrchole hrany. Prvok matice Bⁿ udáva počet spojení dĺžky n.</li></ul>

<h3>Príklad z cvičenia</h3>
<p>Digraf má hrany ${H.map(([a, b]) => `(${a}, ${b})`).join(', ')}. Urči stupne a typy vrcholov.</p>
${sol(row(Draw.digraph(vD, H)) + table(['vrchol', ...vD], [['δ⁺', ...vD.map(v => deg(v)[0])], ['δ⁻', ...vD.map(v => deg(v)[1])], ['typ', ...vD.map(v => kind(deg(v)))]]) +
  `<p>Kontrola: Σ δ⁺ = Σ δ⁻ = ${H.length} = |H|. Na tabuli boli označené v3 prameň, v4 rovnovážny a v5 ústie.</p>`)}

<h3>Domáca úloha: všetky súvislé neizomorfné digrafy s 3 vrcholmi</h3>
${sol(`<p>Je ich <b>${three.length}</b>. Rozdelené podľa počtu hrán (2 až 6):</p><div class="dg-grid">` +
  three.map((e, i) => `<figure>${Draw.digraph(['1', '2', '3'], e.map(([a, b]) => [String(a + 1), String(b + 1)]))}<figcaption>${i + 1}. (${e.length} hrany)</figcaption></figure>`).join('') +
  `</div><p class="muted">Postup: vyber, ktoré z 3 dvojíc vrcholov sú spojené (aspoň 2, inak by digraf nebol súvislý). Každú spojenú dvojicu orientuj tromi spôsobmi (→, ←, ↔) a vyhoď izomorfné kópie.</p>`)}`
  });

  // ---------- úlohy ----------
  reg('planar-euler', 'extra', 'Eulerova veta o planárnych grafoch',
    'Počet vrcholov, hrán, oblastí a stupňov.', () => {
      // pravidelné planárne grafy: (|V|, k)
      const [V1, k] = U.pick([[4, 3], [6, 4], [8, 3], [12, 5], [20, 3], [6, 3], [10, 3], [8, 4], [12, 4], [12, 3]]);
      const H1 = V1 * k / 2, r1 = H1 - V1 + 2;
      const V2 = U.rnd(5, 14), H2 = 3 * V2 - 6, r2 = H2 - V2 + 2;
      const V3 = U.rnd(6, 12), over = U.chance(0.5), H3 = over ? 3 * V3 - 6 + U.rnd(1, 4) : 3 * V3 - 6 - U.rnd(0, 4);
      return {
        title: 'Eulerova veta',
        statement: `<p>(a) Diagram súvislého planárneho k-pravidelného grafu s <b>${H1}</b> hranami rozdeľuje rovinu na <b>${r1}</b> oblastí. Určte počet vrcholov a stupeň k.</p>` +
          `<p>(b) Súvislý planárny graf má <b>${V2}</b> vrcholov a každá jeho oblasť je ohraničená kružnicou dĺžky 3. Koľko má hrán a oblastí?</p>` +
          `<p>(c) Súvislý graf má ${V3} vrcholov a ${H3} hrán. Vyplýva z nerovnosti |H| ≤ 3|V| − 6, že nie je planárny?</p>`,
        form: F.part('a) počet vrcholov', 1, F.num('v')) + F.part('a) stupeň k', 1, F.num('k')) +
          F.part('b) počet hrán', 1, F.num('h')) + F.part('b) počet oblastí', 1, F.num('r')) +
          F.part('c) Vyplýva z nerovnosti, že graf nie je planárny?', 1, F.yesNo('c')),
        check(root) {
          const g = x => read.num(root, x), c = read.one(root, 'c');
          markChips(root, 'c', [over ? 'y' : 'n']);
          return result([
            P('a) vrcholy', g('v') === V1 ? 1 : 0, 1, g('v'), V1), P('a) stupeň', g('k') === k ? 1 : 0, 1, g('k'), k),
            P('b) hrany', g('h') === H2 ? 1 : 0, 1, g('h'), H2), P('b) oblasti', g('r') === r2 ? 1 : 0, 1, g('r'), r2),
            P('c) záver', c === (over ? 'y' : 'n') ? 1 : 0, 1, yn(c), over ? 'áno, graf nie je planárny' : 'nie, z nerovnosti nevyplýva nič')
          ]);
        },
        solution: `<p><b>a)</b> ${H1} − |V| + 2 = ${r1}, teda |V| = <b>${V1}</b>. Súčet stupňov ${V1} · k = 2 · ${H1} = ${2 * H1}, teda k = <b>${k}</b>.</p>` +
          `<p><b>b)</b> |H| = 3 · (|V| − 2) = 3 · ${V2 - 2} = <b>${H2}</b>, r = |H| − |V| + 2 = <b>${r2}</b>.</p>` +
          `<p><b>c)</b> 3|V| − 6 = ${3 * V3 - 6}. ${over ? `${H3} &gt; ${3 * V3 - 6}, nerovnosť neplatí, preto graf <b>nie je planárny</b>.` : `${H3} ≤ ${3 * V3 - 6}, nerovnosť platí, ale z toho <b>nevyplýva nič</b>. Graf môže, ale nemusí byť planárny.`}</p>`
      };
    });

  reg('digraph-degrees', 'extra', 'Stupne vrcholov v digrafe',
    'Vonkajší a vnútorný stupeň, prameň, ústie, rovnovážny vrchol.', () => {
      const n = U.rnd(5, 6), vs = U.range(n).map(i => `v${i + 1}`);
      let E;
      do {
        E = [];
        for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b && U.chance(0.25)) E.push([vs[a], vs[b]]);
      } while (E.length < n || vs.some(v => !E.some(e => e.includes(v))) || !vs.some(v => !E.some(e => e[1] === v)) || !vs.some(v => !E.some(e => e[0] === v)));
      E = U.shuffle(E);
      const d = v => [E.filter(e => e[0] === v).length, E.filter(e => e[1] === v).length];
      const ids = test => vs.filter(v => test(d(v)));
      const src = ids(([o, i]) => o > 0 && i === 0), snk = ids(([o, i]) => o === 0 && i > 0), bal = ids(([o, i]) => o === i);
      const opts = vs.map(v => ({ v, l: v }));
      return {
        title: 'Stupne vrcholov v digrafe',
        statement: `Digraf má vrcholy ${vs.join(', ')} a hrany ${fm('H = {' + E.map(([a, b]) => `(${a}, ${b})`).join(', ') + '}')}. Určte stupne a typy vrcholov.`,
        form: F.part('a) vonkajšie stupne δ⁺', 1, `<div class="assign">${vs.map((v, i) => `<label>${v}: ${F.num('o' + i)}</label>`).join('')}</div>`) +
          F.part('b) vnútorné stupne δ⁻', 1, `<div class="assign">${vs.map((v, i) => `<label>${v}: ${F.num('i' + i)}</label>`).join('')}</div>`) +
          F.part('c) pramene', 1, F.chips('s', opts)) + F.part('d) ústia', 1, F.chips('t', opts)) + F.part('e) rovnovážne vrcholy', 1, F.chips('b', opts)),
        check(root) {
          const okAll = k => vs.every((v, i) => read.num(root, k + i) === d(v)[k === 'o' ? 0 : 1]);
          const pick = k => read.chips(root, k);
          markChips(root, 's', src); markChips(root, 't', snk); markChips(root, 'b', bal);
          return result([
            P('a) δ⁺', okAll('o') ? 1 : 0, 1, vs.map((v, i) => read.num(root, 'o' + i) ?? '–').join(', '), vs.map(v => d(v)[0]).join(', ')),
            P('b) δ⁻', okAll('i') ? 1 : 0, 1, vs.map((v, i) => read.num(root, 'i' + i) ?? '–').join(', '), vs.map(v => d(v)[1]).join(', ')),
            P('c) pramene', U.setEq(pick('s'), src) ? 1 : 0, 1, U.list(pick('s')), U.list(src)),
            P('d) ústia', U.setEq(pick('t'), snk) ? 1 : 0, 1, U.list(pick('t')), U.list(snk)),
            P('e) rovnovážne', U.setEq(pick('b'), bal) ? 1 : 0, 1, U.list(pick('b')), U.list(bal))
          ]);
        },
        solution: Draw.digraph(vs, E) + Blocks.table(['vrchol', ...vs], [['δ⁺', ...vs.map(v => d(v)[0])], ['δ⁻', ...vs.map(v => d(v)[1])], ['typ', ...vs.map(v => kind(d(v)))]]) +
          `<p>Kontrola: Σ δ⁺ = Σ δ⁻ = ${E.length} = |H|.</p>`
      };
    });
  ['planar-euler', 'digraph-degrees'].forEach(id => { Tasks[id].zp = 2; });
})();
