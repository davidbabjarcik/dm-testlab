'use strict';

// =======================
// FORMULÁROVÉ PRVKY
// =======================
const F = {
  chips(k, opts, single) {
    return `<div class="chips ${single ? 'single' : ''}" data-k="${k}">` +
      opts.map(o => `<button type="button" class="chip" data-v="${U.esc(o.v)}">${o.l}</button>`).join('') + '</div>';
  },
  radio: (k, opts) => F.chips(k, opts, true),
  yesNo: k => F.radio(k, [{ v: 'y', l: 'áno' }, { v: 'n', l: 'nie' }]),
  num: (k, ph = '') => `<input type="number" class="num" data-k="${k}" placeholder="${ph}">`,
  formula: (k, ph = '') =>
    `<div class="fwrap"><div class="symbar">` +
    ['¬', '∧', '∨', '⇒', '⇔', '(', ')'].map(s => `<button type="button" class="sym" data-s="${s}">${s}</button>`).join('') +
    `</div><input type="text" class="formula" data-k="${k}" placeholder="${ph}" spellcheck="false" autocomplete="off">` +
    `<div class="fprev"></div></div>`,
  assign: (k, vs) =>
    `<div class="assign" data-k="${k}">` + vs.map(x =>
      `<label>v(${x}) = <select data-var="${x}"><option value="">–</option><option value="0">0</option><option value="1">1</option></select></label>`
    ).join('') + '</div>',
  part: (label, pts, inner, hint = '') =>
    `<div class="part"><div class="part-h"><b>${label}</b> <span class="pts">(${pts} b)</span></div>` +
    (hint ? `<div class="hint">${hint}</div>` : '') + inner + '</div>'
};

const read = {
  chips: (root, k) => [...root.querySelectorAll(`[data-k="${k}"] .chip.on`)].map(b => b.dataset.v),
  one: (root, k) => read.chips(root, k)[0] ?? null,
  num(root, k) {
    const v = root.querySelector(`[data-k="${k}"]`).value.trim();
    return v === '' ? null : Number(v);
  },
  text: (root, k) => root.querySelector(`[data-k="${k}"]`).value.trim(),
  assign(root, k) {
    const out = {};
    for (const s of root.querySelectorAll(`[data-k="${k}"] select`)) {
      if (s.value === '') return null;
      out[s.dataset.var] = s.value === '1';
    }
    return out;
  }
};

// po kontrole vyfarbí čipy: správne vybrané / chybne vybrané / chýbajúce
function markChips(root, k, correct) {
  const C = new Set(correct.map(String));
  root.querySelectorAll(`[data-k="${k}"] .chip`).forEach(b => {
    const on = b.classList.contains('on'), ok = C.has(b.dataset.v);
    if (on && ok) b.classList.add('ok');
    else if (on && !ok) b.classList.add('bad');
    else if (!on && ok) b.classList.add('miss');
  });
}

const P = (label, pts, max, your, correct) => ({ label, pts, max, your: your ?? '—', correct });
const result = parts => ({ parts, score: parts.reduce((s, p) => s + p.pts, 0), max: parts.reduce((s, p) => s + p.max, 0) });
const yn = x => x === 'y' ? 'áno' : x === 'n' ? 'nie' : '—';
const YN = b => b ? 'áno' : 'nie';
const fm = f => `<span class="f">${U.esc(typeof f === 'string' ? f : Logic.str(f))}</span>`;

function tryParse(s) {
  if (!s) return { err: 'nevyplnené' };
  try { return { f: Logic.parse(s) }; } catch (e) { return { err: e.message }; }
}

// =======================
// REGISTER ÚLOH
// =======================
const TOPICS = [
  { id: 'logic', name: 'Výroková logika', icon: '🧮' },
  { id: 'rel', name: 'Relácie a zväzy', icon: '🔗' },
  { id: 'graph', name: 'Neorientované grafy', icon: '🕸️' }
];
const Tasks = {};
const reg = (id, topic, title, desc, gen) => { Tasks[id] = { id, topic, title, desc, gen }; };

// ---------- pomocné generátory ----------
const Gen = {
  TEMPL: {
    taut: ['(a ⇒ b) ⇔ (¬b ⇒ ¬a)', '(a ∧ (a ⇒ b)) ⇒ b', '¬(a ∨ b) ⇔ (¬a ∧ ¬b)', '((a ⇒ b) ∧ (b ⇒ c)) ⇒ (a ⇒ c)',
      '(a ⇒ b) ⇔ (¬a ∨ b)', '(a ∧ b) ⇒ (a ∨ c)', '((a ⇒ b) ∧ ¬b) ⇒ ¬a', 'a ∨ (a ⇒ b)', '(a ⇒ (b ⇒ a))',
      '((a ∨ b) ∧ ¬a) ⇒ b'],
    contr: ['(a ⇒ b) ∧ a ∧ ¬b', '(a ⇔ b) ∧ (a ⇔ ¬b)', '¬((a ∧ b) ⇒ a)', '(a ∨ b) ∧ ¬a ∧ ¬b', '¬(a ⇒ (b ⇒ a))',
      '(a ∧ ¬b) ∧ (a ⇒ b)', '¬(a ∨ ¬a) ∨ (b ∧ ¬b)']
  },

  template(cls) {
    const f = Logic.parse(U.pick(Gen.TEMPL[cls]));
    const vs = U.shuffle(['p', 'q', 'r']);
    const map = {};
    ['a', 'b', 'c'].forEach((x, i) => {
      const v = Logic.V(vs[i]);
      map[x] = U.chance(0.25) ? Logic.N(v) : v;
    });
    return Logic.subst(f, map);
  },

  formulaOfClass(cls) {
    if (cls !== 'sat' && U.chance(0.5)) return Gen.template(cls);
    for (let i = 0; i < 3000; i++) {
      const vs = U.pick([['p', 'q'], ['p', 'q', 'r']]);
      const f = Logic.rand(U.pick([2, 3]), vs);
      if (Logic.varsOf([f]).length < 2) continue;
      const s = Logic.str(f);
      if (s.length < 9 || s.length > 38) continue;
      if (Logic.classify(f) === cls) return f;
    }
    return Gen.template(cls === 'sat' ? 'taut' : cls);
  },

  literal(vs) {
    const v = Logic.V(U.pick(vs));
    return U.chance(0.3) ? Logic.N(v) : v;
  },

  // pravidlá typu „ak … tak …“ pre rezolúciu
  rule(vs) {
    const [x, y, z] = U.shuffle(vs).slice(0, 3).map(v => U.chance(0.3) ? Logic.N(Logic.V(v)) : Logic.V(v));
    const { I, A, O, E, N } = Logic;
    return U.pick([
      () => I(x, y), () => I(x, y), () => I(x, A(y, z)), () => I(x, O(y, z)), () => E(x, y),
      () => O(x, y), () => N(A(x, y)), () => I(A(x, y), z), () => I(O(x, y), z)
    ])();
  }
};

// =======================
// 1. TYP FORMULY
// =======================
reg('formula-type', 'logic', 'Tautológia, kontradikcia, splniteľná',
  'Pravdivostná tabuľka a typ formuly.', () => {
    const target = U.pick(['taut', 'contr', 'sat']);
    const f = Gen.formulaOfClass(target);
    const vs = Logic.varsOf([f]);
    const total = 2 ** vs.length;
    const ones = Logic.assignments(vs).filter(v => Logic.ev(f, v)).length;
    const names = { taut: 'tautológia', contr: 'kontradikcia', sat: 'splniteľná, ale nie tautológia' };
    return {
      title: 'Typ formuly',
      statement: `Rozhodnite, či formula ${fm('φ: ' + Logic.str(f))} je tautológia, kontradikcia alebo splniteľná formula. Svoje tvrdenie zdôvodnite tabuľkou pravdivostných hodnôt.`,
      form: F.part('a) Typ formuly', 3, F.radio('t', Object.entries(names).map(([v, l]) => ({ v, l })))) +
        F.part(`b) Pri koľkých ohodnoteniach (z ${total}) je φ pravdivá?`, 2, F.num('n')),
      check(root) {
        const t = read.one(root, 't'), n = read.num(root, 'n');
        markChips(root, 't', [target]);
        return result([
          P('a) typ formuly', t === target ? 3 : 0, 3, t ? names[t] : null, names[target]),
          P('b) počet pravdivých riadkov', n === ones ? 2 : 0, 2, n, ones)
        ]);
      },
      solution: `<p>Tabuľka pravdivostných hodnôt (posledný stĺpec je φ):</p>${Logic.fullTable(f)}` +
        `<p>φ je pravdivá v <b>${ones}</b> z ${total} riadkov, teda je to <b>${names[target]}</b>.</p>` +
        `<p class="muted">Tautológia = samé 1, kontradikcia = samé 0, splniteľná = aspoň jedna 1.</p>`
    };
  });

// =======================
// 2. VYPLÝVANIE
// =======================
// pevné zadanie zo skutočnej písomky: je M splniteľná a platí M ⊨ α (bez rezolúcie, tabuľkou)
function entailFixed(opt) {
  const S = opt.S.map(Logic.parse), a = Logic.parse(opt.a);
  const name = opt.name || 'M';
  const ask = opt.ask || ['sat', 'ent'];
  // pri skúške S-20 sa splniteľnosť pýta pre inú množinu (M) ako vyplývanie (N)
  const SM = opt.satM ? opt.satM.map(Logic.parse) : S, satName = opt.satM ? 'M' : name;
  const sat = Logic.satisfiable(SM), ea = Logic.entails(S, a);
  const vars = Logic.varsOf([...S, a]);
  const Strue = v => S.every(f => Logic.ev(f, v));
  const cols = [
    ...S.map(f => ({ h: Logic.str(f), fn: v => Logic.ev(f, v) })),
    { h: 'α', fn: v => Logic.ev(a, v), main: true }
  ];
  const tbl = Logic.table(vars, cols, v => Strue(v) ? 'hl' : '',
    (c, v, val) => (c.main && Strue(v) && !val) ? 'bad' : '');
  const models = Logic.assignments(vars).filter(Strue);
  const kp = Logic.assignments(vars).find(v => Strue(v) && !Logic.ev(a, v));
  const both = ask.length === 2, ps = both ? 2 : 5, pe = both ? 3 : 5;
  const satModels = Logic.assignments(Logic.varsOf(SM)).filter(v => SM.every(f => Logic.ev(f, v)));
  return {
    title: both ? 'Splniteľnosť a vyplývanie bez rezolúcie' : ask[0] === 'sat' ? 'Splniteľnosť množiny formúl' : 'Sémantické vyplývanie',
    statement: opt.text || (`Daná je množina formúl ${fm(name + ' = {' + S.map(Logic.str).join(', ') + '}')} a formula ${fm('α: ' + Logic.str(a))}. ` +
      `Bez použitia rezolučnej metódy zistite, či je ${name} splniteľná a či ${fm(name + ' ⊨ α')}.`),
    form: (ask.includes('sat') ? F.part(`${both ? 'a) ' : ''}Je ${satName} splniteľná?`, ps, F.yesNo('s')) : '') +
      (ask.includes('ent') ? F.part(`${both ? 'b) ' : ''}Platí ${name} ⊨ α?`, pe, F.yesNo('a')) : ''),
    check(root) {
      const parts = [];
      if (ask.includes('sat')) {
        const s = read.one(root, 's');
        markChips(root, 's', [sat ? 'y' : 'n']);
        parts.push(P(`${satName} splniteľná`, s === (sat ? 'y' : 'n') ? ps : 0, ps, yn(s), YN(sat)));
      }
      if (ask.includes('ent')) {
        const x = read.one(root, 'a');
        markChips(root, 'a', [ea ? 'y' : 'n']);
        parts.push(P(`${name} ⊨ α`, x === (ea ? 'y' : 'n') ? pe : 0, pe, yn(x), YN(ea)));
      }
      return result(parts);
    },
    solution: `<p>Urobíme pravdivostnú tabuľku. Zvýraznené sú riadky, v ktorých sú pravdivé <b>všetky</b> formuly z ${name}. Červená 0 = protipríklad.</p>${tbl}<ul>` +
      (ask.includes('sat') ? `<li>${satName} je <b>${sat ? 'splniteľná' : 'nesplniteľná'}</b>${sat ? ` – modely: ${satModels.map(Logic.assignStr).join('; ')}` : ' – žiadne ohodnotenie nesplní všetky formuly'}.</li>` : '') +
      (S.some(f => Logic.str(f) === Logic.str(a)) ? `<li>Všimni si: α je priamo prvkom ${name}. V každom modeli ${name} je teda α pravdivá, takže ${name} ⊨ α platí hneď (ak je ${name} splniteľná, stačí uviesť jeden model).</li>` : '') +
      (!ask.includes('ent') ? '</ul>' : `<li>${name} ⊨ α <b>${ea ? 'platí' : 'neplatí'}</b>${ea ? (Logic.satisfiable(S) ? ' – vo všetkých modeloch je α = 1' : ' – z nesplniteľnej množiny vyplýva všetko') :
        ` – protipríklad ${Logic.assignStr(kp)}: všetky formuly z ${name} sú pravdivé, ale α = 0`}.</li></ul>`) +
      `<p class="muted">Rýchlejšie bez celej tabuľky: najprv nájdi ohodnotenia, pri ktorých platí ${name} (začni od formúl, ktoré veľa určujú, napr. ¬x ⇔ z), a v nich over α.</p>`
  };
}

// pevný systém formúl zo skutočnej písomky: prepis na klauzuly + rezolučná tabuľka
function clausesFixed(opt) {
  const S = opt.S.map(Logic.parse);
  const K = Logic.dedupe(S.flatMap(Logic.toClauses));
  const sat = Logic.clauseSetSat(K);
  const vars = Logic.varsOf(S);
  const model = sat ? fullModel(K, vars) : null;
  return {
    title: 'Splniteľnosť systému formúl rezolúciou',
    statement: `Rezolučnou metódou zistite, či je splniteľný systém formúl ${fm('S = {' + S.map(Logic.str).join(', ') + '}')}. Ak je splniteľný, uveďte ohodnotenie, pri ktorom sú pravdivé všetky formuly.`,
    form: F.part('a) Je S splniteľný?', 3, F.yesNo('s')) +
      F.part('b) Ohodnotenie, pri ktorom sú pravdivé všetky formuly S', 2,
        F.radio('x', [{ v: 'y', l: 'existuje (zadaj ho)' }, { v: 'n', l: 'neexistuje' }]) + F.assign('m', vars)),
    check(root) {
      const s = read.one(root, 's'), x = read.one(root, 'x'), m = read.assign(root, 'm');
      markChips(root, 's', [sat ? 'y' : 'n']);
      markChips(root, 'x', [sat ? 'y' : 'n']);
      let pb = 0, yb = x === 'n' ? 'neexistuje' : '—';
      if (!sat && x === 'n') pb = 2;
      if (sat && x === 'y') {
        const ok = m && S.every(f => Logic.ev(f, m));
        pb = ok ? 2 : 0;
        yb = m ? Logic.assignStr(m) + (ok ? '' : ' – nesplní všetky formuly') : 'nevyplnené';
      }
      return result([
        P('a) splniteľnosť', s === (sat ? 'y' : 'n') ? 3 : 0, 3, yn(s), YN(sat)),
        P('b) ohodnotenie', pb, 2, yb, sat ? Logic.assignStr(model) + ' (alebo iné vyhovujúce)' : 'neexistuje')
      ]);
    },
    solution: `<p>Každú formulu prepíšeme na klauzuly:</p><ul>` +
      S.map(f => `<li>${fm(Logic.cnfSteps(f).join('  |=|  '))}</li>`).join('') +
      `</ul><p>Systém klauzúl: ${fm('K = ' + Logic.clauseSetStr(K))}</p>` + resolutionHTML(K) +
      `<p><b>Záver:</b> ${sat ? `F sa neodvodila, S je <b>splniteľný</b>, napr. ${Logic.assignStr(model)}.` : 'odvodili sme F, S je <b>nesplniteľný</b>.'}</p>`
  };
}

reg('entail', 'logic', 'Splniteľnosť a vyplývanie S ⊨ φ',
  'Systém formúl, splniteľnosť a sémantický dôsledok.', opt => {
    if (opt) return entailFixed(opt);
    const vs = ['p', 'q', 'r'];
    const ops = ['imp', 'imp', 'or', 'and', 'eq', 'not'];
    const wantUnsat = U.chance(0.12);
    const wa = U.chance(0.5), wb = U.chance(0.5);
    let S, a, b;
    for (let i = 0; i < 6000; i++) {
      S = [Logic.rand(2, vs, ops), Logic.rand(U.pick([1, 2]), vs, ops)];
      if (S.some(f => Logic.str(f).length > 22 || Logic.classify(f) !== 'sat')) continue;
      if (wantUnsat === Logic.satisfiable(S)) continue;
      a = Logic.rand(U.pick([1, 2]), vs, ops);
      b = Logic.rand(U.pick([1, 2]), vs, ops);
      const sa = Logic.str(a), sb = Logic.str(b);
      if (sa === sb || sa.length > 18 || sb.length > 18) continue;
      if (Logic.classify(a) === 'taut' || Logic.classify(b) === 'taut') continue;
      if (S.some(f => Logic.str(f) === sa || Logic.str(f) === sb)) continue;
      if (!wantUnsat && (Logic.entails(S, a) !== wa || Logic.entails(S, b) !== wb)) continue;
      break;
    }
    const sat = Logic.satisfiable(S), ea = Logic.entails(S, a), eb = Logic.entails(S, b);
    const vars = Logic.varsOf([...S, a, b]);
    const Strue = v => S.every(f => Logic.ev(f, v));
    const cols = [
      ...S.map((f, i) => ({ h: Logic.str(f), fn: v => Logic.ev(f, v) })),
      { h: 'α', fn: v => Logic.ev(a, v), main: true },
      { h: 'β', fn: v => Logic.ev(b, v), main: true }
    ];
    const tbl = Logic.table(vars, cols, v => Strue(v) ? 'hl' : '',
      (c, v, val) => (c.main && Strue(v) && !val) ? 'bad' : '');
    const explain = (name, f, e) => {
      if (!sat) return `<li>S ⊨ ${name}: <b>platí</b> – S je nesplniteľný, preto z neho vyplýva každá formula.</li>`;
      if (e) return `<li>S ⊨ ${name}: <b>platí</b> – vo všetkých zvýraznených riadkoch je ${name} = 1.</li>`;
      const v = Logic.assignments(vars).find(v => Strue(v) && !Logic.ev(f, v));
      return `<li>S ⊨ ${name}: <b>neplatí</b> – protipríklad ${Logic.assignStr(v)}: všetky formuly S sú pravdivé, ale ${name} = 0.</li>`;
    };
    return {
      title: 'Vyplývanie zo systému formúl',
      statement: `Daný je systém formúl ${fm('S = {' + S.map(Logic.str).join(', ') + '}')} a formuly ` +
        `${fm('α: ' + Logic.str(a))}, ${fm('β: ' + Logic.str(b))}. Rozhodnite, či je S splniteľný a či platí S ⊨ α, S ⊨ β.`,
      form: F.part('a) Je systém S splniteľný?', 1, F.yesNo('s')) +
        F.part('b) Platí S ⊨ α?', 2, F.yesNo('a')) +
        F.part('c) Platí S ⊨ β?', 2, F.yesNo('b')),
      check(root) {
        const s = read.one(root, 's'), x = read.one(root, 'a'), y = read.one(root, 'b');
        markChips(root, 's', [sat ? 'y' : 'n']);
        markChips(root, 'a', [ea ? 'y' : 'n']);
        markChips(root, 'b', [eb ? 'y' : 'n']);
        return result([
          P('a) S splniteľný', s === (sat ? 'y' : 'n') ? 1 : 0, 1, yn(s), YN(sat)),
          P('b) S ⊨ α', x === (ea ? 'y' : 'n') ? 2 : 0, 2, yn(x), YN(ea)),
          P('c) S ⊨ β', y === (eb ? 'y' : 'n') ? 2 : 0, 2, yn(y), YN(eb))
        ]);
      },
      solution: `<p>Zvýraznené sú riadky, v ktorých sú pravdivé <b>všetky</b> formuly zo S. Červená 0 = protipríklad.</p>${tbl}` +
        `<ul><li>S je <b>${sat ? 'splniteľný' : 'nesplniteľný'}</b>${sat ? ' (existuje zvýraznený riadok)' : ' (žiadny riadok nie je zvýraznený)'}.</li>` +
        explain('α', a, ea) + explain('β', b, eb) + '</ul>' +
        `<p class="muted">Pravidlo: S ⊨ φ ⇔ v každom riadku, kde je S pravdivý, je pravdivá aj φ ⇔ S ∪ {¬φ} je nesplniteľný.</p>`
    };
  });

// =======================
// 3. KONJUNKTÍVNY TVAR
// =======================
reg('cnf', 'logic', 'Prepis do klauzúl (KT)',
  'Odstránenie ⇒ a ⇔, De Morgan, distributívnosť.', () => {
    let f;
    for (let i = 0; i < 3000; i++) {
      f = Logic.rand(U.pick([2, 3]), ['p', 'q', 'r'], ['imp', 'imp', 'eq', 'or', 'and', 'not']);
      const s = Logic.str(f), K = Logic.toClauses(f);
      if (s.length < 10 || s.length > 32 || Logic.isCNF(f)) continue;
      if (K.length < 2 || K.length > 5 || Logic.classify(f) !== 'sat') continue;
      if (!['imp', 'eq', 'not'].some(t => s.includes({ imp: '⇒', eq: '⇔', not: '¬(' }[t]))) continue;
      break;
    }
    const K = Logic.toClauses(f);
    const steps = Logic.cnfSteps(f);
    return {
      title: 'Konjunktívny tvar',
      statement: `Prepíšte formulu ${fm(Logic.str(f))} do konjunktívneho tvaru (konjunkcia klauzúl) a vypíšte jej klauzuly.`,
      form: F.part('Konjunktívny tvar (KT)', 5, F.formula('k', 'napr. (¬p ∨ q) ∧ (r ∨ ¬q)'),
        'Píš ako konjunkciu disjunkcií literálov. Môžeš použiť tlačidlá alebo ! & | -> <->.'),
      check(root) {
        const r = tryParse(read.text(root, 'k'));
        if (r.err) return result([P('KT', 0, 5, r.err, Logic.clausesToFormula(K))]);
        const eq = Logic.equivalent(f, r.f), cnf = Logic.isCNF(r.f);
        const pts = eq && cnf ? 5 : eq ? 2 : cnf ? 1 : 0;
        const note = eq && cnf ? '' : eq ? ' (ekvivalentná, ale nie je v KT)' : cnf ? ' (je v KT, ale nie je ekvivalentná)' : ' (nie je ekvivalentná)';
        return result([P('KT', pts, 5, Logic.str(r.f) + note, Logic.clausesToFormula(K))]);
      },
      solution: `<ol class="steps">` +
        `<li>Odstránime ⇒ a ⇔: α ⇒ β |=| ¬α ∨ β, α ⇔ β |=| (¬α ∨ β) ∧ (¬β ∨ α).</li>` +
        `<li>Negácie posunieme k premenným (De Morgan, ¬¬α |=| α).</li>` +
        `<li>Roznásobíme ∨ cez ∧ (distributívnosť) a vyhodíme tautologické klauzuly.</li></ol>` +
        `<div class="chain">${steps.map(s => fm(s)).join('<br>|=| ')}</div>` +
        `<p>Klauzuly: ${fm(Logic.clauseSetStr(K))} – spolu <b>${K.length}</b>.</p>` +
        `<p class="muted">Pozor: x ∧ y sú 2 klauzuly, {x} a {y}.</p>`
    };
  });

// ohodnotenie z rezolučnej tabuľky; premenné, ktoré v klauzulách nie sú, majú 0
function fullModel(K, vars) {
  const m = Blocks.resRun(K).model;
  return Object.fromEntries(vars.map(x => [x, !!m[x]]));
}

// spoločné zobrazenie rezolúcie
function resolutionHTML(K) {
  const pr = Logic.proof(K);
  let h = '<p><b>Rezolučná tabuľka:</b></p>' + Blocks.resTable(K);
  if (pr) {
    h += `<details class="bl-sol"><summary>Iný zápis: odvodenie F po riadkoch</summary><table class="res"><tr><th>č.</th><th>klauzula</th><th>rezolventa z</th></tr>` +
      pr.map(r => `<tr class="${r.c.length ? '' : 'hl'}"><td>${r.no}.</td><td>${fm(Logic.clauseStr(r.c))}</td><td>${r.from ? r.from.join(', ') : ''}</td></tr>`).join('') +
      '</table></details>';
  }
  return h;
}

// =======================
// 4. REZOLÚCIA – VYPLÝVANIE
// =======================
reg('resolution', 'logic', 'Rezolučná metóda: platí S ⊨ φ?',
  'Prepis S ∪ {¬φ} na klauzuly a hľadanie F.', () => {
    const vs = U.pick([['p', 'q', 'r'], ['p', 'q', 'r', 's'], ['x', 'y', 'z', 't']]);
    const want = U.chance(0.6);
    let S, phi, all, K;
    for (let i = 0; i < 5000; i++) {
      S = U.range(U.pick([2, 3, 3])).map(() => Gen.rule(vs));
      if (!Logic.satisfiable(S)) continue;
      const l1 = Gen.literal(vs), l2 = Gen.literal(vs);
      phi = U.pick([() => l1, () => Logic.I(l1, l2), () => Logic.O(l1, l2)])();
      if (Logic.varsOf([phi]).length < Logic.str(phi).replace(/[^a-z]/g, '').length) continue;
      if (Logic.classify(phi) !== 'sat') continue;
      if (Logic.entails(S, phi) !== want) continue;
      all = [...S, Logic.N(phi)];
      K = Logic.dedupe(all.flatMap(Logic.toClauses));
      if (K.length < 4 || K.length > 9) continue;
      break;
    }
    const ent = Logic.entails(S, phi);
    const vars = Logic.varsOf(all);
    const target = Logic.conj(all);
    const model = ent ? null : fullModel(K, vars);
    return {
      title: 'Rezolučná metóda',
      statement: `Pomocou rezolučnej metódy rozhodnite, či platí ${fm('S ⊨ φ')}, kde ${fm('S = {' + S.map(Logic.str).join(', ') + '}')} a ${fm('φ: ' + Logic.str(phi))}.`,
      form: F.part('a) Klauzuly systému S ∪ {¬φ}', 2, F.formula('k', 'konjunkcia všetkých klauzúl'),
        'Zapíš všetky klauzuly ako jednu konjunkciu, napr. (¬p ∨ q) ∧ r ∧ ¬s.') +
        F.part('b) Platí S ⊨ φ?', 2, F.yesNo('e')) +
        F.part('c) Ohodnotenie, pri ktorom sú pravdivé všetky formuly S ∪ {¬φ}', 1,
          F.radio('x', [{ v: 'y', l: 'existuje (zadaj ho)' }, { v: 'n', l: 'neexistuje' }]) + F.assign('m', vars)),
      check(root) {
        const r = tryParse(read.text(root, 'k'));
        let pa = 0, ya;
        if (r.err) ya = r.err;
        else {
          const eq = Logic.equivalent(target, r.f), cnf = Logic.isCNF(r.f);
          pa = eq && cnf ? 2 : eq ? 1 : 0;
          ya = Logic.str(r.f) + (eq ? (cnf ? '' : ' (nie je v KT)') : ' (nie je ekvivalentné s S ∪ {¬φ})');
        }
        const e = read.one(root, 'e'), x = read.one(root, 'x'), m = read.assign(root, 'm');
        markChips(root, 'e', [ent ? 'y' : 'n']);
        markChips(root, 'x', [ent ? 'n' : 'y']);
        let pc = 0, yc = yn(x === 'y' ? 'y' : x === 'n' ? 'n' : null);
        if (ent && x === 'n') pc = 1;
        if (!ent && x === 'y') {
          if (m && all.every(f => Logic.ev(f, m))) pc = 1;
          yc = m ? Logic.assignStr(m) + (pc ? '' : ' – toto ohodnotenie nevyhovuje') : 'nevyplnené ohodnotenie';
        }
        return result([
          P('a) klauzuly', pa, 2, ya, Logic.clausesToFormula(K)),
          P('b) S ⊨ φ', e === (ent ? 'y' : 'n') ? 2 : 0, 2, yn(e), YN(ent)),
          P('c) ohodnotenie', pc, 1, x === 'n' ? 'neexistuje' : yc, ent ? 'neexistuje (S ∪ {¬φ} je nesplniteľný)' : Logic.assignStr(model) + ' (alebo iné vyhovujúce)')
        ]);
      },
      solution: `<p>S ⊨ φ platí práve vtedy, keď je S ∪ {¬φ} nesplniteľný. Každú formulu prepíšeme na klauzuly:</p><ul>` +
        all.map((f, i) => `<li>${fm(Logic.cnfSteps(f).join('  |=|  '))}${i === all.length - 1 ? ' <span class="muted">(¬φ)</span>' : ''}</li>`).join('') +
        `</ul><p>Systém klauzúl: ${fm('K = ' + Logic.clauseSetStr(K))}</p>` + resolutionHTML(K) +
        `<p><b>Záver:</b> ${ent ? 'S ∪ {¬φ} je nesplniteľný, teda <b>S ⊨ φ platí</b>.' :
          `S ∪ {¬φ} je splniteľný (napr. ${Logic.assignStr(model)}), teda <b>S ⊨ φ neplatí</b>.`}</p>`
    };
  });

// =======================
// 5. SPLNITEĽNOSŤ SYSTÉMU KLAUZÚL
// =======================
reg('clauses-sat', 'logic', 'Splniteľnosť systému klauzúl',
  'Robinsonov princíp a zrýchlená rezolučná metóda.', opt => {
    if (opt) return clausesFixed(opt);
    const vs = ['a', 'b', 'c', 'd'];
    const want = U.chance(0.5);
    let K;
    for (let i = 0; i < 20000; i++) {
      const m = U.rnd(5, 7);
      K = Logic.dedupe(U.range(m).map(() => {
        const size = U.pick([1, 2, 2, 2, 3, 3]);
        return Logic.normClause(U.sample(vs, size).map(v => U.chance(0.45) ? '¬' + v : v));
      }));
      if (K.length < 5 || K.filter(c => c.length === 1).length > 2) continue;
      if (Logic.varsOf(K.map(Logic.clauseFormula)).length < 4) continue;
      if (Logic.clauseSetSat(K) === want) break;
    }
    const sat = Logic.clauseSetSat(K);
    const vars = Logic.varsOf(K.map(Logic.clauseFormula));
    const model = sat ? fullModel(K, vars) : null;
    return {
      title: 'Splniteľnosť systému klauzúl',
      statement: `Pomocou rezolučnej metódy rozhodnite, či je splniteľný systém klauzúl ${fm('K = ' + Logic.clauseSetStr(K))}. Ak je splniteľný, uveďte ohodnotenie premenných.`,
      form: F.part('a) Je K splniteľný?', 3, F.yesNo('s')) +
        F.part('b) Ohodnotenie, pri ktorom sú pravdivé všetky klauzuly', 2,
          F.radio('x', [{ v: 'y', l: 'existuje (zadaj ho)' }, { v: 'n', l: 'neexistuje' }]) + F.assign('m', vars)),
      check(root) {
        const s = read.one(root, 's'), x = read.one(root, 'x'), m = read.assign(root, 'm');
        markChips(root, 's', [sat ? 'y' : 'n']);
        markChips(root, 'x', [sat ? 'y' : 'n']);
        let pb = 0, yb = x === 'n' ? 'neexistuje' : '—';
        if (!sat && x === 'n') pb = 2;
        if (sat && x === 'y') {
          const ok = m && K.every(c => c.some(l => l[0] === '¬' ? !m[l.slice(1)] : m[l]));
          pb = ok ? 2 : 0;
          yb = m ? Logic.assignStr(m) + (ok ? '' : ' – nesplní všetky klauzuly') : 'nevyplnené';
        }
        return result([
          P('a) splniteľnosť', s === (sat ? 'y' : 'n') ? 3 : 0, 3, yn(s), YN(sat)),
          P('b) ohodnotenie', pb, 2, yb, sat ? Logic.assignStr(model) + ' (alebo iné vyhovujúce)' : 'neexistuje')
        ]);
      },
      solution: resolutionHTML(K) +
        `<p class="muted">Robinsonov princíp: K je splniteľný ⇔ rezolučný uzáver R*(K) neobsahuje F.</p>`
    };
  });

// =======================
// 6. BOOLOVSKÁ FUNKCIA – MDT, MKT
// =======================
function minimize(onesMask, n, dnf) {
  // T = minterms, ktoré treba pokryť (jednotky pre DT, nuly pre KT)
  const T = U.range(1 << n).filter(m => ((onesMask >> m) & 1) === (dnf ? 1 : 0));
  const cubes = [];
  const gen = (pre) => {
    if (pre.length === n) { cubes.push(pre); return; }
    ['0', '1', '-'].forEach(c => gen(pre + c));
  };
  gen('');
  const covered = c => U.range(1 << n).filter(m => c.split('').every((ch, i) => ch === '-' || +ch === ((m >> (n - 1 - i)) & 1)));
  const impl = cubes.filter(c => covered(c).every(m => T.includes(m)));
  const contains = (big, small) => big.split('').every((ch, i) => ch === '-' || ch === small[i]);
  const primes = impl.filter(c => !impl.some(d => d !== c && contains(d, c)));
  const lits = c => c.split('').filter(ch => ch !== '-').length;
  let best = null, bestCost = Infinity;
  for (let mask = 1; mask < (1 << primes.length); mask++) {
    const sel = primes.filter((_, i) => mask & (1 << i));
    const cov = new Set(sel.flatMap(covered));
    if (!T.every(m => cov.has(m))) continue;
    const cost = sel.reduce((s, c) => s + lits(c), 0) * 100 + sel.length;
    if (cost < bestCost) { bestCost = cost; best = sel; }
  }
  return { cubes: best || [], lits: best ? best.reduce((s, c) => s + lits(c), 0) : 0, terms: best ? best.length : 0 };
}

function cubeStr(c, vs, dnf) {
  const parts = c.split('').map((ch, i) => ch === '-' ? null :
    dnf ? (ch === '1' ? vs[i] : '¬' + vs[i]) : (ch === '0' ? vs[i] : '¬' + vs[i])).filter(Boolean);
  if (parts.length === 1) return parts[0];
  return '(' + parts.join(dnf ? ' ∧ ' : ' ∨ ') + ')';
}

reg('boolean-min', 'logic', 'Boolovská funkcia: NDT, NKT, minimalizácia',
  'Úplné normálne tvary a Karnaughova mapa.', opt => {
    const vs = ['x', 'y', 'z'];
    let mask;
    if (opt) mask = opt.mask;
    else do { mask = U.rnd(1, 254); } while (![2, 3, 4, 5, 6].includes(8 - popcount(mask)));
    function popcount(m) { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; }
    const val = m => (mask >> m) & 1;
    const bits = m => [(m >> 2) & 1, (m >> 1) & 1, m & 1].join('');
    const zeros = U.range(8).filter(m => !val(m));
    const ones = U.range(8).filter(m => val(m));
    const fn = v => !!val((v.x ? 4 : 0) + (v.y ? 2 : 0) + (v.z ? 1 : 0));
    const mdt = minimize(mask, 3, true), mkt = minimize(mask, 3, false);
    const mdtS = mdt.cubes.map(c => cubeStr(c, vs, true)).join(' ∨ ');
    const mktS = mkt.cubes.map(c => cubeStr(c, vs, false)).join(' ∧ ');
    const lit = (m, i, dnf) => { const b = (m >> (2 - i)) & 1; return dnf ? (b ? vs[i] : '¬' + vs[i]) : (b ? '¬' + vs[i] : vs[i]); };
    const ndt = ones.map(m => '(' + [0, 1, 2].map(i => lit(m, i, true)).join(' ∧ ') + ')').join(' ∨ ');
    const nkt = zeros.map(m => '(' + [0, 1, 2].map(i => lit(m, i, false)).join(' ∨ ') + ')').join(' ∧ ');
    const kmap = Blocks.kmap(U.range(8).map(val).join(''));
    const scoreForm = (s, dnf, max, best) => {
      const r = tryParse(s);
      if (r.err) return [0, r.err];
      const eq = Logic.equivFn(r.f, vs, fn);
      const form = dnf ? Logic.isDNF(r.f) : Logic.isCNF(r.f);
      const nL = Logic.countLits(r.f);
      const minimal = nL <= best.lits;
      let pts = 0;
      if (eq && form && minimal) pts = max;
      else if (eq && form) pts = max - 1;
      else if (eq) pts = max === 3 ? 1 : 0;
      const note = !eq ? ' (nerealizuje f)' : !form ? ` (nie je v ${dnf ? 'DT' : 'KT'})` : !minimal ? ` (nie je minimálny: ${nL} literálov, dá sa ${best.lits})` : '';
      return [pts, Logic.str(r.f) + note];
    };
    // úplný KT: konjunkcia elementárnych disjunkcií, každá obsahuje x, y, z práve raz
    const scoreNKT = (s, dnf = false) => {
      const r = tryParse(s);
      if (r.err) return [0, r.err];
      const eq = Logic.equivFn(r.f, vs, fn);
      const full = (dnf ? Logic.isDNF(r.f) : Logic.isCNF(r.f)) && Logic.flat(r.f, dnf ? 'or' : 'and').every(c => {
        const ls = Logic.flat(c, dnf ? 'and' : 'or').map(l => Logic.str(l).replace('¬', ''));
        return ls.length === 3 && vs.every(v => ls.includes(v));
      });
      return [eq && full ? 1 : 0, Logic.str(r.f) + (!eq ? ' (nerealizuje f)' : !full ? ` (nie je úplný ${dnf ? 'DT' : 'KT'})` : '')];
    };
    // zadaný NKT → pýtame sa NDT, MDT, MKT
    const fixedOut = opt?.nkt ? {
      title: 'Boolovská funkcia: NDT, MDT, MKT',
      statement: `Daná je formula v normálnom konjunktívnom tvare ${fm(opt.nkt)}. Napíšte jej normálny disjunktívny tvar (NDT), minimálny disjunktívny tvar (MDT) a minimálny konjunktívny tvar (MKT).`,
      form: F.part('a) NDT', 1, F.formula('n', 'napr. (x ∧ ¬y ∧ z) ∨ (¬x ∧ y ∧ z)')) +
        F.part('b) MDT', 2, F.formula('d', 'napr. (¬x ∧ ¬z) ∨ (y ∧ z)')) +
        F.part('c) MKT', 2, F.formula('k', 'napr. (y ∨ ¬z) ∧ (¬x ∨ z)')),
      check(root) {
        const [pn, yn_] = scoreNKT(read.text(root, 'n'), true);
        const [pa, ya] = scoreForm(read.text(root, 'd'), true, 2, mdt);
        const [pb, yb] = scoreForm(read.text(root, 'k'), false, 2, mkt);
        return result([P('a) NDT', pn, 1, yn_, ndt), P('b) MDT', pa, 2, ya, mdtS), P('c) MKT', pb, 2, yb, mktS)]);
      }
    } : opt && {
      title: 'Boolovská funkcia: NKT, MDT, MKT',
      statement: `Boolovská funkcia f(x, y, z) je daná normálnym disjunktívnym tvarom ${fm(opt.ndt)}. Nájdite jej normálny konjunktívny tvar (NKT), minimálny disjunktívny tvar (MDT) a minimálny konjunktívny tvar (MKT).`,
      form: F.part('a) NKT', 1, F.formula('n', 'napr. (x ∨ y ∨ ¬z) ∧ (¬x ∨ y ∨ z)')) +
        F.part('b) MDT', 2, F.formula('d', 'napr. (¬x ∧ ¬z) ∨ (y ∧ z)')) +
        F.part('c) MKT', 2, F.formula('k', 'napr. (y ∨ ¬z) ∧ (¬x ∨ z)')),
      check(root) {
        const [pn, yn_] = scoreNKT(read.text(root, 'n'));
        const [pa, ya] = scoreForm(read.text(root, 'd'), true, 2, mdt);
        const [pb, yb] = scoreForm(read.text(root, 'k'), false, 2, mkt);
        return result([P('a) NKT', pn, 1, yn_, nkt), P('b) MDT', pa, 2, ya, mdtS), P('c) MKT', pb, 2, yb, mktS)]);
      }
    };
    const out = {
      title: 'Minimálne tvary boolovskej funkcie',
      statement: `Boolovská funkcia f(x, y, z) nadobúda hodnotu 0 v argumentoch <b>${zeros.map(bits).join(', ')}</b> a hodnotu 1 v ostatných argumentoch. Nájdite jej minimálny disjunktívny tvar (MDT) a minimálny konjunktívny tvar (MKT).`,
      form: F.part('a) MDT', 3, F.formula('d', 'napr. (¬x ∧ ¬z) ∨ (y ∧ z)')) +
        F.part('b) MKT', 2, F.formula('k', 'napr. (y ∨ ¬z) ∧ (¬x ∨ z)')),
      check(root) {
        const [pa, ya] = scoreForm(read.text(root, 'd'), true, 3, mdt);
        const [pb, yb] = scoreForm(read.text(root, 'k'), false, 2, mkt);
        return result([P('a) MDT', pa, 3, ya, mdtS), P('b) MKT', pb, 2, yb, mktS)]);
      },
      solution: `<table class="tt"><tr><th>x</th><th>y</th><th>z</th><th class="main">f</th><th>elem. konjunkcia (f = 1)</th><th>elem. disjunkcia (f = 0)</th></tr>` +
        U.range(8).map(m => `<tr><td>${bits(m)[0]}</td><td>${bits(m)[1]}</td><td>${bits(m)[2]}</td><td class="main">${val(m)}</td>` +
          `<td>${val(m) ? [0, 1, 2].map(i => lit(m, i, true)).join(' ∧ ') : ''}</td><td>${val(m) ? '' : [0, 1, 2].map(i => lit(m, i, false)).join(' ∨ ')}</td></tr>`).join('') +
        `</table><p><b>NDT:</b> ${fm(ndt)}</p><p><b>NKT:</b> ${fm(nkt)}</p>` +
        `<p><b>Karnaughova mapa</b> (stĺpce v poradí 00, 10, 11, 01 – susedné sa líšia v jednom bite):</p>${kmap}` +
        `<p>Jednotky združujeme do čo najväčších obdĺžnikov veľkosti 1, 2, 4 (aj cez okraj mapy) → <b>MDT:</b> ${fm(mdtS)}</p>` +
        `<p>Nuly združujeme rovnako, z každej skupiny vznikne elementárna disjunkcia → <b>MKT:</b> ${fm(mktS)}</p>`
    };
    if (fixedOut) Object.assign(out, fixedOut);
    return out;
  });

// =======================
// 7. VLASTNOSTI RELÁCIE
// =======================
reg('relation-props', 'rel', 'Vlastnosti binárnej relácie',
  'Reflexívnosť, symetria, antisymetria, tranzitívnosť.', () => {
    const A = [1, 2, 3, 4];
    let R, pr;
    do {
      R = Rel.random(A);
      pr = Rel.props(A, R);
    } while (R.length < 3 || (pr.sym.ok && pr.anti.ok && pr.refl.ok)); // vylúč identitu
    const isEq = pr.refl.ok && pr.sym.ok && pr.trans.ok;
    const isPO = pr.refl.ok && pr.anti.ok && pr.trans.ok;
    const kind = isEq ? 'eq' : isPO ? 'po' : 'none';
    const kinds = { eq: 'ekvivalencia', po: 'čiastočné usporiadanie', none: 'ani jedno' };
    const names = { refl: 'reflexívna', sym: 'symetrická', anti: 'antisymetrická', trans: 'tranzitívna' };
    const M = A.map(a => A.map(b => Rel.has(R, a, b) ? 1 : 0));
    const why = {
      refl: pr.refl.ok ? 'každý prvok má slučku (na diagonále matice sú samé 1)' : `chýba ${pr.refl.w.map(a => `(${a}, ${a})`).join(', ')}`,
      sym: pr.sym.ok ? 'ku každej dvojici (a, b) je v R aj (b, a)' : `${Rel.pairStr(pr.sym.w)} ∈ R, ale ${Rel.pairStr([pr.sym.w[1], pr.sym.w[0]])} ∉ R`,
      anti: pr.anti.ok ? 'žiadne dva rôzne prvky nie sú v relácii oboma smermi' : `${Rel.pairStr(pr.anti.w)} ∈ R aj ${Rel.pairStr([pr.anti.w[1], pr.anti.w[0]])} ∈ R, pričom ${pr.anti.w[0]} ≠ ${pr.anti.w[1]}`,
      trans: pr.trans.ok ? 'pre každé (a, b), (b, c) ∈ R je aj (a, c) ∈ R' : `(${pr.trans.w[0]}, ${pr.trans.w[1]}) ∈ R a (${pr.trans.w[1]}, ${pr.trans.w[2]}) ∈ R, ale (${pr.trans.w[0]}, ${pr.trans.w[2]}) ∉ R`
    };
    return {
      title: 'Vlastnosti relácie',
      statement: `Na množine A = {1, 2, 3, 4} je daná relácia ${fm('R = ' + Rel.setStr(R))}. Určte, ktoré vlastnosti má, a rozhodnite, či je to ekvivalencia alebo čiastočné usporiadanie.`,
      form: Object.keys(names).map(k => F.part(`Je R ${names[k]}?`, 1, F.yesNo(k))).join('') +
        F.part('Typ relácie', 1, F.radio('kind', Object.entries(kinds).map(([v, l]) => ({ v, l })))),
      check(root) {
        const parts = Object.keys(names).map(k => {
          const u = read.one(root, k);
          markChips(root, k, [pr[k].ok ? 'y' : 'n']);
          return P(names[k], u === (pr[k].ok ? 'y' : 'n') ? 1 : 0, 1, yn(u), YN(pr[k].ok));
        });
        const u = read.one(root, 'kind');
        markChips(root, 'kind', [kind]);
        parts.push(P('typ relácie', u === kind ? 1 : 0, 1, u ? kinds[u] : null, kinds[kind]));
        return result(parts);
      },
      solution: `<div class="row">${U.matrix(M, A, A)}${Draw.digraph(A, R)}</div><ul>` +
        Object.keys(names).map(k => `<li><b>${pr[k].ok ? '' : 'nie je '}${names[k]}</b> – ${why[k]}</li>`).join('') +
        `</ul><p>Typ: <b>${kinds[kind]}</b>${isEq ? `. Triedy ekvivalencie: ${Rel.classes(A, R).map(c => '{' + c.join(', ') + '}').join(', ')}` : ''}.</p>` +
        `<p class="muted">Ekvivalencia = R + S + T, čiastočné usporiadanie = R + AS + T.</p>`
    };
  });

// =======================
// 7b. RELÁCIA NA NEKONEČNEJ MNOŽINE (ℕ, ℤ, ℝ) – dôkaz alebo kontrapríklad
// =======================
// ok: vlastnosť platí; why: zdôvodnenie (pri neplatnej vlastnosti KP); fn slúži na kontrolu v testoch
const REL_INF = [
  { key: 'x<=2y', set: 'ℕ', def: 'x ≤ 2y', fn: (x, y) => x <= 2 * y, p: {
    refl: [1, 'x ≤ 2x platí pre každé x ∈ ℕ'],
    sym: [0, 'KP: (1, 3) ∈ R, lebo 1 ≤ 6, ale (3, 1) ∉ R, lebo 3 ≤ 2 neplatí'],
    anti: [0, 'KP: (1, 2) ∈ R (1 ≤ 4) aj (2, 1) ∈ R (2 ≤ 2), ale 1 ≠ 2'],
    trans: [0, 'KP: (3, 2) ∈ R (3 ≤ 4), (2, 1) ∈ R (2 ≤ 2), ale (3, 1) ∉ R (3 ≤ 2 neplatí)'] } },
  { key: 'x+y-odd', set: 'ℤ', def: 'x + y je nepárne', fn: (x, y) => Math.abs(x + y) % 2 === 1, p: {
    refl: [0, 'KP: (1, 1) ∉ R, lebo 1 + 1 = 2 je párne (x + x = 2x je vždy párne)'],
    sym: [1, 'x + y = y + x, teda ak je x + y nepárne, je nepárne aj y + x'],
    anti: [0, 'KP: (1, 2) ∈ R aj (2, 1) ∈ R (súčet 3), ale 1 ≠ 2'],
    trans: [0, 'KP: (1, 2) ∈ R, (2, 3) ∈ R (súčty 3 a 5), ale (1, 3) ∉ R, lebo 1 + 3 = 4 je párne'] } },
  { key: 'x+y-even', set: 'ℤ', def: 'x + y je párne', fn: (x, y) => Math.abs(x + y) % 2 === 0, p: {
    refl: [1, 'x + x = 2x je párne'],
    sym: [1, 'x + y = y + x'],
    anti: [0, 'KP: (1, 3) ∈ R aj (3, 1) ∈ R (súčet 4), ale 1 ≠ 3'],
    trans: [1, 'ak x + y aj y + z sú párne, tak x + z = (x + y) + (y + z) − 2y je párne'] } },
  { key: '3|(x+y)', set: 'ℤ', def: '3 delí (x + y)', fn: (x, y) => Math.abs(x + y) % 3 === 0, p: {
    refl: [0, 'KP: (1, 1) ∉ R, lebo 1 + 1 = 2 a 3 nedelí 2'],
    sym: [1, 'x + y = y + x, teda 3 | (x + y) ⇒ 3 | (y + x)'],
    anti: [0, 'KP: (1, 2) ∈ R aj (2, 1) ∈ R (3 | 3), ale 1 ≠ 2'],
    trans: [0, 'KP: (1, 2) ∈ R, (2, 1) ∈ R, ale (1, 1) ∉ R (3 nedelí 2)'] } },
  { key: 'mod3', set: 'ℤ', def: '3 delí x − y', fn: (x, y) => (x - y) % 3 === 0, p: {
    refl: [1, 'x − x = 0 = 3 · 0'],
    sym: [1, 'ak x − y = 3k, tak y − x = 3 · (−k)'],
    anti: [0, 'KP: (0, 3) ∈ R aj (3, 0) ∈ R, ale 0 ≠ 3'],
    trans: [1, 'ak x − y = 3k a y − z = 3l, tak x − z = 3(k + l)'] } },
  { key: 'div-N', set: 'ℕ', def: 'x delí y', fn: (x, y) => y % x === 0, pos: true, p: {
    refl: [1, 'x = 1 · x'],
    sym: [0, 'KP: (1, 2) ∈ R, ale 2 nedelí 1, teda (2, 1) ∉ R'],
    anti: [1, 'ak x | y a y | x, tak x ≤ y a y ≤ x, teda x = y'],
    trans: [1, 'ak y = kx a z = ly, tak z = (lk)x'] } },
  { key: 'div-Z', set: 'ℤ ∖ {0}', def: 'x delí y', fn: (x, y) => y % x === 0, nz: true, p: {
    refl: [1, 'x = 1 · x'],
    sym: [0, 'KP: (1, 2) ∈ R, ale 2 nedelí 1, teda (2, 1) ∉ R'],
    anti: [0, 'KP: (1, −1) ∈ R aj (−1, 1) ∈ R, ale 1 ≠ −1'],
    trans: [1, 'ak y = kx a z = ly, tak z = (lk)x'] } },
  { key: 'x<=y+2', set: 'ℝ', def: 'x ≤ y + 2', fn: (x, y) => x <= y + 2, p: {
    refl: [1, 'x ≤ x + 2 platí vždy'],
    sym: [0, 'KP: (0, 5) ∈ R (0 ≤ 7), ale (5, 0) ∉ R (5 ≤ 2 neplatí)'],
    anti: [0, 'KP: (0, 1) ∈ R (0 ≤ 3) aj (1, 0) ∈ R (1 ≤ 2), ale 0 ≠ 1'],
    trans: [0, 'KP: (4, 2) ∈ R (4 ≤ 4), (2, 0) ∈ R (2 ≤ 2), ale (4, 0) ∉ R (4 ≤ 2 neplatí)'] } },
  { key: 'x<y', set: 'ℤ', def: 'x < y', fn: (x, y) => x < y, p: {
    refl: [0, 'KP: (1, 1) ∉ R, lebo 1 < 1 neplatí'],
    sym: [0, 'KP: (1, 2) ∈ R, ale (2, 1) ∉ R'],
    anti: [1, 'x < y a y < x nemôže platiť súčasne, predpoklad nie je nikdy splnený'],
    trans: [1, 'z x < y a y < z vyplýva x < z'] } },
  { key: 'xy>0', set: 'ℤ', def: 'x · y > 0', fn: (x, y) => x * y > 0, p: {
    refl: [0, 'KP: (0, 0) ∉ R, lebo 0 · 0 = 0'],
    sym: [1, 'x · y = y · x'],
    anti: [0, 'KP: (1, 2) ∈ R aj (2, 1) ∈ R, ale 1 ≠ 2'],
    trans: [1, 'x · y > 0 a y · z > 0 znamená, že x, y, z sú nenulové a majú rovnaké znamienko, teda x · z > 0'] } },
  { key: '|x-y|<=1', set: 'ℤ', def: '|x − y| ≤ 1', fn: (x, y) => Math.abs(x - y) <= 1, p: {
    refl: [1, '|x − x| = 0 ≤ 1'],
    sym: [1, '|x − y| = |y − x|'],
    anti: [0, 'KP: (1, 2) ∈ R aj (2, 1) ∈ R, ale 1 ≠ 2'],
    trans: [0, 'KP: (1, 2) ∈ R, (2, 3) ∈ R, ale (1, 3) ∉ R, lebo |1 − 3| = 2'] } },
  { key: '|x-y|<=3', set: 'ℤ', def: '|x − y| ≤ 3', fn: (x, y) => Math.abs(x - y) <= 3, p: {
    refl: [1, '|x − x| = 0 ≤ 3'],
    sym: [1, '|x − y| = |y − x|'],
    anti: [0, 'KP: (1, 2) ∈ R aj (2, 1) ∈ R (|1 − 2| = 1 ≤ 3), ale 1 ≠ 2'],
    trans: [0, 'KP: (0, 3) ∈ R, (3, 6) ∈ R, ale (0, 6) ∉ R, lebo |0 − 6| = 6 > 3'] } },
  { key: 'x>=y', set: 'ℝ', def: 'x ≥ y', fn: (x, y) => x >= y, p: {
    refl: [1, 'x ≥ x'],
    sym: [0, 'KP: (2, 1) ∈ R, ale (1, 2) ∉ R'],
    anti: [1, 'z x ≥ y a y ≥ x vyplýva x = y'],
    trans: [1, 'z x ≥ y a y ≥ z vyplýva x ≥ z'] } }
];

reg('relation-inf', 'rel', 'Relácia na nekonečnej množine',
  'Vlastnosti relácie na ℕ, ℤ, ℝ: dôkaz alebo kontrapríklad.', opt => {
    const r = opt ? REL_INF.find(x => x.key === opt.key) : U.pick(REL_INF);
    const names = { refl: 'reflexívna', sym: 'symetrická', anti: 'antisymetrická', trans: 'tranzitívna' };
    const ok = k => !!r.p[k][0];
    const isEq = ok('refl') && ok('sym') && ok('trans'), isPO = ok('refl') && ok('anti') && ok('trans');
    const kind = isEq ? 'eq' : isPO ? 'po' : 'none';
    const kinds = { eq: 'ekvivalencia', po: 'čiastočné usporiadanie', none: 'ani jedno' };
    const defs = {
      refl: '∀x: (x, x) ∈ R',
      sym: '∀x, y: (x, y) ∈ R ⇒ (y, x) ∈ R',
      anti: '∀x, y: (x, y) ∈ R ∧ (y, x) ∈ R ⇒ x = y',
      trans: '∀x, y, z: (x, y) ∈ R ∧ (y, z) ∈ R ⇒ (x, z) ∈ R'
    };
    return {
      title: 'Vlastnosti relácie na nekonečnej množine',
      statement: `Na množine ${r.set} je daná relácia ${fm(`R = {(x, y) ∈ ${r.setName || r.set} × ${r.setName || r.set} : ${r.def}}`)}. Zistite, či je R reflexívna, symetrická, antisymetrická a tranzitívna. Ak vlastnosť nemá, uveďte kontrapríklad (KP).`,
      form: Object.keys(names).map(k => F.part(`Je R ${names[k]}?`, 1, F.yesNo(k))).join('') +
        F.part('Typ relácie', 1, F.radio('kind', Object.entries(kinds).map(([v, l]) => ({ v, l })))),
      check(root) {
        const parts = Object.keys(names).map(k => {
          const u = read.one(root, k);
          markChips(root, k, [ok(k) ? 'y' : 'n']);
          return P(names[k], u === (ok(k) ? 'y' : 'n') ? 1 : 0, 1, yn(u), YN(ok(k)));
        });
        const u = read.one(root, 'kind');
        markChips(root, 'kind', [kind]);
        parts.push(P('typ relácie', u === kind ? 1 : 0, 1, u ? kinds[u] : null, kinds[kind]));
        return result(parts);
      },
      solution: `<p>${r.fin ? 'Množina je malá, dá sa to overiť aj tabuľkou, ale stačí všeobecné zdôvodnenie.' : 'Množina je nekonečná, takže maticu ani graf nenakreslíme.'} Vlastnosť, ktorá platí, zdôvodníme všeobecne; vlastnosť, ktorá neplatí, vyvrátime <b>jedným konkrétnym kontrapríkladom</b>.</p><ul>` +
        Object.keys(names).map(k => `<li><b>${ok(k) ? '' : 'nie je '}${names[k]}</b> <span class="muted">(${defs[k]})</span> – ${r.p[k][1]}</li>`).join('') +
        `</ul><p>Typ: <b>${kinds[kind]}</b>.</p><p class="muted">Ekvivalencia = R + S + T, čiastočné usporiadanie = R + AS + T.</p>`
    };
  });

// =======================
// 8. ZVÄZ – HASSE, KOMPLEMENTY
// =======================
function genPoset() {
  const wantLattice = U.chance(0.7);
  for (let t = 0; t < 2000; t++) {
    let labels, leq, desc;
    if (U.chance(0.55)) {
      const letters = 'abcd';
      const pool = U.range(14).map(i => i + 1).filter(m => m !== 15);
      const masks = [0, 15, ...U.sample(pool, U.rnd(4, 6))];
      masks.sort((a, b) => popc(a) - popc(b) || a - b);
      labels = masks.map(m => Poset.setLabel(m, letters));
      leq = (i, j) => (masks[i] & masks[j]) === masks[i];
      desc = `(A, ⊆), kde A = {${labels.join(', ')}}`;
    } else {
      const n = U.pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 50, 54, 60, 63, 66, 70, 72, 84, 90]);
      let ds = U.range(n).map(i => i + 1).filter(d => n % d === 0);
      if (ds.length > 8) ds = [1, n, ...U.sample(ds.filter(d => d !== 1 && d !== n), U.rnd(4, 6))];
      if (ds.length < 5) continue;
      ds.sort((a, b) => a - b);
      labels = ds.map(String);
      leq = (i, j) => ds[j] % ds[i] === 0;
      desc = `(A, |), kde A = {${labels.join(', ')}} a | je relácia deliteľnosti`;
    }
    const po = Poset.make(labels, leq);
    if (po.isLattice !== wantLattice) continue;
    if (po.comparable.length > 26) continue;
    return { po, desc };
  }
  return genPoset();
  function popc(m) { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; }
}

reg('lattice', 'rel', 'Hasseho diagram, zväz, komplementy',
  'Čiastočne usporiadaná množina (A, ⊆) alebo (A, |).', (opt) => {
    const { po, desc } = opt || genPoset();
    const L = po.labels;
    const key = ([i, j]) => `${i}-${j}`;
    const coverKeys = po.covers.map(key);
    const compl = U.range(po.n).map(i => po.compl(i));
    const complementary = po.isLattice && compl.every(c => c.length > 0);
    const incomparable = [];
    for (let i = 0; i < po.n; i++) for (let j = i + 1; j < po.n; j++) if (!po.L[i][j] && !po.L[j][i]) incomparable.push([i, j]);
    const supinf = incomparable.map(([i, j]) => {
      const s = po.sup(i, j), f = po.inf(i, j);
      return `<tr><td>${U.esc(L[i])}, ${U.esc(L[j])}</td><td>${s < 0 ? '<span class="badtxt">neexistuje</span>' : U.esc(L[s])}</td><td>${f < 0 ? '<span class="badtxt">neexistuje</span>' : U.esc(L[f])}</td></tr>`;
    }).join('');
    const complRows = U.range(po.n).map(i =>
      `<div class="crow"><span class="clabel">${U.esc(L[i])}:</span>${F.chips('c' + i, U.range(po.n).filter(j => j !== i).map(j => ({ v: j, l: U.esc(L[j]) })))}</div>`).join('');
    return {
      title: 'Zväz a komplementy',
      statement: `Daná je čiastočne usporiadaná množina ${fm(desc)}. (a) Znázornite Hasseho diagram. (b) Rozhodnite, či je to zväz. (c) Určte všetky komplementy ku každému prvku, ak existujú, a rozhodnite, či ide o komplementárny zväz.`,
      form: F.part('a) Hasseho diagram', 2, F.chips('h', po.comparable.map(p => ({ v: key(p), l: `${U.esc(L[p[0]])} – ${U.esc(L[p[1]])}` }))),
        'Vyber všetky dvojice (dolný – horný), ktoré budú v diagrame spojené hranou, t. j. horný prvok pokrýva dolný.') +
        F.part('b) Je to zväz?', 1, F.yesNo('z')) +
        F.part('c) Komplementy jednotlivých prvkov', 1, complRows,
          `Komplement x′ prvku x: x ∧ x′ = ${U.esc(L[po.bottom])} (najmenší) a x ∨ x′ = ${U.esc(L[po.top])} (najväčší). Ak prvok nemá komplement, nevyberaj nič.`) +
        F.part('d) Je to komplementárny zväz?', 1, F.yesNo('k')),
      check(root) {
        const h = read.chips(root, 'h');
        markChips(root, 'h', coverKeys);
        const sd = U.symDiff(h, coverKeys);
        const z = read.one(root, 'z'), k = read.one(root, 'k');
        markChips(root, 'z', [po.isLattice ? 'y' : 'n']);
        markChips(root, 'k', [complementary ? 'y' : 'n']);
        let wrongRows = 0;
        U.range(po.n).forEach(i => {
          const sel = read.chips(root, 'c' + i).map(Number);
          markChips(root, 'c' + i, compl[i]);
          if (!U.setEq(sel, compl[i])) wrongRows++;
        });
        return result([
          P('a) hrany Hasseho diagramu', sd === 0 ? 2 : sd === 1 && h.length ? 1 : 0, 2, `${h.length} hrán, ${sd} chýb`, `${coverKeys.length} hrán`),
          P('b) je zväz', z === (po.isLattice ? 'y' : 'n') ? 1 : 0, 1, yn(z), YN(po.isLattice)),
          P('c) komplementy', wrongRows === 0 ? 1 : 0, 1, wrongRows ? `${wrongRows} riadkov zle` : 'všetko správne',
            U.range(po.n).map(i => `${L[i]}: ${compl[i].length ? compl[i].map(j => L[j]).join(', ') : '—'}`).join('; ')),
          P('d) komplementárny zväz', k === (complementary ? 'y' : 'n') ? 1 : 0, 1, yn(k), YN(complementary))
        ]);
      },
      solution: `<p><b>a)</b> Hasseho diagram – hrana vedie od x k y, keď y pokrýva x (x < y a medzi nimi nie je iný prvok):</p>` +
        Draw.hasse(L, po.level, po.covers) +
        `<p><b>b)</b> Pre neporovnateľné dvojice hľadáme spojenie (supremum = najmenšie horné ohraničenie) a priesek (infimum = najväčšie dolné ohraničenie):</p>` +
        (incomparable.length ? `<table class="res"><tr><th>dvojica</th><th>spojenie ∨</th><th>priesek ∧</th></tr>${supinf}</table>` : '<p>Všetky prvky sú porovnateľné (reťazec).</p>') +
        `<p>Pre porovnateľné prvky je spojenie väčší a priesek menší z nich. Teda <b>${po.isLattice ? 'je to zväz' : 'nie je to zväz'}</b>${po.isLattice ? '' : ' – niektorá dvojica nemá spojenie alebo priesek'}.</p>` +
        `<p><b>c)</b> Komplementy (x ∧ x′ = ${U.esc(L[po.bottom])}, x ∨ x′ = ${U.esc(L[po.top])}):</p><ul>` +
        U.range(po.n).map(i => `<li>${U.esc(L[i])}: ${compl[i].length ? compl[i].map(j => U.esc(L[j])).join(', ') : '<span class="badtxt">nemá komplement</span>'}</li>`).join('') +
        `</ul><p><b>d)</b> ${complementary ? 'Každý prvok má komplement → <b>komplementárny zväz</b>.' : po.isLattice ? 'Niektorý prvok nemá komplement → <b>nie je</b> komplementárny zväz.' : 'Nie je to zväz, teda ani komplementárny zväz.'}</p>` +
        (po.isLattice ? `<p class="muted">Navyše: zväz ${po.distributive ? '<b>je</b> distributívny' : '<b>nie je</b> distributívny (obsahuje podzväz N₅ alebo M₅; v distributívnom zväze má každý prvok najviac jeden komplement)'}${po.distributive && complementary ? ' a komplementárny, teda je to boolovský zväz' : ''}.</p>` : '')
    };
  });

// =======================
// 9. HAVLOVA VETA
// =======================
reg('havel', 'graph', 'Grafová postupnosť s parametrom k',
  'Havlova veta, parita, zostrojenie grafu.', (opt) => {
    let n, seq, pos, valid;
    if (opt) {
      n = opt.seq.length;
      pos = opt.seq.indexOf(null);
      seq = opt.seq.map(x => x ?? 0);
      valid = U.range(n).filter(k => { const s = [...seq]; s[pos] = k; return Graph.havel(s).ok; });
    }
    for (let t = 0; !opt && t < 3000; t++) {
      n = U.rnd(6, 8);
      let edges = [];
      const full = U.chance(0.5) ? U.rnd(1, 2) : 0; // vrcholy stupňa n-1 ako v teste
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
        if (a < full || U.chance(0.4)) edges.push([a, b]);
      }
      const deg = Graph.degrees(n, edges);
      if (deg.some(d => d === 0)) continue;
      seq = U.shuffle(deg);
      pos = U.rnd(0, n - 1);
      valid = U.range(n).filter(k => { const s = [...seq]; s[pos] = k; return Graph.havel(s).ok; });
      const parityOk = U.range(n).filter(k => (seq.reduce((a, b) => a + b, 0) - seq[pos] + k) % 2 === 0);
      if (valid.length === 0) continue;
      if (valid.length === parityOk.length && U.chance(0.75)) continue; // nech je to zaujímavé
      break;
    }
    const restSum = seq.reduce((a, b) => a + b, 0) - seq[pos];
    const shown = seq.map((x, i) => i === pos ? 'k' : x).join(', ');
    const kMin = valid[0];
    const sMin = [...seq]; sMin[pos] = kMin;
    const parityOk = U.range(n).filter(k => (restSum + k) % 2 === 0);
    const runs = parityOk.map(k => ({ k, run: Blocks.havel(seq.map((x, i) => i === pos ? k : x)) }));
    return {
      title: 'Grafová postupnosť',
      statement: `Určte, pre aké hodnoty k je postupnosť <b>${shown}</b> grafová. V oboch prípadoch (áno aj nie) svoje tvrdenie zdôvodnite. Pre najmenšie vyhovujúce k určte počet hrán grafu.`,
      form: F.part('a) Všetky hodnoty k, pre ktoré je postupnosť grafová', 3, F.chips('k', U.range(n).map(k => ({ v: k, l: 'k = ' + k })))) +
        F.part('b) Počet hrán grafu pre najmenšie vyhovujúce k', 2, F.num('e')),
      check(root) {
        const ks = read.chips(root, 'k').map(Number);
        markChips(root, 'k', valid);
        const sd = U.symDiff(ks, valid);
        const e = read.num(root, 'e'), m = (restSum + kMin) / 2;
        return result([
          P('a) hodnoty k', ks.length === 0 ? 0 : Math.max(0, 3 - 2 * sd), 3, U.list(ks), U.list(valid)),
          P('b) počet hrán', e === m ? 2 : 0, 2, e, `${m} (súčet stupňov / 2)`)
        ]);
      },
      solution: `<ul><li>Graf má ${n} vrcholov, stupeň vrchola je najviac ${n - 1}, teda k ∈ {0, …, ${n - 1}}.</li>` +
        `<li>Súčet stupňov = ${restSum} + k musí byť párny (= 2|H|), teda k ∈ {${parityOk.join(', ')}}.</li>` +
        (seq.filter((x, i) => i !== pos && x === n - 1).length ? `<li>Vrchol stupňa ${n - 1} je spojený so všetkými ostatnými, preto žiadny vrchol nemôže mať stupeň 0${seq.filter((x, i) => i !== pos && x === n - 1).length >= 2 ? ' ani 1' : ''}.</li>` : '') +
        `</ul><p>Havlova veta: modré číslo škrtneme, od červených odčítame 1 a znova zoradíme. Písmeno je vrchol.</p><div class="havel-grid">` +
        runs.map(({ k, run }) => `<div class="card-mini"><b>k = ${k}</b>${run.html}</div>`).join('') +
        `</div><p><b>Výsledok:</b> postupnosť je grafová pre k ∈ {${valid.join(', ')}}.</p>` +
        `<p>Nakreslenie grafu pre k = ${kMin} (${(restSum + kMin) / 2} hrán). Škrtnutý vrchol spojíme s vrcholmi, od ktorých odčítavame. Nové hrany sú červené:</p>` +
        Blocks.row(...runs.find(r => r.k === kMin).run.steps) +
        (valid.length > 1 ? `<p>Hotové grafy pre ostatné vyhovujúce k (pri písmene je stupeň):</p>` +
          Blocks.row(...runs.filter(r => r.run.ok && r.k !== kMin).map(r => r.run.final(`k = ${r.k}, ${(restSum + r.k) / 2} hrán`))) : '')
    };
  });

// =======================
// 10. VZDIALENOSTI Z MATICE SUSEDNOSTI
// =======================
reg('matrix-dist', 'graph', 'Vzdialenosti, polomer a stred z matice',
  'Matice B⁽ᵏ⁾ s boolovským násobením.', (opt) => {
    let n, edges, D, diam;
    const K = opt?.k || 3, G = opt?.gt || K, withDiam = !!opt?.diameter;
    if (opt) {
      n = opt.B.length;
      edges = [];
      opt.B.forEach((r, i) => r.forEach((v, j) => { if (v && i < j) edges.push([i, j]); }));
      D = Graph.dist(n, edges);
      diam = Math.max(...D.flat());
    }
    for (let t = 0; !opt && t < 2000; t++) {
      n = U.rnd(6, 7);
      edges = Graph.randomConnected(n, U.rnd(0, 2));
      D = Graph.dist(n, edges);
      diam = Math.max(...D.flat());
      const has3 = D.flat().includes(3);
      if (diam >= 3 && diam <= 5 && has3 && (diam >= 4 || U.chance(0.4))) break;
    }
    const B = Graph.adj(n, edges);
    const lab = U.range(n).map(i => `v${i + 1}`);
    const pairs = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j]);
    const pk = ([i, j]) => `${i}-${j}`;
    const pl = ([i, j]) => `{${lab[i]}, ${lab[j]}}`;
    const d3 = pairs.filter(([i, j]) => D[i][j] === K).map(pk);
    const dgt = pairs.filter(([i, j]) => D[i][j] > G).map(pk);
    const ecc = D.map(r => Math.max(...r));
    const rad = Math.min(...ecc);
    const center = U.range(n).filter(i => ecc[i] === rad);
    const pows = Graph.boolPowers(B);
    return {
      title: 'Vzdialenosti v grafe',
      statement: `Graf G je zadaný maticou susednosti B. Bez kreslenia grafu určte: (a) dvojice vrcholov, ktoré majú vzdialenosť rovnú ${K}; (b) dvojice vrcholov, ktoré majú vzdialenosť väčšiu ako ${G}; (c) polomer${withDiam ? ', priemer' : ''} a stred grafu G.` +
        `<div class="center">B = ${U.matrix(B, lab, lab)}</div>`,
      form: F.part(`a) Vzdialenosť presne ${K}`, 2, F.chips('a', pairs.map(p => ({ v: pk(p), l: pl(p) })))) +
        F.part(`b) Vzdialenosť väčšia ako ${G}`, 1, F.chips('b', pairs.map(p => ({ v: pk(p), l: pl(p) })))) +
        (withDiam ? F.part('c) Polomer r(G) a priemer P(G)', 1, `<div class="assign"><label>r(G) = ${F.num('r')}</label><label>P(G) = ${F.num('p')}</label></div>`, 'Bod je za obe hodnoty správne.')
          : F.part('c) Polomer r(G)', 1, F.num('r'))) +
        F.part('d) Stred grafu', 1, F.chips('s', lab.map((l, i) => ({ v: i, l })))),
      check(root) {
        const a = read.chips(root, 'a'), b = read.chips(root, 'b'), r = read.num(root, 'r');
        const s = read.chips(root, 's').map(Number);
        markChips(root, 'a', d3); markChips(root, 'b', dgt); markChips(root, 's', center);
        const sa = U.symDiff(a, d3);
        const nm = keys => U.list(keys.map(k => pl(k.split('-').map(Number))));
        return result([
          P(`a) vzdialenosť ${K}`, sa === 0 ? 2 : sa === 1 && a.length ? 1 : 0, 2, nm(a), nm(d3)),
          P(`b) vzdialenosť > ${G}`, U.setEq(b, dgt) ? 1 : 0, 1, nm(b), nm(dgt)),
          withDiam ? P('c) polomer a priemer', r === rad && read.num(root, 'p') === diam ? 1 : 0, 1, `r = ${r ?? '–'}, P = ${read.num(root, 'p') ?? '–'}`, `r = ${rad}, P = ${diam}`)
            : P('c) polomer', r === rad ? 1 : 0, 1, r, rad),
          P('d) stred', U.setEq(s, center) ? 1 : 0, 1, U.list(s.map(i => lab[i])), U.list(center.map(i => lab[i])))
        ]);
      },
      solution: `<p>B⁽¹⁾ = B + jednotky na diagonále, B⁽ᵏ⁾ = B⁽ᵏ⁻¹⁾ · B⁽¹⁾ (boolovsky: 1 + 1 = 1). Platí b⁽ᵏ⁾ᵢⱼ = 1 ⇔ d(vᵢ, vⱼ) ≤ k. Zvýraznené sú jednotky, ktoré pribudli v danom kroku.</p><div class="mx-row">` +
        pows.map((M, k) => `<div><div class="mx-title">B<sup>(${k + 1})</sup></div>${U.matrix(M, lab, lab, (i, j) => (k > 0 && M[i][j] && !pows[k - 1][i][j]) ? 'new' : '')}</div>`).join('') +
        `</div><ul><li>Vzdialenosť ${K} (nula v B<sup>(${K - 1})</sup>, jednotka v B<sup>(${K})</sup>): ${U.list(d3.map(k => pl(k.split('-').map(Number))))}</li>` +
        `<li>Vzdialenosť &gt; ${G} (nula aj v B<sup>(${G})</sup>): ${U.list(dgt.map(k => pl(k.split('-').map(Number)) + ` (d = ${D[k.split('-')[0]][k.split('-')[1]]})`))}</li></ul>` +
        `<table class="res"><tr><th>vrchol</th>${lab.map(l => `<th>${l}</th>`).join('')}</tr><tr><td>excentricita e(v)</td>${ecc.map((e, i) => `<td class="${center.includes(i) ? 'hl' : ''}">${e}</td>`).join('')}</tr></table>` +
        `<p>Polomer r(G) = min e(v) = <b>${rad}</b>, priemer P(G) = max e(v) = ${diam}, stred = <b>{${center.map(i => lab[i]).join(', ')}}</b>. Kontrola: r ≤ P ≤ 2r.</p>` +
        `<p>Pre kontrolu – graf:</p>${Draw.graph(n, edges, lab, { nodeCls: i => center.includes(i) ? 'hlnode' : '' })}`
    };
  });

// =======================
// 11. POČET KOSTIER
// =======================
reg('spanning', 'graph', 'Počet kostier grafu',
  'Matica D − B a determinant.', (opt) => {
    let n = U.rnd(4, 5);
    let edges;
    if (opt) {
      n = opt.A.length;
      edges = opt.A[0].map((_, j) => U.range(n).filter(i => opt.A[i][j]));
    }
    for (let t = 0; !opt && t < 500; t++) {
      edges = Graph.randomConnected(n, U.rnd(1, n === 4 ? 2 : 4));
      if (edges.length < n * (n - 1) / 2 || U.chance(0.15)) break;
    }
    const lab = opt ? U.range(n).map(i => `v${i + 1}`) : 'abcde'.slice(0, n).split('');
    const B = Graph.adj(n, edges);
    const deg = Graph.degrees(n, edges);
    // prvé tri kostry v poradí výberu hrán
    const trees = [];
    (function pick(start, S) {
      if (trees.length >= 3) return;
      if (S.length === n - 1) { if (!Graph.dist(n, S)[0].includes(Infinity)) trees.push([...S]); return; }
      for (let i = start; i < edges.length && trees.length < 3; i++) { S.push(edges[i]); pick(i + 1, S); S.pop(); }
    })(0, []);
    const L = B.map((r, i) => r.map((x, j) => i === j ? deg[i] : -x));
    const minor = L.slice(1).map(r => r.slice(1));
    const cnt = Graph.det(minor);
    return {
      title: 'Počet kostier',
      statement: opt
        ? `Graf G je zadaný maticou incidencie A. (a) Znázornite graf G. (b) Vypočítajte počet kostier grafu G. (c) Načrtnite tri kostry grafu G.<div class="center">A = ${U.matrix(opt.A, lab, edges.map((_, j) => `h${j + 1}`))}</div>`
        : `Graf G = (V, H) má vrcholy V = {${lab.join(', ')}} a hrany H = {${edges.map(([a, b]) => `{${lab[a]}, ${lab[b]}}`).join(', ')}}. Vypočítajte počet rôznych kostier grafu G.`,
      form: F.part('a) Počet hrán, ktoré bude mať každá kostra', 1, F.num('h')) +
        F.part('b) Počet rôznych kostier', 4, F.num('k')),
      check(root) {
        const h = read.num(root, 'h'), k = read.num(root, 'k');
        return result([
          P('a) hrán v kostre', h === n - 1 ? 1 : 0, 1, h, `${n - 1} (|V| − 1)`),
          P('b) počet kostier', k === cnt ? 4 : 0, 4, k, cnt)
        ]);
      },
      solution: (opt ? `<p>Každý stĺpec matice A je hrana: ${edges.map(([x, y], j) => `h${j + 1} = ${lab[x]}${lab[y]}`).join(', ')}.</p>` : '') +
        `${Draw.graph(n, edges, lab, { size: 220 })}<p>Kostra je strom, ktorý obsahuje všetky vrcholy, teda má |V| − 1 = <b>${n - 1}</b> hrán.</p>` +
        `<p>Matica susednosti B, diagonálna matica stupňov D a matica D − B:</p><div class="mx-row">` +
        `<div><div class="mx-title">B</div>${U.matrix(B, lab, lab)}</div><div><div class="mx-title">D</div>${U.matrix(deg.map((d, i) => deg.map((_, j) => i === j ? d : 0)), lab, lab)}</div>` +
        `<div><div class="mx-title">D − B</div>${U.matrix(L, lab, lab)}</div></div>` +
        `<p>Vynecháme 1. riadok a 1. stĺpec (vrchol ${lab[0]}) a vypočítame determinant:</p>` +
        `<div class="center">det ${U.matrix(minor)} = <b>${cnt}</b></div>` +
        `<p>Graf má <b>${cnt}</b> rôznych kostier.</p>` +
        (edges.length === n * (n - 1) / 2 ? `<p class="muted">Je to K${n}, podľa Cayleyho vzorca n^(n−2) = ${n ** (n - 2)}.</p>` : '') +
        `<p>Tri kostry (každá má ${n - 1} hrany):</p>` + Blocks.row(...trees.map((T, i) => Blocks.graph(n, T, lab, { w: 170, cap: `${i + 1}. kostra` })))
    };
  });

// =======================
// 12. STRED STROMU
// =======================
reg('tree-center', 'graph', 'Stred, polomer a priemer stromu',
  'Postupné odstraňovanie listov.', () => {
    let n, edges, D, diam;
    do {
      n = U.rnd(7, 10);
      edges = Graph.randomTree(n);
      D = Graph.dist(n, edges);
      diam = Math.max(...D.flat());
    } while (diam < 3);
    const lab = U.range(n).map(i => `v${i + 1}`);
    const ecc = D.map(r => Math.max(...r));
    const rad = Math.min(...ecc);
    const center = U.range(n).filter(i => ecc[i] === rad);
    const deg = Graph.degrees(n, edges);
    const leaves = U.range(n).filter(i => deg[i] === 1).length;
    const tc = Graph.treeCenter(n, edges);
    return {
      title: 'Stred stromu',
      statement: `Strom T = (V, H) má vrcholy v1, …, v${n} a hrany H = {${edges.map(([a, b]) => a < b ? [a, b] : [b, a]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(([a, b]) => `{${lab[a]}, ${lab[b]}}`).join(', ')}}. Nájdite stred, polomer a priemer stromu.`,
      form: F.part('a) Polomer r(T)', 1, F.num('r')) + F.part('b) Priemer P(T)', 1, F.num('p')) +
        F.part('c) Stred stromu', 2, F.chips('s', lab.map((l, i) => ({ v: i, l })))) +
        F.part('d) Počet listov (vrcholov stupňa 1)', 1, F.num('l')),
      check(root) {
        const r = read.num(root, 'r'), p = read.num(root, 'p'), l = read.num(root, 'l');
        const s = read.chips(root, 's').map(Number);
        markChips(root, 's', center);
        return result([
          P('a) polomer', r === rad ? 1 : 0, 1, r, rad),
          P('b) priemer', p === diam ? 1 : 0, 1, p, diam),
          P('c) stred', U.setEq(s, center) ? 2 : 0, 2, U.list(s.map(i => lab[i])), U.list(center.map(i => lab[i]))),
          P('d) listy', l === leaves ? 1 : 0, 1, l, leaves)
        ]);
      },
      solution: `${Draw.tree(n, edges, lab, center[0], { nodeCls: i => center.includes(i) ? 'hlnode' : '' })}` +
        `<p>Opakovane odstraňujeme všetky listy (vrcholy stupňa 1):</p><ol class="steps">` +
        tc.rounds.map(r => `<li>odstránime ${r.map(i => lab[i]).join(', ')}</li>`).join('') +
        `</ol><p>Zostal${tc.center.length === 1 ? ' jediný vrchol' : 'a hrana'} <b>{${tc.center.map(i => lab[i]).join(', ')}}</b> – to je stred. ` +
        `Počet iterácií = ${tc.rounds.length}, teda r(T) = ${tc.center.length === 1 ? tc.rounds.length : tc.rounds.length + ' + 1'} = <b>${rad}</b>.</p>` +
        `<p>Priemer: ${tc.center.length === 1 ? `stred je jeden vrchol → P(T) = 2r(T) = ${2 * rad}` : `stred sú dva vrcholy → P(T) = 2r(T) − 1 = ${2 * rad - 1}`}.</p>` +
        `<p>Listy (stupeň 1): ${leaves}.</p>`
    };
  });

// =======================
// 13. VÝZNAČNÉ PRVKY, SUPREMUM A INFIMUM
// =======================
reg('bounds', 'rel', 'Význačné prvky, supremum a infimum',
  'Minimálne a maximálne prvky, h(M), sup M, d(M), inf M.', () => {
    const pool = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 60];
    let po, M, r, A;
    for (let t = 0; t < 5000; t++) {
      A = U.sample(pool, U.rnd(7, 9)).sort((a, b) => a - b);
      po = Blocks.div(A);
      // diagram má byť súvislý a dostatočne členitý
      if (po.covers.length < po.n || po.covers.length > po.n + 4) continue;
      if (Graph.dist(po.n, po.covers).some(row => row.includes(Infinity))) continue;
      M = U.sample(U.range(po.n), U.rnd(2, 3)).sort((a, b) => a - b);
      if (M.every(i => M.every(j => po.L[i][j] || po.L[j][i]))) continue;
      r = Blocks.bounds(po, M);
      if (r.h.length + r.d.length < 2) continue;
      // prednosť majú prípady, keď existuje aspoň jedno z nich
      if (r.sup < 0 && r.inf < 0 && U.chance(0.9)) continue;
      break;
    }
    const L = po.labels, nm = ids => ids.length ? '{' + ids.map(i => L[i]).join(', ') + '}' : '∅';
    const one = i => i < 0 ? 'neexistuje' : L[i];
    const inM = M.map(i => ({ v: i, l: L[i] })), inA = L.map((l, i) => ({ v: i, l }));
    const none = { v: -1, l: 'neexistuje' };
    const val = x => x === null ? null : Number(x);
    const why = (name, i, ids, what) => i >= 0 ? `${name} M = <b>${L[i]}</b>, lebo je to ${what} prvok tejto množiny.`
      : ids.length ? `Táto množina nemá ${what} prvok, preto ${name} M <b>neexistuje</b>.` : `Množina je prázdna, preto ${name} M <b>neexistuje</b>.`;
    return {
      title: 'Význačné prvky, supremum a infimum',
      statement: `Daná je čiastočne usporiadaná množina (A, |), kde ${fm('A = {' + L.join(', ') + '}')} a | je relácia deliteľnosti. Nech ${fm('M = ' + nm(M))}. Nakreslite Hasseho diagram a určte význačné prvky, ohraničenia, supremum a infimum množiny M.`,
      form: F.part('a) Význačné prvky množiny M', 1,
        `<div class="crow"><span class="clabel">minimálne:</span>${F.chips('min', inM)}</div>` +
        `<div class="crow"><span class="clabel">maximálne:</span>${F.chips('max', inM)}</div>` +
        `<div class="crow"><span class="clabel">najmenší:</span>${F.radio('least', [...inM, none])}</div>` +
        `<div class="crow"><span class="clabel">najväčší:</span>${F.radio('great', [...inM, none])}</div>`, 'Všetky štyri správne sú za 1 bod, dva alebo tri správne za 0,5 boda.') +
        F.part('b) Množina horných ohraničení h(M)', 1, F.chips('h', inA), 'Vyberaj z celej množiny A. Ak je prázdna, nevyber nič.') +
        F.part('c) sup M', 1, F.radio('sup', [...inA, none])) +
        F.part('d) Množina dolných ohraničení d(M)', 1, F.chips('d', inA), 'Vyberaj z celej množiny A. Ak je prázdna, nevyber nič.') +
        F.part('e) inf M', 1, F.radio('inf', [...inA, none])),
      check(root) {
        const ids = key => read.chips(root, key).map(Number);
        const got = { min: ids('min'), max: ids('max'), h: ids('h'), d: ids('d') };
        const pick = { least: val(read.one(root, 'least')), great: val(read.one(root, 'great')), sup: val(read.one(root, 'sup')), inf: val(read.one(root, 'inf')) };
        ['min', 'max', 'h', 'd'].forEach(key => markChips(root, key, r[key]));
        ['least', 'great', 'sup', 'inf'].forEach(key => markChips(root, key, [r[key]]));
        const good = [U.setEq(got.min, r.min), U.setEq(got.max, r.max), pick.least === r.least, pick.great === r.great].filter(Boolean).length;
        const show = x => x === null ? null : one(x);
        return result([
          P('a) význačné prvky', good === 4 ? 1 : good >= 2 ? 0.5 : 0, 1, `${good} zo 4 správne`,
            `minimálne ${nm(r.min)}, maximálne ${nm(r.max)}, najmenší: ${one(r.least)}, najväčší: ${one(r.great)}`),
          P('b) h(M)', U.setEq(got.h, r.h) ? 1 : 0, 1, nm(got.h), nm(r.h)),
          P('c) sup M', pick.sup === r.sup ? 1 : 0, 1, show(pick.sup), one(r.sup)),
          P('d) d(M)', U.setEq(got.d, r.d) ? 1 : 0, 1, nm(got.d), nm(r.d)),
          P('e) inf M', pick.inf === r.inf ? 1 : 0, 1, show(pick.inf), one(r.inf))
        ]);
      },
      solution: Draw.hasse(L, po.level, po.covers) +
        `<p><b>a)</b> Pozeráme sa iba na prvky M = ${nm(M)}: minimálne sú ${nm(r.min)}, maximálne ${nm(r.max)}. Najmenší prvok: <b>${one(r.least)}</b>, najväčší prvok: <b>${one(r.great)}</b>.</p>` +
        `<p><b>b)</b> Horné ohraničenia sú prvky A, ktoré sú násobkom všetkých prvkov M: <b>h(M) = ${nm(r.h)}</b>.</p>` +
        `<p><b>c)</b> ${why('sup', r.sup, r.h, 'najmenší')}</p>` +
        `<p><b>d)</b> Dolné ohraničenia sú prvky A, ktoré delia všetky prvky M: <b>d(M) = ${nm(r.d)}</b>.</p>` +
        `<p><b>e)</b> ${why('inf', r.inf, r.d, 'najväčší')}</p>` +
        `<p class="muted">Najmenší a najväčší tu znamená podľa deliteľnosti, nie podľa veľkosti čísla.</p>`
    };
  });

// =======================
// 14. SÚVISLOSŤ Z MATICE
// =======================
reg('connected', 'graph', 'Súvislosť a vzdialenosti bez kreslenia',
  'Matica incidencie alebo susednosti, podmienky d ≤ k, d > k, d = k.', () => {
    const wantConnected = U.chance(0.5), k = U.rnd(2, 3), kind = U.pick(['le', 'gt', 'eq']);
    const cond = { le: d => d <= k, gt: d => d > k, eq: d => d === k }[kind];
    const sign = { le: '≤', gt: '>', eq: '=' }[kind];
    let n, edges, D, ok;
    for (let t = 0; t < 5000; t++) {
      n = U.rnd(5, 6);
      if (wantConnected) edges = Graph.randomConnected(n, U.rnd(0, 1));
      else {
        const perm = U.shuffle(U.range(n)), size = U.rnd(2, 3);
        const part = (from, m) => Graph.randomConnected(m, U.rnd(0, 1)).map(([a, b]) => [perm[from + a], perm[from + b]]);
        edges = [...part(0, size), ...part(size, n - size)];
      }
      if (new Set(edges.map(e => [...e].sort().join())).size !== edges.length) continue;
      D = Graph.dist(n, edges);
      ok = 0;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (cond(D[i][j])) ok++;
      if (ok >= 1 && ok <= 9) break;
    }
    edges = U.shuffle(edges);
    const incidence = U.chance(0.5);
    const lab = U.range(n).map(i => `v${i + 1}`), hl = edges.map((_, i) => `h${i + 1}`);
    const B = Graph.adj(n, edges), connected = !D[0].includes(Infinity);
    const comps = [];
    U.range(n).forEach(v => { if (!comps.flat().includes(v)) comps.push(U.range(n).filter(w => D[v][w] < Infinity)); });
    const all = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) all.push([i, j]);
    const key = ([i, j]) => `${i}-${j}`, name = s => { const [i, j] = s.split('-').map(Number); return `{${lab[i]}, ${lab[j]}}`; };
    const right = all.filter(([i, j]) => cond(D[i][j])).map(key);
    const eKeys = all.filter(([i, j]) => B[i][j]).map(key);
    const opts = all.map(p => ({ v: key(p), l: name(key(p)) }));
    const last = Graph.boolPowers(B).length;
    const rule = { le: `1 v B<sup>(${k})</sup>`, gt: `0 v B<sup>(${k})</sup> (patria sem aj dvojice z rôznych komponentov, lebo d = ∞)`, eq: `0 v B<sup>(${k - 1})</sup> a súčasne 1 v B<sup>(${k})</sup>` }[kind];
    const pw = Graph.boolPowers(B);
    return {
      title: 'Súvislosť a vzdialenosti',
      statement: `Graf G je zadaný maticou ${incidence ? 'incidencie A' : 'susednosti B'}. Bez kreslenia rozhodnite, či je súvislý, a nájdite všetky dvojice rôznych vrcholov, pre ktoré platí <b>d(vᵢ, vⱼ) ${U.esc(sign)} ${k}</b>.` +
        `<div class="center">${incidence ? 'A = ' + U.matrix(Blocks.incidence(n, edges), lab, hl) : 'B = ' + U.matrix(B, lab, lab)}</div>`,
      form: F.part('a) Hrany grafu', 1, F.chips('e', opts)) +
        F.part('b) Je graf súvislý?', 1, F.yesNo('s')) +
        F.part('c) Počet komponentov', 1, F.num('c')) +
        F.part(`d) Dvojice, pre ktoré platí d(vᵢ, vⱼ) ${U.esc(sign)} ${k}`, 2, F.chips('p', opts), 'Jedna chyba stojí 1 bod.'),
      check(root) {
        const e = read.chips(root, 'e'), s = read.one(root, 's'), c = read.num(root, 'c'), p = read.chips(root, 'p');
        markChips(root, 'e', eKeys); markChips(root, 's', [connected ? 'y' : 'n']); markChips(root, 'p', right);
        const diff = U.symDiff(p, right);
        return result([
          P('a) hrany', U.setEq(e, eKeys) ? 1 : 0, 1, U.list(e.map(name)), U.list(eKeys.map(name))),
          P('b) súvislosť', s === (connected ? 'y' : 'n') ? 1 : 0, 1, yn(s), YN(connected)),
          P('c) počet komponentov', c === comps.length ? 1 : 0, 1, c, comps.length),
          P('d) dvojice', diff === 0 ? 2 : diff === 1 && p.length ? 1 : 0, 2, U.list(p.map(name)), U.list(right.map(name)))
        ]);
      },
      solution: `<p><b>a)</b> ${incidence ? 'Každý stĺpec matice A má dve jednotky, ktoré ukazujú koncové vrcholy hrany: ' + edges.map(([a, b], i) => `${hl[i]} = ${name(key([a, b].sort((x, y) => x - y)))}`).join(', ') + '.' : 'Jednotky nad hlavnou diagonálou sú hrany: ' + eKeys.map(name).join(', ') + '.'}</p>` +
        (incidence ? Blocks.row(Blocks.mx(B, 'B', lab)) : '') +
        `<p><b>b)</b> B<sup>(1)</sup> = B + E, B<sup>(k)</sup> = B<sup>(k−1)</sup> · B<sup>(1)</sup> boolovsky. Červené jednotky v danej matici pribudli:</p>` + Blocks.powers(B, lab) +
        `<p>${connected ? `B<sup>(${last})</sup> má samé jednotky, preto je graf <b>súvislý</b>.` :
          (last > 1 && JSON.stringify(pw[last - 1]) === JSON.stringify(pw[last - 2]) ? `B<sup>(${last})</sup> = B<sup>(${last - 1})</sup>, ďalšie matice sa už nezmenia a sú v nich nuly.` : `B<sup>(${last})</sup> je B<sup>(n−1)</sup> a sú v nej nuly.`) + ' Graf <b>nie je súvislý</b>.'}</p>` +
        `<p><b>c)</b> Vrcholy s rovnakým riadkom v poslednej matici patria do jedného komponentu: ${comps.map(c => '{' + c.map(i => lab[i]).join(', ') + '}').join(', ')}. Počet komponentov je <b>${comps.length}</b>.</p>` +
        `<p><b>d)</b> Podmienka d ${U.esc(sign)} ${k} znamená: ${rule}.${k >= last && kind !== 'eq' || k > last ? ` Matice od B<sup>(${last})</sup> ďalej sú už rovnaké.` : ''} Vyhovujú: ${right.map(name).join(', ')}.</p>`
    };
  });

// =======================
// 15. POČET VRCHOLOV Z KOMPLEMENTU
// =======================
reg('complement', 'graph', 'Graf a jeho komplement',
  'Počet vrcholov z počtu hrán grafu a komplementu.', () => {
    const n = U.rnd(5, 14), total = n * (n - 1) / 2;
    const h = U.rnd(Math.ceil(total * 0.25), Math.floor(total * 0.75)), hc = total - h;
    return {
      title: 'Graf a jeho komplement',
      statement: `Graf G má <b>${h}</b> hrán a jeho komplement má <b>${hc}</b> hrán. Určte počet vrcholov grafu G.`,
      form: F.part('a) Koľko hrán má kompletný graf na týchto vrcholoch?', 1, F.num('t')) +
        F.part('b) Počet vrcholov grafu G', 3, F.num('n')) +
        F.part('c) Súčet stupňov všetkých vrcholov v G', 1, F.num('s')),
      check(root) {
        const t = read.num(root, 't'), x = read.num(root, 'n'), s = read.num(root, 's');
        return result([
          P('a) hrany kompletného grafu', t === total ? 1 : 0, 1, t, total),
          P('b) počet vrcholov', x === n ? 3 : 0, 3, x, n),
          P('c) súčet stupňov', s === 2 * h ? 1 : 0, 1, s, 2 * h)
        ]);
      },
      solution: `<p>G a jeho komplement majú rovnaké vrcholy a spolu tvoria kompletný graf Kₙ, ktorý má n(n − 1)/2 hrán.</p>` +
        `<p><b>a)</b> ${h} + ${hc} = <b>${total}</b></p>` +
        `<p><b>b)</b> n(n − 1)/2 = ${total}, teda n(n − 1) = ${2 * total} a n² − n − ${2 * total} = (n − ${n})(n + ${n - 1}) = 0. Záporné riešenie nemá zmysel, preto <b>n = ${n}</b>.</p>` +
        `<p><b>c)</b> Súčet stupňov je 2|H| = 2 · ${h} = <b>${2 * h}</b>.</p>`
    };
  });

// =======================
// 16. SUP A INF VIACERÝCH MNOŽÍN (ako úloha 1 v zápočte 2)
// =======================
reg('supinf', 'rel', 'Supremá a infimá viacerých množín',
  'Hasseho diagram, šesť sup a inf, je to zväz?', (opt) => {
    let A, PO, Q;
    const gen = () => {
      const n = U.pick([36, 72, 100, 196, 200, 225, 300, 441]);
      const all = U.range(n).map(i => i + 1).filter(d => n % d === 0);
      const inner = all.filter(d => d !== 1 && d !== n);
      for (let t = 0; t < 200; t++) {
        const keep = U.sample(inner, Math.min(inner.length, U.rnd(5, 7))).sort((a, b) => a - b);
        A = [1, ...keep, n];
        PO = Blocks.div(A);
        if (PO.covers.length < PO.n) continue;
        const sets = U.range(40).map(() => U.sample(A.slice(1, -1), U.rnd(2, 3)).sort((a, b) => a - b));
        const uniq = [...new Map(sets.map(x => [x.join(), x])).values()];
        if (uniq.length < 6) continue;
        Q = [...uniq.slice(0, 3).map(M => ['sup', M]), ...uniq.slice(3, 6).map(M => ['inf', M])];
        const res = Q.map(([k, M]) => { const r = Blocks.bounds(PO, M.map(x => A.indexOf(x))); return k === 'sup' ? r.sup : r.inf; });
        if (res.some(v => v < 0) || U.chance(0.2)) return;
      }
    };
    if (opt) { A = opt.A; PO = Blocks.div(A); Q = opt.q; } else gen();
    const L = PO.labels, ix = x => L.indexOf(String(x));
    const ans = Q.map(([k, M]) => { const r = Blocks.bounds(PO, M.map(ix)); return { k, M, r, v: k === 'sup' ? r.sup : r.inf }; });
    const name = v => v < 0 ? 'neexistuje' : L[v];
    const key = ([i, j]) => `${i}-${j}`, coverKeys = PO.covers.map(key);
    const bad = [];
    for (let i = 0; i < PO.n && bad.length < 2; i++) for (let j = i + 1; j < PO.n && bad.length < 2; j++) {
      if (PO.sup(i, j) < 0) bad.push(`${L[i]} a ${L[j]} nemajú spojenie`);
      else if (PO.inf(i, j) < 0) bad.push(`${L[i]} a ${L[j]} nemajú priesek`);
    }
    const qName = ({ k, M }) => `${k}{${M.join(', ')}}`;
    const opts = [...L.map((l, i) => ({ v: i, l })), { v: -1, l: 'neexistuje' }];
    return {
      title: 'Supremá a infimá',
      statement: `Nech ${fm('A = {' + L.join(', ') + '}')} je ČUM s reláciou deliteľnosti |. (a) Znázornite Hasseho diagram (A, |). (b) Určte ${ans.map(qName).join(', ')}. (c) Rozhodnite, či (A, |) je zväz. Svoje tvrdenie odôvodnite.`,
      form: F.part('a) Hasseho diagram', 1, F.chips('h', PO.comparable.map(p => ({ v: key(p), l: `${L[p[0]]} – ${L[p[1]]}` }))),
        'Vyber dvojice (dolný – horný), ktoré budú v diagrame spojené hranou.') +
        F.part('b) Supremá a infimá', 3, ans.map((a, i) => `<div class="crow"><span class="clabel">${qName(a)}:</span>${F.radio('q' + i, opts)}</div>`).join(''), 'Každé správne je za 0,5 boda.') +
        F.part('c) Je (A, |) zväz?', 1, F.yesNo('z')),
      check(root) {
        const h = read.chips(root, 'h');
        markChips(root, 'h', coverKeys);
        const okQ = ans.map((a, i) => { const v = read.one(root, 'q' + i); markChips(root, 'q' + i, [a.v]); return v !== null && Number(v) === a.v; });
        const z = read.one(root, 'z');
        markChips(root, 'z', [PO.isLattice ? 'y' : 'n']);
        return result([
          P('a) Hasseho diagram', U.setEq(h, coverKeys) ? 1 : 0, 1, `${h.length} hrán`, `${coverKeys.length} hrán`),
          P('b) sup a inf', okQ.filter(Boolean).length * 0.5, 3, `${okQ.filter(Boolean).length} zo 6 správne`, ans.map(a => `${qName(a)} = ${name(a.v)}`).join('; ')),
          P('c) zväz', z === (PO.isLattice ? 'y' : 'n') ? 1 : 0, 1, yn(z), YN(PO.isLattice))
        ]);
      },
      solution: `<p><b>(a)</b></p>${Draw.hasse(L, PO.level, PO.covers)}` +
        `<p><b>(b)</b> Horné ohraničenia sú spoločné násobky a dolné ohraničenia spoločné delitele, ale iba tie, ktoré ležia v A:</p>` +
        Blocks.table(['', 'ohraničenia v A', 'výsledok'], ans.map(a => [qName(a), `${a.k === 'sup' ? 'h' : 'd'}(M) = {${(a.k === 'sup' ? a.r.h : a.r.d).map(i => L[i]).join(', ')}}`, a.v < 0 ? '<b class="badtxt">neexistuje</b>' : `<b>${L[a.v]}</b>`])) +
        `<p>Ak má množina ohraničení dva neporovnateľné najmenšie (pri sup) alebo najväčšie (pri inf) prvky, výsledok neexistuje.</p>` +
        `<p><b>(c)</b> ${PO.isLattice ? 'Každá dvojica má spojenie aj priesek, preto (A, |) <b>je zväz</b>.' : `${bad.join(', ')}, preto (A, |) <b>nie je zväz</b>.`}</p>`
    };
  });

// =======================
// ROZDELENIE NA ZÁPOČTY
// zápočet 2 = od čiastočne usporiadaných množín po kostry, zvyšok je zápočet 1
// =======================
const ZP2_TASKS = new Set(['supinf', 'bounds', 'lattice', 'havel', 'matrix-dist', 'connected', 'spanning', 'tree-center', 'complement']);
Object.values(Tasks).forEach(t => { t.zp = ZP2_TASKS.has(t.id) ? 2 : 1; });

// =======================
// ZÁPOČTOVÉ TESTY (zp: 0 = cez celý semester)
// =======================
const EXAMS = {
  z1: {
    zp: 1,
    name: 'Zápočet 1',
    desc: 'Formula alebo boolovská funkcia, rezolučná metóda, binárna relácia (aj na ℕ, ℤ, ℝ).',
    time: 45,
    slots: [['entail', 'formula-type', 'boolean-min'], ['resolution', 'resolution', 'clauses-sat'], ['relation-props', 'relation-inf']]
  },
  z2a: {
    zp: 2,
    name: 'Zápočet 2 – skupina A',
    desc: 'Usporiadanie, Havlova veta a maticový algoritmus.',
    time: 50,
    slots: [['supinf', 'bounds', 'lattice'], ['havel'], ['matrix-dist']]
  },
  z2b: {
    zp: 2,
    name: 'Zápočet 2 – skupina B',
    desc: 'Usporiadanie, Havlova veta a počet kostier cez determinant.',
    time: 50,
    slots: [['supinf', 'bounds', 'lattice'], ['havel'], ['spanning']]
  },
  z2all: {
    zp: 2,
    name: 'Zápočet 2 – celý rozsah',
    desc: 'Tretí príklad je náhodný z grafov a stromov.',
    time: 50,
    slots: [['supinf', 'bounds', 'lattice'], ['havel'], ['matrix-dist', 'connected', 'spanning', 'tree-center', 'complement']]
  },
  mix: {
    zp: 0,
    name: 'Mix – všetko',
    desc: 'Po jednej úlohe z logiky, relácií a grafov.',
    time: 50,
    slots: [['formula-type', 'entail', 'cnf', 'resolution', 'clauses-sat', 'boolean-min'], ['relation-props', 'relation-inf', 'bounds', 'lattice'], ['havel', 'matrix-dist', 'connected', 'spanning', 'tree-center', 'complement']]
  }
};
