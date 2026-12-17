'use strict';

// Zápočet 2 zo 4. 12. 2026: skupiny Z-21 a Z-20. Výsledky sa počítajú z dát.
(() => {
  const { div, fam, table, row, sol, mx, graph, havel, dist, lap, incidence, bounds, pairs, compl } = Blocks;
  const set = a => a.length ? '{' + a.join(', ') + '}' : '∅';
  const hasseOf = P => Draw.hasse(P.labels, P.level, P.covers);
  const note = '<p>Zápočtová písomka zo 4. 12. 2026, čas 50 minút, 3 × 5 bodov. Najprv ju rieš na papieri, potom si otvor riešenia.</p>';

  // ---------- Z-21 ----------
  const P1 = div([1, 2, 4, 5, 20, 25, 50, 100]), L1 = P1.labels;
  const q1 = [['sup', [2, 25, 50]], ['sup', [2, 4, 20]], ['sup', [2, 5]], ['inf', [4, 20, 50]], ['inf', [5, 25, 50]], ['inf', [20, 50]]];
  const t1 = table(['', 'ohraničenia v A', 'výsledok'], q1.map(([k, M]) => {
    const r = bounds(P1, M.map(x => L1.indexOf(String(x)))), v = k === 'sup' ? r.sup : r.inf;
    return [`${k}{${M.join(', ')}}`, `${k === 'sup' ? 'h' : 'd'}(M) = ${set((k === 'sup' ? r.h : r.d).map(i => L1[i]))}`, v < 0 ? '<b class="badtxt">neexistuje</b>' : `<b>${L1[v]}</b>`];
  }));
  const seq2 = [null, 6, 4, 3, 2, 1, 1];
  const withK = k => havel(seq2.map(x => x ?? k));
  const valid2 = [1, 3, 5].filter(k => withK(k).ok);
  const A3 = [[1, 0, 0, 1, 0, 0], [1, 0, 1, 0, 1, 0], [0, 0, 0, 0, 1, 1], [0, 1, 1, 0, 0, 1], [0, 1, 0, 1, 0, 0]];
  const E3 = U.range(6).map(j => U.range(5).filter(i => A3[i][j]));
  const lab5 = U.range(5).map(i => `v${i + 1}`);
  const pos3 = [[30, 30], [150, 30], [250, 110], [150, 190], [30, 190]];
  const K3 = lap(5, E3), M3 = K3.del(0);
  const M43 = [M3[0], M3[1], M3[2]].map(r => [r[0], r[1], r[3]]), M44 = [M3[0], M3[1], M3[2]].map(r => r.slice(0, 3));
  const trees3 = [[[0, 1], [1, 2], [1, 3], [3, 4]], [[0, 1], [0, 4], [3, 4], [2, 3]], [[0, 4], [3, 4], [1, 3], [1, 2]]];

  THEORY.push({
    id: 'z21', zp: 2, topic: 'vzor', title: 'Zápočet 2: skupina Z-21 (4. 12.)',
    practice: ['bounds', 'havel', 'spanning'],
    html: note + `
<h3>Úloha 1 (5 b)</h3>
<p>Nech A = {1, 2, 4, 5, 20, 25, 50, 100} je ČUM. (a) Znázornite Hasseho diagram čiastočne usporiadanej množiny (A, |). (b) Určte ${q1.map(([k, M]) => `${k}{${M.join(', ')}}`).join(', ')}. (c) Rozhodnite, či (A, |) je zväz.</p>
${sol(`<p><b>(a)</b></p>${hasseOf(P1)}<p><b>(b)</b> Ohraničenia hľadáme v celej A (pri | sú to spoločné násobky alebo delitele, ktoré ležia v A):</p>${t1}` +
  `<p>sup{2, 5} neexistuje, lebo najmenšie spoločné násobky v A sú 20 a 50 a tie sú neporovnateľné. Číslo 10 v A nie je. Podobne inf{20, 50} neexistuje kvôli 2 a 5.</p>` +
  `<p><b>(c)</b> Dvojica 2, 5 nemá spojenie (a 20, 50 nemá priesek), preto (A, |) <b>nie je zväz</b>.</p>`)}

<h3>Úloha 2 (5 b)</h3>
<p>Určte, pre aké hodnoty k je postupnosť k, 6, 4, 3, 2, 1, 1 grafová. V oboch prípadoch (áno aj nie) svoje tvrdenie zdôvodnite. Ak je postupnosť grafová, znázornite diagram grafu, ktorého vrcholy majú príslušné stupne.</p>
${sol(`<ul><li>7 vrcholov, preto 0 ≤ k ≤ 6.</li><li>Súčet 17 + k musí byť párny, preto k ∈ {1, 3, 5}.</li></ul>` +
  `<div class="havel-grid">${[1, 3, 5].map(k => `<div class="card-mini"><b>k = ${k}</b>${withK(k).html}</div>`).join('')}</div>` +
  `<p><b>Postupnosť je grafová iba pre k = ${valid2.join(', ')}.</b> Graf po krokoch (nové hrany sú červené):</p>` + row(...withK(3).steps) +
  row(withK(3).final(`Hotový graf: ${withK(3).E.length} hrán, pri písmene je stupeň.`)))}

<h3>Úloha 3 (5 b)</h3>
<p>Graf G je zadaný maticou incidencie A. (a) Znázornite graf G. (b) Vypočítajte počet kostier grafu G. (c) Načrtnite tri kostry grafu G.</p>
${row('<figure class="bl-mxf"><figcaption>A</figcaption>' + U.matrix(A3, lab5, U.range(6).map(i => `h${i + 1}`)) + '</figure>')}
${sol(`<p><b>(a)</b> Každý stĺpec je hrana: ${E3.map((e, i) => `h${i + 1} = v${e[0] + 1}v${e[1] + 1}`).join(', ')}.</p>` +
  row(graph(5, E3, lab5, { w: 280, h: 220, pos: pos3 })) +
  `<p>Je to štvoruholník v1 v2 v4 v5 a trojuholník v2 v3 v4 so spoločnou hranou v2v4.</p>` +
  `<p><b>(b)</b></p>` + row(mx(K3.Q, 'D − B', lab5), mx(M3, 'bez v1', lab5.slice(1))) +
  `<p>Rozvoj podľa posledného riadka (0, 0, −1, 2):</p><p class="bl-m">det = (−1) · (−1)<sup>4+3</sup> · M₄₃ + 2 · (−1)<sup>4+4</sup> · M₄₄ = M₄₃ + 2 · M₄₄</p>` +
  row(mx(M43, 'M₄₃'), mx(M44, 'M₄₄')) +
  `<p class="bl-m">M₄₃ = ${Graph.det(M43)}, M₄₄ = ${Graph.det(M44)}<br>det = ${Graph.det(M43)} + 2 · ${Graph.det(M44)} = <b>${K3.count}</b></p>` +
  `<p>Graf má <b>${K3.count} kostier</b>. Kontrola: dve kružnice dĺžky 4 a 3 so spoločnou hranou majú 4 · 3 − 1 = 11 kostier.</p>` +
  `<p><b>(c)</b> Z každej kružnice vynecháme jednu hranu tak, aby ostal strom so 4 hranami:</p>` +
  row(...trees3.map((T, i) => graph(5, T, lab5, { w: 190, h: 150, pos: pos3.map(([x, y]) => [x * 0.66 + 5, y * 0.66 + 5]), cap: `${i + 1}. kostra` }))))}`
  });

  // ---------- Z-20 ----------
  const Pz = fam(['', 'a', 'c', 'bd', 'ac', 'abd', 'abcd']);
  const seq5 = [2, 6, 6, 5, null, 3, 3];
  const with5 = k => havel(seq5.map(x => x ?? k));
  const dz = dist(6, [[0, 1], [1, 2], [1, 4], [2, 3], [3, 4], [3, 5]]);

  THEORY.push({
    id: 'z20', zp: 2, topic: 'vzor', title: 'Zápočet 2: skupina Z-20 (4. 12.)',
    practice: ['lattice', 'havel', 'matrix-dist'],
    html: note + `
<h3>Úloha 1 (5 b)</h3>
<p>Daná je čiastočne usporiadaná množina (A, ⊆), kde A = {∅, {a}, {c}, {b,d}, {a,c}, {a,b,d}, {a,b,c,d}}. (a) Znázornite Hasseho diagram. (b) Dokážte, že (A, ⊆) je zväz. (c) Určte všetky komplementy ku každému prvku, ak existujú, a rozhodnite, či (A, ⊆) je komplementárny zväz.</p>
${sol(`<p><b>(a)</b></p>${hasseOf(Pz)}<p><b>(b)</b> Ak x ⊆ y, potom x ∨ y = y a x ∧ y = x. Neporovnateľné dvojice:</p>${pairs(Pz)}` +
  `<p>Každá dvojica má spojenie aj priesek, preto <b>je to zväz</b>. Pozor: {c} ∨ {b,d} = {a,b,c,d}, lebo {b,c,d} v A nie je.</p>` +
  `<p><b>(c)</b> Komplementy (0 = ∅, I = {a,b,c,d}):</p>${compl(Pz)}<p>Prvok {a} nemá komplement, preto zväz <b>nie je komplementárny</b>.</p>`)}

<h3>Úloha 2 (5 b)</h3>
<p>Určte, pre aké hodnoty k je postupnosť 2, 6, 6, 5, k, 3, 3 grafová. V oboch prípadoch (áno aj nie) svoje tvrdenie zdôvodnite. Ak je postupnosť grafová, znázornite diagram grafu.</p>
${sol(`<ul><li>7 vrcholov, preto 0 ≤ k ≤ 6. Súčet 25 + k je párny, preto k ∈ {1, 3, 5}.</li><li>Dva vrcholy stupňa 6 sú spojené so všetkými, preto má každý ďalší vrchol stupeň aspoň 2 a <b>k = 1 nevyhovuje</b>.</li></ul>` +
  `<div class="havel-grid">${[5, 3].map(k => `<div class="card-mini"><b>k = ${k}</b>${with5(k).html}</div>`).join('')}</div>` +
  `<p><b>Vyhovuje iba k = 3.</b></p>` + row(...with5(3).steps))}

<h3>Úloha 3 (5 b)</h3>
<p>Graf G je zadaný maticou susednosti B. Bez kreslenia grafu určte: (a) dvojice vrcholov, ktoré majú vzdialenosť rovnú 3; (b) dvojice vrcholov, ktoré majú vzdialenosť väčšiu ako 3; (c) polomer a stred grafu G.</p>
${row(mx(dz.B, 'B', dz.lab))}
${sol(dz.mats + dz.res)}`
  });
})();

// =======================
// Štyri varianty zápočtu 2 (4. 12. 2026): ako test s hodnotením aj ako kapitoly
// =======================
const ZP2_REAL = (() => {
  const setLabels = a => a.map(s => s ? '{' + [...s].join(',') + '}' : '∅');
  const lattice = list => {
    const po = Blocks.fam(list);
    return { po, desc: `(A, ⊆), kde A = {${setLabels(list).join(', ')}}` };
  };
  const supinfQ = (sups, infs) => [...sups.map(M => ['sup', M]), ...infs.map(M => ['inf', M])];
  return {
    'Z-20': {
      tasks: [
        { id: 'lattice', opt: lattice(['', 'a', 'c', 'bd', 'ac', 'abd', 'abcd']) },
        { id: 'havel', opt: { seq: [2, 6, 6, 5, null, 3, 3] } },
        { id: 'matrix-dist', opt: { B: [[0, 1, 0, 0, 0, 0], [1, 0, 1, 0, 1, 0], [0, 1, 0, 1, 0, 0], [0, 0, 1, 0, 1, 1], [0, 1, 0, 1, 0, 0], [0, 0, 0, 1, 0, 0]], k: 3 } }
      ]
    },
    'Z-21': {
      tasks: [
        { id: 'supinf', opt: { A: [1, 2, 4, 5, 20, 25, 50, 100], q: supinfQ([[2, 25, 50], [2, 4, 20], [2, 5]], [[4, 20, 50], [5, 25, 50], [20, 50]]) } },
        { id: 'havel', opt: { seq: [null, 6, 4, 3, 2, 1, 1] } },
        { id: 'spanning', opt: { A: [[1, 0, 0, 1, 0, 0], [1, 0, 1, 0, 1, 0], [0, 0, 0, 0, 1, 1], [0, 1, 1, 0, 0, 1], [0, 1, 0, 1, 0, 0]] } }
      ]
    },
    'Z-22': {
      tasks: [
        { id: 'supinf', opt: { A: [1, 3, 5, 9, 25, 45, 75, 225], q: supinfQ([[3, 25, 75], [3, 9, 45], [3, 5]], [[9, 45, 75], [5, 25, 75], [45, 75]]) } },
        { id: 'havel', opt: { seq: [null, 5, 6, 3, 2, 2, 1] } },
        { id: 'spanning', opt: { A: [[1, 0, 0, 0, 0, 1], [1, 1, 0, 0, 1, 0], [0, 1, 1, 0, 0, 0], [0, 0, 1, 1, 1, 0], [0, 0, 0, 1, 0, 1]] } }
      ]
    },
    'Z-23': {
      tasks: [
        { id: 'lattice', opt: lattice(['', 'a', 'c', 'b', 'bc', 'ab', 'abc']) },
        { id: 'havel', opt: { seq: [6, 6, 5, null, 3, 2, 3] } },
        { id: 'matrix-dist', opt: { B: [[0, 1, 1, 0, 0, 0], [1, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [0, 0, 1, 0, 1, 0], [0, 0, 0, 1, 0, 1], [0, 1, 1, 0, 1, 0]], k: 2, diameter: true } }
      ]
    }
  };
})();

Object.entries(ZP2_REAL).forEach(([code, v]) => {
  EXAMS['real-' + code] = {
    zp: 2, real: true,
    name: `Skupina ${code}`,
    desc: v.tasks.map(t => Tasks[t.id].title).join(' · '),
    time: 50,
    fixed: v.tasks
  };
});

// kapitoly Z-22 a Z-23 sa skladajú zo zadaní a riešení týchto úloh
['Z-22', 'Z-23'].forEach(code => {
  const parts = ZP2_REAL[code].tasks.map(t => Tasks[t.id].gen(t.opt));
  THEORY.push({
    id: code.toLowerCase().replace('-', ''), zp: 2, topic: 'vzor', title: `Zápočet 2: skupina ${code} (4. 12.)`,
    practice: [...new Set(ZP2_REAL[code].tasks.map(t => t.id))],
    html: '<p>Zápočtová písomka zo 4. 12. 2026, čas 50 minút, 3 × 5 bodov. Ako test s hodnotením ju spustíš na úvodnej obrazovke v časti Skutočný zápočet 2.</p>' +
      parts.map((p, i) => `<h3>Úloha ${i + 1} (5 b)</h3><div class="statement">${p.statement}</div>${Blocks.sol(p.solution)}`).join('')
  });
});

// =======================
// Skutočné zápočty 1 (Z-01 až Z-04): ako test s hodnotením aj ako kapitoly
// =======================
const ZP1_REAL = {
  'Z-01': {
    tasks: [
      { id: 'relation-inf', opt: { key: '|x-y|<=3' } },
      { id: 'entail', opt: { S: ['!y=>x', 'y<=>z', 'y|x'], a: '!y=>x' } },
      { id: 'clauses-sat', opt: { S: ['p|q|r', 'p=>(s|t)', '!(s&!t)', '!t&!q', '!p|!r'] } }
    ]
  },
  'Z-02': {
    tasks: [
      { id: 'relation-inf', opt: { key: '3|(x+y)' } },
      { id: 'boolean-min', opt: { mask: 202, nkt: '(x∨y∨z)∧(x∨¬y∨z)∧(¬x∨y∨z)∧(¬x∨y∨¬z)' } },
      { id: 'clauses-sat', opt: { S: ['z=>(x|y)', 'x|y|z', 'z|t|u', '!(t&u)', '!x&t'] } }
    ]
  },
  'Z-03': {
    tasks: [
      { id: 'relation-inf', opt: { key: 'x+y-odd' } },
      { id: 'entail', opt: { S: ['!x<=>z', 'y|z', 'y=>!x'], a: '!x&y' } },
      { id: 'clauses-sat', opt: { S: ['x|!z', 'y=>(t|u)', '!(u&!z)', 'z|y|t', '!t&!y'] } }
    ]
  },
  'Z-04': {
    tasks: [
      { id: 'relation-inf', opt: { key: 'x<=2y' } },
      { id: 'boolean-min', opt: { mask: 135, ndt: '(x∧y∧z)∨(¬x∧y∧¬z)∨(¬x∧¬y∧¬z)∨(¬x∧¬y∧z)' } },
      { id: 'clauses-sat', opt: { S: ['!(!x&y)', 'z|t|u', '!x', 'z=>(x|y)', 'x|y|z', '!t&u'] } }
    ]
  }
};

Object.entries(ZP1_REAL).forEach(([code, v]) => {
  EXAMS['real-' + code] = {
    zp: 1, real: true,
    name: `Skupina ${code}`,
    desc: v.tasks.map(t => Tasks[t.id].title).join(' · '),
    time: 45,
    fixed: v.tasks
  };
  const parts = v.tasks.map(t => Tasks[t.id].gen(t.opt));
  THEORY.push({
    id: code.toLowerCase().replace('-', ''), zp: 1, topic: 'vzor', title: `Zápočet 1: skupina ${code}`,
    practice: [...new Set(v.tasks.map(t => t.id))],
    html: '<p>Skutočná zápočtová písomka 1, čas 45 minút, 3 × 5 bodov. Ako test s hodnotením ju spustíš na úvodnej obrazovke v časti Skutočný zápočet 1.</p>' +
      parts.map((p, i) => `<h3>Úloha ${i + 1}</h3><div class="statement">${p.statement}</div>${Blocks.sol(p.solution)}`).join('')
  });
});

// vzorové písomky zoradené podľa názvu (vzor pre opakujúcich, potom skupiny podľa čísla)
(() => {
  const idx = THEORY.map((t, i) => t.topic === 'vzor' ? i : -1).filter(i => i >= 0);
  const sorted = idx.map(i => THEORY[i]).sort((a, b) => a.title.localeCompare(b.title, 'sk'));
  idx.forEach((i, k) => { THEORY[i] = sorted[k]; });
})();
