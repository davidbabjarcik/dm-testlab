'use strict';

// =======================
// ZÁPOČTY Z ROKU 2021, STARŠÍ ZÁPOČET KMTI Z-01 A VZOR PRE OPAKUJÚCICH
// Načíta sa po skuska.js (používa skGenFixed, SK, úlohu fixed-q).
// =======================

REL_INF.push(
  { key: 'x+y>=1000', set: 'ℝ', def: 'x + y ≥ 1000', fn: (x, y) => x + y >= 1000,
    testDom: [...U.range(11).map(i => i - 5), ...U.range(11).map(i => 495 + i), ...U.range(11).map(i => 995 + i)], p: {
      refl: [0, 'KP: (0, 0) ∉ R, lebo 0 + 0 = 0 < 1000'],
      sym: [1, 'x + y = y + x, teda x + y ≥ 1000 ⇒ y + x ≥ 1000'],
      anti: [0, 'KP: (0, 1000) ∈ R aj (1000, 0) ∈ R, ale 0 ≠ 1000'],
      trans: [0, 'KP: (0, 1000) ∈ R, (1000, 0) ∈ R, ale (0, 0) ∉ R'] } },
  { key: '2x+y>300', set: 'ℝ', def: '2x + y > 300', fn: (x, y) => 2 * x + y > 300,
    testDom: [...U.range(11).map(i => i - 5), ...U.range(11).map(i => 145 + i), ...U.range(11).map(i => 195 + i), ...U.range(11).map(i => 295 + i)], p: {
      refl: [0, 'KP: (0, 0) ∉ R, lebo 2 · 0 + 0 = 0 ≤ 300'],
      sym: [0, 'KP: (200, 0) ∈ R (400 > 300), ale (0, 200) ∉ R (200 ≤ 300)'],
      anti: [0, 'KP: (151, 152) ∈ R (454 > 300) aj (152, 151) ∈ R (455 > 300), ale 151 ≠ 152'],
      trans: [0, 'KP: (0, 301) ∈ R, (301, 0) ∈ R (602 > 300), ale (0, 0) ∉ R'] } },
  { key: 'x|(y+3)', set: 'ℕ', def: 'x delí (y + 3)', fn: (x, y) => (y + 3) % x === 0, pos: true, p: {
      refl: [0, 'KP: (2, 2) ∉ R, lebo 2 nedelí 5 (x | x + 3 platí iba pre x ∈ {1, 3})'],
      sym: [0, 'KP: (1, 5) ∈ R (1 | 8), ale (5, 1) ∉ R (5 nedelí 4)'],
      anti: [0, 'KP: (1, 2) ∈ R (1 | 5) aj (2, 1) ∈ R (2 | 4), ale 1 ≠ 2'],
      trans: [0, 'KP: (2, 1) ∈ R (2 | 4), (1, 2) ∈ R (1 | 5), ale (2, 2) ∉ R (2 nedelí 5)'] } },
  { key: '|x-y|<=1-R', set: 'ℝ', def: '|x − y| ≤ 1', fn: (x, y) => Math.abs(x - y) <= 1, p: {
      refl: [1, '|x − x| = 0 ≤ 1'], sym: [1, '|x − y| = |y − x|'],
      anti: [0, 'KP: (0, 1) ∈ R aj (1, 0) ∈ R, ale 0 ≠ 1'],
      trans: [0, 'KP: (0, 1) ∈ R, (1, 2) ∈ R, ale (0, 2) ∉ R, lebo |0 − 2| = 2 > 1'] } },
  { key: '|x-y|<=4-A', set: 'A = {1, 5, 8, 11, 16}', setName: 'A', fin: [1, 5, 8, 11, 16], def: '|x − y| ≤ 4', fn: (x, y) => Math.abs(x - y) <= 4, p: {
      refl: [1, '|x − x| = 0 ≤ 4 pre každé x ∈ A'], sym: [1, '|x − y| = |y − x|'],
      anti: [0, 'KP: (1, 5) ∈ R aj (5, 1) ∈ R, ale 1 ≠ 5'],
      trans: [0, 'KP: (1, 5) ∈ R, (5, 8) ∈ R, ale (1, 8) ∉ R, lebo |1 − 8| = 7 > 4'] } }
);

const Z21 = (() => {
  const yn = (k, label, ans, pts) => ({ t: 'yn', k, label, ans, pts });
  const num = (k, label, ans, pts, hint) => ({ t: 'num', k, label, ans, pts, hint });
  const div = A => Poset.make(A.map(String), (i, j) => A[j] % A[i] === 0);
  const hasse = PO => Draw.hasse(PO.labels, PO.level, PO.covers);
  const lat = A => ({ po: div(A), desc: `(A, |), kde A = {${A.join(', ')}} a | je relácia deliteľnosti` });

  // ---------- zväz (D20, |) ----------
  const D20 = div([1, 2, 4, 5, 10, 20]);
  const d20compl = D20.labels.every((_, i) => D20.compl(i).length);
  // ---------- zväz (D30, |) ----------
  const D30 = div([1, 2, 3, 5, 6, 10, 15, 30]);
  // ---------- 2021-E: A = {1, 2, 3, 4, 6, 9, 12, 18, 72} ----------
  const AE = [1, 2, 3, 4, 6, 9, 12, 18, 72], PE = div(AE);
  const ME = [1, 2, 3, 6, 9, 72];
  const subOk = (PO, A, M) => {
    const bad = [];
    M.forEach(a => M.forEach(b => {
      if (a >= b) return;
      const i = A.indexOf(a), j = A.indexOf(b);
      const s = A[PO.sup(i, j)], f = A[PO.inf(i, j)];
      if (!M.includes(s)) bad.push(`${a} ∨ ${b} = ${s} ∉ M`);
      if (!M.includes(f)) bad.push(`${a} ∧ ${b} = ${f} ∉ M`);
    }));
    return bad;
  };
  const badE = subOk(PE, AE, ME), badD20 = subOk(D20, [1, 2, 4, 5, 10, 20], [1, 4, 5, 10, 20]);

  // ---------- logika ----------
  const ent = (S, a) => Logic.entails(S.map(Logic.parse), Logic.parse(a));
  const entSol = (S, a, name = 'M') => Tasks.entail.gen({ S, a, ask: ['ent'], name }).solution;
  const SA = ['x=>(y&z)', 'x<=>y'], aA = '(x|y)=>!z';
  const betaTaut = Logic.classify ? Logic.classify(Logic.parse('x=>(y&z)')) === 'taut' : false;
  const SC = ['p|q', 'q=>(r&!p)'], aC = 'q<=>r';
  const someSat = SC.some(f => Logic.satisfiable([Logic.parse(f)]));
  const fE = Logic.parse('((!x=>y)=>z)<=>(x&z)');
  const vE = Logic.varsOf([fE]), rowsE = Logic.assignments(vE), onesE = rowsE.filter(v => Logic.ev(fE, v)).length;
  const tblE = Blocks.table([...vE, Logic.str(fE)], rowsE.map(v => [...vE.map(x => +v[x]), `<b>${+Logic.ev(fE, v)}</b>`]));

  // ---------- grafy ----------
  // antiprizma: vonkajší a vnútorný 7-uholník, každý vonkajší vrchol so 2 vnútornými (prepis z 2021-D)
  const AP = (() => {
    const pos = [[335, 60], [530, 155], [578, 365], [440, 540], [220, 545], [85, 370], [135, 155],
      [285, 178], [405, 190], [472, 295], [433, 412], [315, 457], [210, 390], [196, 268]];
    const e = [];
    for (let i = 0; i < 7; i++) {
      e.push([i + 1, (i + 1) % 7 + 1]);
      e.push([i + 8, (i + 1) % 7 + 8]);
      e.push([i + 1, i + 8]);
      e.push([i + 1, (i + 1) % 7 + 8]);
    }
    return { n: 14, pos, edges: e };
  })();
  const seqD = [4, 2, 3, 5, 3, 4, 2, 3], havD = Blocks.havel(seqD);
  // K2,3: incidenčná matica (vrcholy u1, u2 | w1, w2, w3)
  const K23 = []; [0, 1].forEach(a => [2, 3, 4].forEach(b => K23.push([a, b])));
  const incK23 = U.range(5).map(i => K23.map(([a, b]) => (a === i || b === i) ? 1 : 0));
  // digraf 2021-C z matice incidencie (1 = hrana z vrchola vychádza, −1 = vchádza)
  const IC = [[-1, 0, 0, 0, 0], [1, -1, 0, 1, 0], [0, 1, 1, 0, 0], [0, 0, -1, 0, -1], [0, 0, 0, -1, 1]];
  const DC = { labels: SK.vlab(5), pos: Draw.circlePos(5, 240), directed: true,
    edges: IC[0].map((_, j) => { const from = IC.findIndex(r => r[j] === 1), to = IC.findIndex(r => r[j] === -1); return [from + 1, to + 1]; }) };


  // graf zo skupiny Z-12 (presne z vektorového PDF)
  const Z12EH = (() => {
    const pos = [[203, 428], [239, 446], [274, 446], [310, 428], [310, 393], [274, 375], [239, 375], [203, 393]];
    const E = [[1, 4], [1, 6], [1, 7], [1, 5], [1, 8], [2, 3], [2, 5], [2, 8], [2, 7], [3, 5], [3, 6], [3, 8], [4, 7], [4, 6], [5, 8], [4, 8], [6, 7]];
    const e0 = E.map(([a, b]) => [a - 1, b - 1]);
    const deg = U.range(8).map(v => e0.filter(x => x.includes(v)).length);
    const odd = U.range(8).filter(v => deg[v] % 2), ham = SK.hamiltonian(8, e0);
    const g = { labels: SK.vlab(8), pos, edges: E };
    return {
      title: 'Eulerovský a hamiltonovský graf',
      statement: 'Graf G je daný diagramom. Rozhodnite, či je graf G eulerovský a hamiltonovský. Svoje tvrdenia zdôvodnite.' + SK.draw(g),
      fields: [yn('e', 'Je G eulerovský?', !odd.length, 2), yn('h', 'Je G hamiltonovský?', !!ham, 2)],
      solution: `<p>Stupne: ${deg.map((d, i) => `v${i + 1}: ${d}`).join(', ')}.</p><ul>` +
        `<li>${odd.length ? `Vrcholy ${odd.map(v => 'v' + (v + 1)).join(', ')} majú nepárny stupeň, G <b>nie je eulerovský</b> (má však otvorený eulerovský ťah, ak sú nepárne práve dva).` : 'Všetky stupne sú párne a G je súvislý, je <b>eulerovský</b>.'}</li>` +
        `<li>${ham ? `G <b>je hamiltonovský</b>: ${[...ham, ham[0]].map(v => 'v' + (v + 1)).join(' – ')}.` : 'G <b>nie je hamiltonovský</b>.'}</li></ul>` + SK.draw(g, { hl: new Set(ham ? ham.map((v, i) => E.findIndex(([a, b]) => (a - 1 === v && b - 1 === ham[(i + 1) % 8]) || (b - 1 === v && a - 1 === ham[(i + 1) % 8]))) : []) })
    };
  })();
  const fig = 'Obrázok grafu je na fotke príliš malý alebo rozmazaný, aby sa dal presne prepísať, preto túto úlohu aplikácia nehodnotí.';

  return [
    // ================= ZÁPOČET 1 =================
    {
      code: '2021-A', zp: 1, date: 'jeseň 2021', time: 45, tasks: [
        { id: 'relation-inf', pts: 4, opt: { key: 'x+y>=1000' } },
        { id: 'fixed-q', pts: 5, opt: {
          title: 'Zväz (D₂₀, |)', statement: 'Zistite, či zväz (D₂₀, |) je komplementárny a boolovský. Overte, či (M, |) je jeho podzväzom, ak M = {1, 4, 5, 10, 20}.',
          fields: [yn('k', 'Je komplementárny?', d20compl, 2), yn('b', 'Je boolovský?', false, 1), yn('p', 'Je (M, |) podzväz?', !badD20.length, 2)],
          solution: `<p>D₂₀ = {1, 2, 4, 5, 10, 20}, priesek = nsd, spojenie = nsn.</p>${hasse(D20)}${Blocks.compl(D20)}` +
            `<ul><li>Prvky 2 a 10 nemajú komplement (napr. pre 2 by muselo byť nsd(2, x) = 1 a nsn(2, x) = 20, teda x nepárny deliteľ 20 – x ∈ {1, 5}, ale nsn(2, 5) = 10). Zväz <b>${d20compl ? 'je' : 'nie je'} komplementárny</b>, preto <b>nie je boolovský</b> (má aj 6 prvkov, nie 2ⁿ; 20 = 2² · 5 nie je bezštvorcové).</li>` +
            `<li>M nie je uzavretá na operácie zväzu: ${badD20.slice(0, 2).join(', ')}. (M, |) <b>${badD20.length ? 'nie je' : 'je'} podzväz</b>.</li></ul>`
        } },
        { id: 'boolean4', pts: 6, opt: { vars: ['x', 'y', 'z'], ones: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [1, 1, 1]], ask: [['ndt', 1], ['nkt', 1], ['mdt', 2], ['mkt', 2]],
          text: 'Napíšte úplný normálny disjunktívny a konjunktívny tvar a minimálny disjunktívny a konjunktívny tvar boolovskej funkcie, ktorá nadobúda hodnotu 1 iba v bodoch definičného oboru (0, 0, 1), (0, 1, 1), (0, 1, 0), (1, 1, 1).' } }
      ]
    },
    {
      code: '2021-C', zp: 1, date: '25. 10. 2021', time: 45, tasks: [
        { id: 'relation-inf', pts: 4, opt: { key: 'x|(y+3)' } },
        { id: 'fixed-q', pts: 5, opt: {
          title: 'Zväz (D₃₀, |)', statement: 'Zistite, či zväz (D₃₀, |) je komplementárny, distributívny a boolovský. Napíšte, čomu sa rovná sup{2, 3, 5}.',
          fields: [yn('k', 'Je komplementárny?', D30.labels.every((_, i) => D30.compl(i).length), 1), yn('d', 'Je distributívny?', D30.distributive, 1),
            yn('b', 'Je boolovský?', true, 1), num('s', 'sup{2, 3, 5} =', 30, 2)],
          solution: `<p>D₃₀ = {1, 2, 3, 5, 6, 10, 15, 30}; 30 = 2 · 3 · 5 je súčin rôznych prvočísel.</p>${hasse(D30)}${Blocks.compl(D30)}` +
            '<ul><li>Komplement k x je 30 / x (nsd = 1, nsn = 30) – každý prvok ho má, zväz <b>je komplementárny</b>.</li>' +
            '<li>Zväz deliteľov (Dₙ, |) je vždy <b>distributívny</b> (nsd a nsn sa správajú ako min a max exponentov).</li>' +
            '<li>Distributívny + komplementárny ⇒ <b>boolovský</b> (je izomorfný s (P({2, 3, 5}), ⊆), 8 = 2³ prvkov).</li>' +
            '<li>sup{2, 3, 5} = nsn(2, 3, 5) = <b>30</b>.</li></ul>'
        } },
        { id: 'boolean4', pts: 6, opt: { vars: ['x', 'y', 'z'], ones: [[0, 1, 1], [0, 1, 0], [1, 0, 0], [1, 1, 0]], ask: [['ndt', 1], ['nkt', 1], ['mdt', 2], ['mkt', 2]],
          text: 'Napíšte úplný normálny disjunktívny a konjunktívny tvar a minimálny disjunktívny a konjunktívny tvar boolovskej funkcie, ktorá nadobúda hodnotu 1 iba v bodoch definičného oboru (0, 1, 1), (0, 1, 0), (1, 0, 0), (1, 1, 0).' } }
      ]
    },
    {
      code: '2021-E', zp: 1, date: 'jeseň 2021', time: 45, tasks: [
        { id: 'relation-inf', pts: 4, opt: { key: '2x+y>300' } },
        { id: 'lattice', pts: 5, opt: lat(AE),
          text: `Zistite, či zväz (A, |) je boolovský a nájdite komplementy ku všetkým prvkom zväzu, ak A = {${AE.join(', ')}}. Zistite, či zväz (M, |) je jeho podzväzom, ak M = {${ME.join(', ')}}. <i>V aplikácii: Hasseho diagram, zväz, komplementy; boolovskosť a podzväz sú v riešení.</i>`,
          extra: `<p><b>Boolovský?</b> Nie – má 9 prvkov (nie 2ⁿ) a niektoré prvky nemajú komplement (pozri tabuľku nižšie).</p>` +
            `<p><b>Podzväz?</b> ${badE.length ? `Nie: ${badE.slice(0, 2).join(', ')}.` : 'Áno.'} (V A je napr. sup{2, 9} = 18, lebo nsn 18 patrí do A.)</p>` },
        { id: 'boolean4', pts: 6, opt: { vars: ['x', 'y', 'z'], ones: [[0, 0, 1], [0, 1, 1], [1, 1, 1], [1, 1, 0]], ask: [['ndt', 1], ['nkt', 1], ['mdt', 2], ['mkt', 2]],
          text: 'Napíšte úplný normálny disjunktívny a konjunktívny tvar a minimálny disjunktívny a konjunktívny tvar boolovskej funkcie, ktorá nadobúda hodnotu 1 iba v bodoch definičného oboru (0, 0, 1), (0, 1, 1), (1, 1, 1), (1, 1, 0).' } }
      ]
    },
    {
      code: 'KMTI-Z01', label: 'Starší zápočet 1 – skupina Z-01 (KMTI)', zp: 1, date: 'rok neuvedený', time: 40, tasks: [
        { id: 'relation-inf', pts: 4, opt: { key: '|x-y|<=1-R' },
          text: 'Zistite, či relácia R je na množine ℝ reflexívna, symetrická, antisymetrická a tranzitívna. Je táto relácia čiastočným usporiadaním množiny ℝ? xRy ⇔ |x − y| ≤ 1.' },
        { id: 'lattice', pts: 5, opt: lat([1, 2, 4, 7, 8, 56]),
          text: 'Nakreslite Hasseho diagram čiastočne usporiadanej množiny (A, |). Je to zväz? Ak áno, je komplementárny, distributívny a boolovský? A = {1, 2, 4, 7, 8, 56}. <i>Posledné číslo je na fotke prepísané rukou, čítame ho ako 56.</i>' },
        { id: 'boolean4', pts: 6, opt: { vars: ['x', 'y', 'z', 't'], ones: [[1, 0, 1, 0], [0, 0, 1, 1], [0, 0, 0, 1], [1, 1, 0, 1], [0, 0, 0, 0], [1, 0, 0, 1]], ask: [['mkt', 6]],
          text: 'Nájdite minimálny konjunktívny tvar boolovskej funkcie f(x, y, z, t), ktorá má úplný normálny disjunktívny tvar (x ∧ ¬y ∧ z ∧ ¬t) ∨ (¬x ∧ ¬y ∧ z ∧ t) ∨ (¬x ∧ ¬y ∧ ¬z ∧ t) ∨ (x ∧ y ∧ ¬z ∧ t) ∨ (¬x ∧ ¬y ∧ ¬z ∧ ¬t) ∨ (x ∧ ¬y ∧ ¬z ∧ t). <i>Prepísané z rozmazanej fotky.</i>' } }
      ]
    },
    {
      code: 'opak', label: 'Vzorová písomka pre opakujúcich (KMTI)', zp: 1, date: 'zverejnené v novembri 2023', time: 60, tasks: [
        { id: 'relation-inf', pts: 4, opt: { key: '|x-y|<=4-A' },
          text: 'Je daná množina A = {1, 5, 8, 11, 16}. Zistite, ktoré z vlastností reflexívnosť, symetrickosť, antisymetrickosť, tranzitívnosť platia v binárnej relácii R = {(x, y) ∈ A × A; |x − y| ≤ 4}. Ku každej vlastnosti je potrebné napísať jej definíciu, rozhodnúť, či platí, a svoje tvrdenie odôvodniť.' },
        { id: 'supinf', pts: 5, opt: { A: [2, 4, 6, 10, 12, 30, 60], q: [['inf', [2, 10]], ['sup', [2, 10]], ['inf', [4, 10]], ['sup', [4, 10]], ['inf', [12, 30]], ['sup', [12, 30]]] },
          text: 'Nech A = {2, 4, 6, 10, 12, 30, 60}. a) Znázornite Hasseho diagram (A, |). b) Určte prieseky a spojenia 2 ∧ 10, 2 ∨ 10, 4 ∧ 10, 4 ∨ 10, 12 ∧ 30, 12 ∨ 30. c) Ku každému prvku nájdite všetky komplementy, ak existujú, a rozhodnite, či je (A, |) komplementárny zväz. <i>V aplikácii: inf = priesek, sup = spojenie; komplementy sú v riešení.</i>',
          extra: (() => { const PO = div([2, 4, 6, 10, 12, 30, 60]); const c = PO.labels.every((_, i) => PO.compl(i).length);
            return `<p><b>c) Komplementy</b> (najmenší prvok 2, najväčší 60):</p>${Blocks.compl(PO)}<p>(A, |) <b>${c ? 'je' : 'nie je'} komplementárny zväz</b>.</p>`; })() },
        { id: 'entail', pts: 5, opt: { S: ['(x=>y)|z', 'x<=>!z', '(x&y)=>z', '!y&z'], a: '(x|y)=>z', ask: ['ent'],
          text: 'Rozhodnite, či formula α vyplýva zo systému formúl M, ak M = {(x ⇒ y) ∨ z, x ⇔ ¬z, (x ∧ y) ⇒ z, ¬y ∧ z}, α: (x ∨ y) ⇒ z.' } },
        { id: 'boolean-min', pts: 5, opt: { mask: 156, ndt: '(x∧¬y∧¬z)∨(¬x∧y∧z)∨(x∧y∧z)∨(¬x∧y∧¬z)' } }
      ]
    },
    // ================= ONLINE ZÁPOČTY (z PDF zadaní) =================
    {
      code: 'Z-28', label: 'Online zápočet – skupina Z-28', zp: 2, date: 'online, pravdepodobne 2020 – 2021', time: 35, tasks: [
        { id: 'floyd', pts: 5, opt: { g: { labels: SK.vlab(5), directed: true, pos: [[115, 315], [320, 0], [540, 315], [540, 100], [115, 100]],
          edges: [[5, 2, 4], [2, 4, 5], [4, 5, 1], [1, 4, 3], [4, 3, 2], [3, 1, 3], [5, 1, 3, 40], [1, 5, 4, 40]] },
          text: 'Pomocou Floydovho algoritmu nájdite vzdialenosti medzi všetkými dvojicami vrcholov grafu G, ktorý je daný diagramom so znázornenými váhami hrán.' } },
        { id: 'acyclic', pts: 5, opt: { g: { labels: SK.vlab(10), directed: true,
          pos: [[40, 550], [405, 550], [760, 550], [1115, 550], [1115, 20], [760, 20], [405, 20], [40, 20], [228, 285], [935, 285]],
          edges: [[1, 8], [1, 9], [1, 2], [2, 9], [2, 7], [2, 6], [2, 3], [9, 8], [8, 3], [7, 8], [6, 7], [5, 6], [10, 7], [4, 7], [6, 9], [6, 3], [10, 5], [4, 5], [3, 10], [4, 3]] },
          text: 'Rozhodnite, či graf G daný diagramom je acyklický. Svoje tvrdenie zdôvodnite, v prípade, že je acyklický, nájdite nejaké jeho topologické očíslovanie vrcholov.' } },
        { id: 'relation-inf', pts: 4, opt: { key: 'x+y-even' },
          text: 'Rozhodnite, či binárna relácia R = {(x, y) ∈ ℤ × ℤ : x + y je párne} je symetrická a antisymetrická. Svoje tvrdenie zdôvodnite. <i>V aplikácii sa pýtame aj na ostatné vlastnosti.</i>' }
      ]
    },
    {
      code: 'Z-12', label: 'Online zápočet – skupina Z-12', zp: 2, date: 'online, pravdepodobne 2020 – 2021', time: 20, tasks: [
        { id: 'havel', pts: 4, opt: { seq: [4, 0, 3, 1, null, 3, 5, 6] },
          text: 'Rozhodnite, pre aké hodnoty parametra z je postupnosť 4; 0; 3; 1; z; 3; 5; 6 grafová. V oboch prípadoch (áno aj nie) svoje tvrdenie zdôvodnite. Ak postupnosť je grafová, znázornite diagram grafu. <i>V aplikácii je parameter označený k.</i>' },
        { id: 'fixed-q', pts: 4, opt: Z12EH }
      ]
    },
    // ================= ZÁPOČET 2 =================
    {
      code: '2021-A', zp: 2, date: 'jeseň 2021', time: 50, tasks: [
        { id: 'fixed-q', pts: 5, opt: {
          title: 'Vyplývanie a tautológia', statement: 'Rozhodnite, či formula α vyplýva zo systému formúl M, ak M = {β: x ⇒ (y ∧ z), γ: x ⇔ y} a α: (x ∨ y) ⇒ ¬z. Je formula β tautológia? Svoje odpovede zdôvodnite.',
          fields: [yn('e', 'Platí M ⊨ α?', ent(SA, aA), 3), yn('t', 'Je β tautológia?', betaTaut, 2)],
          solution: entSol(SA, aA) + `<p><b>β: x ⇒ (y ∧ z)</b> nie je tautológia: pre x = 1, y = 0 je β = 1 ⇒ 0 = 0.</p>`
        } },
        { id: null, pts: 5, statement: 'Nájdite stred a vypočítajte priemer a polomer grafu na obrázku.', note: fig + ' Postup: pre každý vrchol nájdi excentricitu e(v) (najväčšia vzdialenosť), priemer = max e(v), polomer = min e(v), stred = vrcholy s e(v) = polomer. Precvič v úlohách „Stred, polomer a priemer stromu“ a „Vzdialenosti z matice“.', practice: 'tree-center' },
        { id: null, pts: 5, statement: 'Určte chromatické číslo a chromatický index grafu na obrázku.', note: fig + ' Postup je rovnaký ako v skupine 2021-D (precvič v úlohe „Chromatické číslo a index“).', practice: 'chromatic' }
      ]
    },
    {
      code: '2021-B', zp: 2, date: 'jeseň 2021', time: 50, tasks: [
        { id: 'fixed-q', pts: 5, opt: {
          title: 'Vyplývanie a tautológia', statement: 'Rozhodnite, či formula α vyplýva zo systému formúl M, ak M = {β: x ⇒ (y ∧ z), γ: x ⇔ y} a α: (x ∨ y) ⇒ ¬z. Je formula β tautológia? Svoje odpovede zdôvodnite.',
          fields: [yn('e', 'Platí M ⊨ α?', ent(SA, aA), 3), yn('t', 'Je β tautológia?', betaTaut, 2)],
          solution: entSol(SA, aA) + `<p><b>β: x ⇒ (y ∧ z)</b> nie je tautológia: pre x = 1, y = 0 je β = 1 ⇒ 0 = 0.</p>`
        } },
        { id: 'havel', pts: 5, opt: { seq: [3, 4, 2, null, 3, 4, 2, 5] },
          text: 'Zistite, či postupnosť (3, 4, 2, k, 3, 4, 2, 5) je grafová. Nakreslite diagram grafu prislúchajúcemu takejto postupnosti pre aspoň jedno k, ak je to možné.' },
        { id: null, pts: 5, statement: 'Zistite, či je graf na obrázku eulerovský, hamiltonovský a planárny.', note: fig + ' Postup: eulerovský ⇔ súvislý a všetky stupne párne; hamiltonovský – nájdi kružnicu cez všetky vrcholy; planárny – over m ≤ 3n − 6 alebo nájdi podgraf K₅ / K₃,₃.', practice: 'chromatic' }
      ]
    },
    {
      code: '2021-C', zp: 2, date: 'jeseň 2021', time: 50, tasks: [
        { id: 'fixed-q', pts: 5, opt: {
          title: 'Vyplývanie a splniteľnosť', statement: 'Rozhodnite, či formula α vyplýva zo systému formúl M, ak M = {p ∨ q, q ⇒ (r ∧ ¬p)} a α: q ⇔ r. Je niektorá formula zo systému M splniteľná?',
          fields: [yn('e', 'Platí M ⊨ α?', ent(SC, aC), 3), yn('s', 'Je niektorá formula z M splniteľná?', someSat, 2)],
          solution: entSol(SC, aC) + '<p>Každá z formúl p ∨ q a q ⇒ (r ∧ ¬p) je splniteľná (napr. p = 1, resp. q = 0), takže <b>áno</b>.</p>'
        } },
        { id: null, pts: 5, statement: 'Zistite, či je graf na obrázku eulerovský, hamiltonovský a planárny.', note: fig + ' Na fotke je 9 vrcholov na kružnici a veľa krížiacich sa hrán. Postup: spočítaj stupne (eulerovský ⇔ všetky párne), hľadaj hamiltonovskú kružnicu, pri planárnosti over m ≤ 3n − 6 = 21.', practice: 'chromatic' },
        { id: 'rooted-trees', pts: 5, opt: { g: DC, root: 2 },
          text: `Digraf je zadaný maticou incidencie A. Bez kreslenia diagramu určte počet koreňových kostier s koreňom vo vrchole v₃.<div class="center">A = ${U.matrix(IC.map(r => r.map(x => String(x).replace('-', '−'))), SK.vlab(5), U.range(5).map(j => 'h' + (j + 1)))}</div><i>Berieme 1 = hrana z vrchola vychádza, −1 = vchádza (inak by z v₃ nevychádzala žiadna hrana). Digraf je nakreslený nižšie.</i>` }
      ]
    },
    {
      code: '2021-D', zp: 2, date: 'jeseň 2021', time: 50, tasks: [
        { id: 'fixed-q', pts: 5, opt: {
          title: 'Sémantický dôsledok a splniteľnosť', statement: 'Rozhodnite, či formula α je sémantickým dôsledkom systému formúl M, ak M = {p ∨ q, q ⇒ (r ∧ ¬p)} a α: q ⇔ r. Je niektorá formula zo systému M splniteľná?',
          fields: [yn('e', 'Platí M ⊨ α?', ent(SC, aC), 3), yn('s', 'Je niektorá formula z M splniteľná?', someSat, 2)],
          solution: entSol(SC, aC) + '<p>Každá z formúl p ∨ q a q ⇒ (r ∧ ¬p) je splniteľná (napr. p = 1, resp. q = 0), takže <b>áno</b>.</p>'
        } },
        { id: 'chromatic', pts: 5, opt: { n: AP.n, pos: AP.pos, edges: AP.edges, text: 'Vypočítajte chromatický index a chromatické číslo grafu na obrázku.' } },
        { id: 'fixed-q', pts: 5, opt: {
          title: 'Grafová postupnosť', statement: 'Zistite, či postupnosť (4, 2, 3, 5, 3, 4, 2, 3) je grafová. Ak áno, nakreslite aspoň 2 neizomorfné grafy prislúchajúce tejto postupnosti.',
          fields: [yn('g', 'Je postupnosť grafová?', havD.ok, 5)],
          solution: `<p>Súčet stupňov 26 je párny (13 hrán), najväčší stupeň 5 ≤ 7. Havlova veta:</p>${havD.html}` +
            (havD.ok ? '<p>Postupnosť <b>je grafová</b>. Jeden graf dostaneš z Havlovej vety (spätne). Druhý, neizomorfný, napr. výmenou dvoch hrán {a, b}, {c, d} za {a, c}, {b, d} (stupne sa nezmenia) tak, aby sa zmenil napr. počet trojuholníkov alebo susednosť vrcholov stupňa 2.</p>'
              : '<p>Postupnosť <b>nie je grafová</b>.</p>')
        } }
      ]
    },
    {
      code: '2021-E', zp: 2, date: 'jeseň 2021', time: 50, tasks: [
        { id: 'fixed-q', pts: 5, opt: {
          title: 'Typ formuly', statement: 'Zistite, či je formula ((¬x ⇒ y) ⇒ z) ⇔ (x ∧ z) splniteľná, tautológia a kontradikcia.',
          fields: [yn('s', 'Je splniteľná?', onesE > 0, 2), yn('t', 'Je tautológia?', onesE === rowsE.length, 2), yn('k', 'Je kontradikcia?', onesE === 0, 1)],
          solution: `<p>Pravdivostná tabuľka:</p>${tblE}<p>Formula je pravdivá v ${onesE} z ${rowsE.length} riadkov: je <b>${onesE ? 'splniteľná' : 'nesplniteľná'}</b>, ${onesE === rowsE.length ? '<b>je</b>' : '<b>nie je</b>'} tautológia a ${onesE === 0 ? '<b>je</b>' : '<b>nie je</b>'} kontradikcia.</p>`
        } },
        { id: 'spanning', pts: 5, opt: { A: incK23 },
          text: 'Určte počet kostier grafu K₂,₃. Nakreslite aspoň jednu kostru. <i>V aplikácii je K₂,₃ zadaný maticou incidencie (v1, v2 sú jedna partícia, v3, v4, v5 druhá). Vzorec: τ(K_{m,n}) = m^{n−1} · n^{m−1} = 2² · 3¹ = 12.</i>' },
        { id: null, pts: 5, statement: 'Zistite, či grafy G₁, G₂, G₃ na obrázku sú izomorfné.', note: fig + ' Postup: porovnaj počty vrcholov a hrán, postupnosti stupňov, počty trojuholníkov a kratších kružníc; ak sa invarianty zhodujú, hľadaj bijekciu, ktorá zachová susednosť.' }
      ]
    }
  ];
})();

(() => {
  Z21.forEach(s => {
    const name = s.label || `Zápočet ${s.zp} – skupina ${s.code}`;
    const key = 'z21-' + s.zp + '-' + s.code.toLowerCase();
    const real = s.tasks.filter(t => t.id);
    const total = s.tasks.reduce((a, t) => a + t.pts, 0);
    EXAMS[key] = {
      zp: s.zp, real: true, old: true, name, time: s.time, fixed: real.map(t => ({ ...t, _sk: true })),
      desc: s.date + ' · ' + real.map(t => t.id === 'fixed-q' ? t.opt.title : Tasks[t.id].title).join(' · ')
    };
    const parts = s.tasks.map((t, i) => {
      if (!t.id) return `<h3>Úloha ${i + 1} (${t.pts} b)</h3><div class="statement">${t.statement}</div><p class="muted">${t.note}</p>`;
      const g = skGenFixed(t);
      return `<h3>Úloha ${i + 1} (${t.pts} b)</h3><div class="statement">${g.statement}</div>${Blocks.sol(g.solution)}`;
    }).join('');
    THEORY.push({
      id: key, zp: s.zp, topic: 'vzor', title: `${name} (${s.date})`,
      practice: [...new Set(s.tasks.map(t => t.id || t.practice).filter(x => x && x !== 'fixed-q'))],
      html: `<p><b>${name}</b>, ${s.date}. Spolu ${total} bodov${s.time ? `, ${s.code === 'KMTI-Z01' ? 'čas 40 minút' : s.code === 'opak' ? 'čas nie je uvedený' : 'čas na písomke neuvedený, v teste ' + s.time + ' min'}` : ''}. ` +
        'Ako test s hodnotením ho spustíš na úvodnej obrazovke v časti „Zápočty z minulých rokov“.</p>' + parts
    });
  });
  // vzorové písomky znova zoradené podľa názvu
  const idx = THEORY.map((t, i) => t.topic === 'vzor' ? i : -1).filter(i => i >= 0);
  const sorted = idx.map(i => THEORY[i]).sort((a, b) => a.title.localeCompare(b.title, 'sk'));
  idx.forEach((i, k) => { THEORY[i] = sorted[k]; });
})();
