'use strict';

// Príklady z cvičení k zápočtu 1, doplnené do kapitol teórie.
(() => {
  const { resTable, resRun, kmap, table, sol, row } = Blocks;
  const f = s => fm(Logic.str(Logic.parse(s)));
  const system = list => fm('{' + list.map(s => Logic.str(Logic.parse(s))).join(', ') + '}');
  const clauses = list => Logic.dedupe(list.flatMap(s => Logic.toClauses(Logic.parse(s))));
  const add = (id, html) => { THEORY.find(t => t.id === id).html += html; };

  // tabuľka systému formúl, zvýraznené sú riadky, kde sú všetky formuly pravdivé
  function systemTable(list, alpha) {
    const S = list.map(Logic.parse), a = alpha && Logic.parse(alpha);
    const ok = v => S.every(x => Logic.ev(x, v));
    const cols = S.map(x => ({ h: Logic.str(x), fn: v => Logic.ev(x, v) }));
    if (a) cols.push({ h: 'α', main: true, fn: v => Logic.ev(a, v) });
    return Logic.table(Logic.varsOf(a ? [...S, a] : S), cols, v => ok(v) ? 'hl' : '', (c, v, val) => c.main && ok(v) && !val ? 'bad' : '');
  }

  // ---------- pravdivostné tabuľky ----------
  const taut = '(x => (y => z)) => ((x => y) => (x => z))';
  const contr = '((x & y) | (!x & !y)) <=> ((!x | !y) & (x | y))';
  const un = ['x & y', 'y => z', 'x <=> !y', 'x | z'];
  const sa = ['(x & y) => !y', 'x | (!y <=> z)', '!x | z'];
  add('semantika', `
<h3>Príklady z cvičení</h3>
<p><b>a)</b> ${f(taut)}</p>
${sol(Logic.fullTable(Logic.parse(taut)) + '<p>V poslednom stĺpci sú samé 1, je to <b>tautológia</b>.</p>')}
<p><b>b)</b> ${f(contr)}</p>
${sol(Logic.fullTable(Logic.parse(contr)) + '<p>V poslednom stĺpci sú samé 0, je to <b>kontradikcia</b>.</p>')}
<p><b>c)</b> Je splniteľná množina M = ${system(sa)}?</p>
${sol(systemTable(sa) + '<p>V zvýraznených riadkoch sú pravdivé všetky formuly naraz, M je <b>splniteľná</b>. Stačí nájsť jeden taký riadok.</p>')}
<p><b>d)</b> Je splniteľná množina M = ${system(un)}?</p>
${sol(systemTable(un) + '<p>V žiadnom riadku nie sú pravdivé všetky formuly naraz, M je <b>nesplniteľná</b>.</p>')}`);

  // ---------- vyplývanie ----------
  const e1 = ['p | !q', 'p => q'], e2 = ['x => (y & z)', 'x <=> y', '!x | (y => z)'];
  add('vyplyvanie', `
<h3>Príklady z cvičení</h3>
<p><b>a)</b> M = ${system(e1)}, α: ${f('p <=> q')}. Platí M ⊨ α?</p>
${sol(systemTable(e1, 'p <=> q') + '<p>V každom zvýraznenom riadku je α = 1, preto <b>M ⊨ α platí</b>.</p>')}
<p><b>b)</b> M = ${system(e2)}, α: ${f('!x & !y')}. Platí M ⊨ α?</p>
${sol(systemTable(e2, '!x & !y') + '<p>Pre x = y = z = 1 sú všetky formuly z M pravdivé, ale α = 0. Preto <b>M ⊨ α neplatí</b>.</p>')}`);

  // ---------- Karnaughova mapa ----------
  const K = (label, bits, text) => `<p><b>${label}</b></p>${sol(kmap(bits) + text)}`;
  add('kt', `
<h3>Karnaughova mapa ako na cvičení</h3>
<p>Čiary nad mapou a vedľa nej ukazujú, kde je y = 1, z = 1 a x = 1. Malé čísla v políčkach sú hodnoty xyz. Pomôcka: <b>„a“ je ∧, „alebo“ je ∨</b>.</p>
<ul><li><b>MDT:</b> krúžkuj jednotky. V skupine nechaj premenné, ktoré sa nemenia: hodnotu 1 bez negácie, hodnotu 0 s negáciou. Spoj ich ∧ a skupiny spoj ∨.</li>
<li><b>MKT:</b> krúžkuj nuly a hodnoty píš <b>opačne</b>: 0 bez negácie, 1 s negáciou. Spoj ich ∨ a skupiny spoj ∧.</li></ul>
${K('1. f = 1 pre 011, 100, 110, 111', '00011011',
    `<p>Úpravou NDT: ${fm('[(y ∧ z) ∧ (¬x ∨ x)] ∨ [(x ∧ ¬z) ∧ (¬y ∨ y)]')}</p><p><b>MDT:</b> ${fm('(y ∧ z) ∨ (x ∧ ¬z)')}<br><b>MKT:</b> ${fm('(x ∨ z) ∧ (y ∨ ¬z)')}</p>`)}
${K('2. g = 1 pre 001, 011, 101', '01010100',
    `<p><b>MDT:</b> ${fm('(¬x ∧ z) ∨ (¬y ∧ z)')}<br><b>MKT:</b> ${fm('z ∧ (¬x ∨ ¬y)')}</p>`)}
${K('3. NDT je (¬x ∧ ¬y ∧ ¬z) ∨ (¬x ∧ y ∧ ¬z) ∨ (x ∧ y ∧ ¬z) ∨ (¬x ∧ ¬y ∧ z)', '11100010',
    `<p>f = 1 pre 000, 010, 110, 001. Skupina 000 a 001 ide cez okraj mapy.</p><p><b>MDT:</b> ${fm('(¬x ∧ ¬y) ∨ (y ∧ ¬z)')}<br><b>MKT:</b> ${fm('(¬y ∨ ¬z) ∧ (¬x ∨ y)')}</p>`)}
${K('4. NKT je (x ∨ ¬y ∨ z) ∧ (x ∨ ¬y ∨ ¬z) ∧ (¬x ∨ ¬y ∨ ¬z)', '11001110',
    `<p>f = 0 pre 010, 011, 111.</p><p><b>MDT:</b> ${fm('¬y ∨ (x ∧ ¬z)')}<br><b>MKT:</b> ${fm('(x ∨ ¬y) ∧ (¬y ∨ ¬z)')}</p>`)}`);

  // ---------- rezolúcia ----------
  const r1 = ['x | y', '!z | t', '!x | t', '!y | z', '!t'];
  const r2 = ['x => y', 'y => (!x | z)', '(!t & !z) => x', 't => x', '!z'];
  add('rezolucia', `
<h3>Tabuľka ako na cvičení</h3>
<ol><li>Do stĺpcov napíš klauzuly, do riadkov postupne premenné.</li>
<li>V riadku premennej p napíš <b>1</b> pod klauzuly s p a <b>0</b> pod klauzuly s ¬p.</li>
<li>Skombinuj <b>každú jednotku s každou nulou</b>. Nové klauzuly pridaj vpravo. Tautológiu označ T a ďalej ju nepouži.</li>
<li>Použité klauzuly majú v ďalších riadkoch <b>×</b>.</li>
<li>Ak vyjde <b>F</b>, systém je nesplniteľný. Ak sa klauzuly minú a F nevyšlo, je splniteľný a ohodnotenie dopočítaš <b>odzadu</b>.</li></ol>
<p>Poradie premenných si môžeš zvoliť. Začni tou, pri ktorej vznikne najmenej nových klauzúl.</p>
<p><b>a)</b> Je splniteľná množina M = ${system(r1)}?</p>
${sol(resTable(clauses(r1), ['x', 'z', 't', 'y']))}
<p><b>b)</b> Je splniteľná množina M = ${system(r2)}?</p>
${sol('<p>Najprv klauzuly:</p><ul>' + r2.map(s => `<li>${fm(Logic.cnfSteps(Logic.parse(s)).join('  |=|  '))}</li>`).join('') + '</ul>' + resTable(clauses(r2), ['x', 'z', 'y', 't']))}`);

  // ---------- relácie na nekonečnej množine ----------
  add('relacie', `
<h3>Relácia na nekonečnej množine (z cvičení)</h3>
<p>Vlastnosť, ktorá platí, dokáž všeobecne. Vlastnosť, ktorá neplatí, vyvráť <b>jedným kontrapríkladom (KP)</b>.</p>
<p><b>Na ℝ: a R b ⇔ a ≤ b + 2</b></p>
<div class="bl-work"><ul>
<li><b>R: je reflexívna.</b> a ≤ a + 2, teda 0 ≤ 2, platí vždy.</li>
<li><b>S: nie je symetrická.</b> KP: a = 13, b = 16. Platí 13 ≤ 18, ale neplatí 16 ≤ 15.</li>
<li><b>AS: nie je antisymetrická.</b> KP: a = 5, b = 6. Platí 5 ≤ 8 aj 6 ≤ 7, ale 5 ≠ 6.</li>
<li><b>T: nie je tranzitívna.</b> KP: a = 4, b = 3, c = 1. Platí 4 ≤ 5 aj 3 ≤ 3, ale neplatí 4 ≤ 3.</li></ul></div>
${table(['relácia', 'R', 'S', 'AS', 'T', 'typ'], [
    ['na ℤ: a ≡ b (mod 6)', 'áno', 'áno', 'nie, KP 13 a 55', 'áno', 'ekvivalencia'],
    ['na ℕ: a + b je párne', 'áno', 'áno', 'nie, KP 2 a 4', 'áno', 'ekvivalencia'],
    ['na ℕ: a | b', 'áno', 'nie, KP 2 a 4', 'áno', 'áno', 'čiastočné usporiadanie'],
    ['na ℤ: a | b', 'áno', 'nie, KP 2 a 4', 'nie, KP 2 a −2', 'áno', 'ani jedno']])}
<p><b>Antisymetria deliteľnosti na ℕ:</b> ak x | y a y | x, potom y = x · q₁ a x = y · q₂, teda x = x · q₁ · q₂. Pre kladné čísla je q₁ · q₂ = 1, preto q₁ = q₂ = 1 a x = y. Na ℤ môže byť aj q₁ = q₂ = −1, preto tam antisymetria neplatí.</p>
<p><b>Pozor na zápis:</b> a | b čítaj „a delí b“, teda b = a · q pre nejaké celé q. Nie je to zlomok.</p>
<p><b>Zvyšok záporného čísla</b> nikdy nie je záporný: −52 = 10 · (−6) + 8, zvyšok je <b>8</b>. −99 = 7 · (−15) + 6, zvyšok je <b>6</b>.</p>`);

  // ---------- úloha zo zápočtu 1 ----------
  const z = ['p | q | r', 'p => (s | t)', '!(s & !t)', '!t & !q', '!p | !r'];
  THEORY.push({
    id: 'chyba1', zp: 1, topic: 'logic', title: 'Chyby zo zápočtu 1',
    practice: ['clauses-sat', 'resolution'],
    html: `
<p>Túto úlohu ste po prvom zápočte rozobrali na cvičení 18. 11. Skús ju najprv vyriešiť na papieri.</p>
<p>Je splniteľný systém ${system(z)}?</p>
${sol('<p><b>1. Prepis na klauzuly:</b></p><ul>' + z.map(s => `<li>${fm(Logic.cnfSteps(Logic.parse(s)).join('  |=|  '))}</li>`).join('') + '</ul><p><b>2. Tabuľka:</b></p>' +
      resTable(clauses(z), ['t', 'q', 's', 'r', 'p']))}
<div class="bl-trap"><p><b>Na čo si dať pozor:</b> ¬t ∧ ¬q sú <b>dve</b> klauzuly. ¬(s ∧ ¬t) sa zmení na ¬s ∨ t. Klauzula p ∨ ¬p je tautológia T, nie F. Ak F nevyjde, nezabudni dopočítať ohodnotenie.</p></div>`
  });
})();
