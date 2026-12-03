'use strict';

// Materiál na zápočet 2 (prednášky 3 až 6 a cvičenia).
// Diagramy, matice a postupy sa počítajú z dát cez Blocks.
THEORY.push(...(() => {
  const { div, fam, table, row, sol, mx, hasse, graph, infoTable, pairs, compl, havel, powers, dist, lap, incidence } = Blocks;
  const go = (id, label) => `<button type="button" class="bl-link" onclick="openTheory('${id}')">${label}</button>`;

  const ex1=div([1,2,3,4,6,8,9,12,18]),non=div([1,2,3,12,18,36]);
  const z=fam(['','a','c','bd','ac','abd','abcd']);
  const d12=div([1,2,3,4,6,12]),d30=div([1,2,3,5,6,10,15,30]);
  const mA=div([1,2,3,4,6,12,18,36]),mB=fam(['','a','b','ab','c','d','abcd']);
  const N5=Poset.make(['x','v','u','y','z'],(i,j)=>i===j||i===0||j===4||(i===1&&j===2));
  const M5=Poset.make(['p','s','t','q','r'],(i,j)=>i===j||i===0||j===4);
  const hz=havel([2,6,6,5,3,3,3],true),hz5=havel([2,6,6,5,5,3,3]),hl=havel([4,3,2,3,5,2,4,1],true),hb=havel([5,2,4,5,1,2,5]);
  const withK=(s,k)=>havel(s.map(x=>x??k),true);
  const sA=[6,5,null,4,3,2,2],sB=[5,4,null,3,2,2];
  const lec=dist(6,[[0,3],[1,3],[1,4],[1,5],[2,4],[2,5],[4,5]]);
  const z05=dist(6,[[0,1],[1,2],[1,4],[2,3],[3,4],[3,5]]);
  const tA=dist(7,[[0,1],[0,2],[1,3],[2,3],[3,4],[4,5],[4,6],[5,6]]);
  const eK=[[0,1],[0,2],[1,2],[1,3],[2,3]],eL=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3],[2,4],[3,4]],eB=[[0,1],[1,2],[2,3],[3,4],[0,4],[1,4]];
  const k4=lap(4,eK),l5=lap(5,eL),tB=lap(5,eB);
  const M43=[[3,-1,0],[-1,3,0],[-1,-1,-1]],M44=[[3,-1,-1],[-1,3,-1],[-1,-1,4]],M11=[[2,-1,0],[-1,2,-1],[0,-1,3]],M14=[[0,2,-1],[0,-1,2],[-1,0,-1]];
  const abc=[...'abcde'];
  const tree=[[0,1],[1,2],[2,3],[3,4],[4,5],[2,6],[3,7]],tc=Graph.treeCenter(8,tree);

  // príklady z cvičení
  const sC = [5, 4, 3, null, 2, 1];
  const cv1 = fam(['a', 'bc', 'de', 'ab', 'abd', 'abc', 'adef', 'abdef']);
  const cv2 = dist(7, [[0, 1], [1, 2], [1, 4], [2, 3], [4, 5], [5, 6]]);
  const cv3L = ['v1', 'v2', 'v3', 'v4', 'v5', 'v6'];
  const cv3B = Graph.adj(6, [[0, 2], [0, 3], [1, 5], [2, 3], [2, 4], [3, 4]]);
  const cv4E = [[0, 1], [0, 3], [2, 4], [2, 3], [1, 2]];
  const cv4 = dist(5, cv4E);

  return [
    {
      id: 'plan2', zp: 2, topic: 'prep2', title: 'Čo bude na zápočte 2',
      practice: [],
      html: `
<p><b>Rozsah od učiteľky:</b> od čiastočne usporiadaných množín po kostry, 3 príklady.</p>
${table(['Príklad', 'Čo sa čaká', 'Odkiaľ to vieme'], [
  [go('p1', '1'), 'Hasseho diagram, význačné prvky, sup a inf, zväz, komplementy', 'Rozsah, tip aj vzor Z-05'],
  [go('p2', '2'), 'Havlova veta aj s nakreslením grafu', 'Rozsah, tip aj vzor Z-05'],
  [go('p3a', '3 A'), 'Vzdialenosti maticovým algoritmom', 'Rozsah, tip, vzor Z-05 aj cvičenie 25. 11.'],
  [go('p3b', '3 B'), 'Počet kostier cez determinant', 'Rozsah a tip'],
  [go('vzor-opak', 'vzor'), 'Vzorová písomka pre opakujúcich so všetkými typmi úloh', 'Oficiálny vzor'],
  [go('p4', 'ostatné'), 'Stromy, kostry, matica incidencie, komplement grafu, pojmy', 'Rozsah a cvičenia']])}
<p class="muted">Tip a rozdelenie na skupiny A a B sú možno od iného učiteľa a nemusia platiť. Nauč sa obe verzie tretieho príkladu. Vzor Z-05 bol na 50 minút, 3 × 5 bodov. Na zápočet treba spolu z oboch písomiek aspoň 16 z 30 bodov.</p>
<h3>Odporúčaný postup</h3>
<ol><li>Prejdi kapitoly 1, 2, 3 A a 3 B.</li><li>Z každej si v Precvičovaní vyrieš pár príkladov na papier.</li><li>Sprav ${go('testA', 'skúšobný test A')} a ${go('testB', 'skúšobný test B')} na čas.</li><li>Potom skúšaj náhodné testy na úvodnej obrazovke.</li><li>Pred písomkou si prečítaj ${go('opakovanie', 'opakovanie')}.</li></ol>
<div class="bl-trap"><p>Každé tvrdenie zdôvodni, aj keď odpoveď znie „nie“. Farbenie, eulerovské, hamiltonovské a planárne grafy ani digrafy do tohto rozsahu nepatria.</p></div>`
    },
    {
      id: 'p1', zp: 2, topic: 'rel', title: 'Hasseho diagram, sup, inf a zväz',
      practice: ['bounds', 'lattice'],
      html: `
<p><b>Čiastočne usporiadaná množina</b> (ČUM) je neprázdna množina s reláciou, ktorá je <b>reflexívna, antisymetrická a tranzitívna</b>. V príkladoch to býva ⊆ (podmnožina) alebo | (deliteľnosť).</p>
<h3>Ako nakresliť Hasseho diagram</h3>
<ol><li>Najmenšie prvky daj dole, väčšie vyššie.</li><li>Prvky a, b spoj hranou, iba ak <b>b pokrýva a</b>: a je v relácii s b a nič medzi nimi neleží.</li><li>Slučky ani skratky nekresli. Ak je v diagrame 2 – 4 – 8, hranu 2 – 8 nekresli.</li></ol>
<div class="bl-trap"><p><b>Z cvičenia:</b> čiary kresli presne <b>od bodky po bodku</b>. A vždy si pozri, aká je relácia. Tá istá množina D₆ = {1, 2, 3, 6} má pri | iný diagram ako pri ≤:</p></div>
${row(hasse(div([1, 2, 3, 6]), [[90, 0], [140, 1], [40, 1], [90, 2]], '(D₆, |)'), hasse(Poset.make(['1', '2', '3', '6'], (i, j) => i <= j), [[60, 0], [60, 1], [60, 2], [60, 3]], '(D₆, ≤) je lineárne usporiadaná'))}
<h3>Pojmy, ktoré sa pletú</h3>
${table(['Pojem','Význam','Kde ho hľadať'],[
['minimálny prvok M','v M pod ním nič nie je, môže ich byť viac','iba v M'],
['najmenší prvok M','je pod <b>všetkými</b> prvkami M, najviac jeden','iba v M'],
['maximálny prvok M','v M nad ním nič nie je, môže ich byť viac','iba v M'],
['najväčší prvok M','je nad <b>všetkými</b> prvkami M, najviac jeden','iba v M'],
['h(M), horné ohraničenia','prvky, ktoré sú nad všetkými prvkami M','v celej A'],
['sup M','<b>najmenší</b> prvok množiny h(M)','v celej A, nemusí byť v M'],
['d(M), dolné ohraničenia','prvky, ktoré sú pod všetkými prvkami M','v celej A'],
['inf M','<b>najväčší</b> prvok množiny d(M)','v celej A, nemusí byť v M']])}
<p>Pri najmenšom a najväčšom prvku aj pri ohraničeniach sa do „pod“ a „nad“ počíta aj samotný prvok. Prvok z M preto môže byť aj ohraničením M.</p>
<h3>Riešený príklad: deliteľnosť</h3>
<p>A = {1, 2, 3, 4, 6, 8, 9, 12, 18} s reláciou |. Nakresli diagram, nájdi význačné prvky A a pre dané množiny M urči sup a inf.</p>
<div class="bl-work">${row(hasse(ex1,[[150,0],[90,1],[210,1],[50,2],[150,2],[50,3],[250,2],[120,3],[210,3]]))}
<p><b>Celá A:</b> najmenší (a jediný minimálny) prvok je 1. Maximálne prvky sú 8, 12 a 18. Najväčší prvok neexistuje, lebo maximálnych prvkov je viac.</p>
${infoTable(ex1,[['2','3'],['4','6'],['2','4','6'],['8','12']])}
<p><b>Nie je to zväz</b>, lebo napríklad 8 a 12 nemajú spojenie: h({8, 12}) = ∅.</p></div>
<h3>Príklad z cvičenia: význačné prvky pri ⊆</h3>
<p>A = {{a}, {b,c}, {a,b}, {a,b,d}, {a,b,c}, {d,e}, {a,d,e,f}, {a,b,d,e,f}} s reláciou ⊆.</p>
<div class="bl-work">${row(hasse(cv1, [[60, 0], [160, 0], [290, 0], [60, 1], [60, 2], [160, 2], [290, 1], [210, 3]]))}
<ul><li><b>Minimálne prvky:</b> {a}, {b,c}, {d,e}. Najmenší prvok preto <b>neexistuje</b>.</li><li><b>Maximálne prvky:</b> {a,b,c}, {a,b,d,e,f}. Najväčší prvok preto <b>neexistuje</b>.</li></ul>
<p class="muted">Keby posledná množina bola {a,b,c,d,e,f}, obsahovala by všetky ostatné a bola by najväčším prvkom.</p></div>
<h3>Keď horné ohraničenia existujú, ale supremum nie</h3>
<p>A = {1, 2, 3, 12, 18, 36} s reláciou |.</p>
<div class="bl-work">${row(hasse(non,[[100,0],[50,1],[150,1],[50,2],[150,2],[100,3]]))}
<p>h({2, 3}) = {12, 18, 36}. Minimálne prvky tejto množiny sú 12 a 18 a sú neporovnateľné. Najmenší prvok teda nemá, takže <b>sup{2, 3} neexistuje</b> a A nie je zväz. Číslo 6 nepomôže, lebo nepatrí do A.</p></div>
<h3>Zväz a komplementy</h3>
<ul><li><b>Zväz:</b> každé dva prvky majú spojenie (sup) aj priesek (inf). Spojenie tu značíme ∨ a priesek ∧, v prednáške sú pri nich bodky.</li>
<li><b>V dôkaze rozpíš neporovnateľné dvojice.</b> Pri porovnateľných stačí veta: ak je x pod y, potom x ∨ y = y a x ∧ y = x.</li>
<li><b>Komplement</b> x′ prvku x: x ∧ x′ = 0 (najmenší prvok) a <b>súčasne</b> x ∨ x′ = I (najväčší prvok).</li>
<li><b>Komplementárny zväz:</b> každý prvok má aspoň jeden komplement.</li>
<li><b>Distributívny zväz:</b> pre všetky x, y, z platí x ∧ (y ∨ z) = (x ∧ y) ∨ (x ∧ z) aj x ∨ (y ∧ z) = (x ∨ y) ∧ (x ∨ z). Platí to práve vtedy, keď neobsahuje <b>podzväz</b> izomorfný s N₅ alebo M₅.</li>
<li><b>Boolovský zväz</b> je distributívny aj komplementárny. Každý prvok v ňom má práve jeden komplement.</li></ul>
${row(hasse(N5,[[90,0],[40,1],[40,2],[140,1.5],[90,3]],'N₅'),hasse(M5,[[90,0],[35,1],[90,1],[145,1],[90,2]],'M₅'))}
<p>Podzväz musí mať <b>rovnaké spojenia a prieseky</b> ako celý zväz. Nestačí, že sa časť diagramu podobá na N₅ alebo M₅.</p>
<h3>Riešený príklad: úloha 1 zo Z-05</h3>
<p>A = {∅, {a}, {c}, {b,d}, {a,c}, {a,b,d}, {a,b,c,d}} s reláciou ⊆. Nakresli diagram, dokáž, že ide o zväz, a urči komplementy.</p>
<div class="bl-work">${row(hasse(z,[[160,0],[160,1],[60,1],[260,1],[100,2],[220,2],[160,3]]))}
<p><b>Dôkaz, že je to zväz.</b> Ak je x ⊆ y, potom x ∨ y = y a x ∧ y = x. Pre neporovnateľné dvojice platí:</p>${pairs(z)}
<p>Každá dvojica má spojenie aj priesek, teda (A, ⊆) <b>je zväz</b>.</p>
<p><b>Komplementy</b> (0 = ∅, I = {a,b,c,d}):</p>${compl(z)}
<p>Prvok {a} má prázdny priesek iba s ∅, {c} a {b,d}. Spojenia sú postupne {a}, {a,c} a {a,b,d}, ani jedno nie je I. Prvok {a} nemá komplement, preto zväz <b>nie je komplementárny</b>.</p>
<p><b>Navyše:</b> zväz nie je distributívny. Pre x = {a,b,d}, y = {b,d}, z = {c} je x ∧ (y ∨ z) = {a,b,d} ∧ I = {a,b,d}, ale (x ∧ y) ∨ (x ∧ z) = {b,d} ∨ ∅ = {b,d}.</p></div>
<div class="bl-trap"><p><b>Pozor:</b> pri ⊆ nie je spojenie vždy zjednotenie. {c} ∪ {b,d} = {b,c,d}, ale táto množina nie je v A. Jediné spoločné horné ohraničenie je {a,b,c,d}, preto je spojením práve ono. Podobne pri | nemusí byť spojenie najmenší spoločný násobok ani priesek najväčší spoločný deliteľ, ak tieto čísla nie sú v A.</p></div>
<h3>Dva zväzy na porovnanie</h3>
${row(hasse(d12,[[100,0],[60,1],[150,1],[40,2],[125,2],[85,3]],'Delitele 12: distributívny, ale nie komplementárny (2 a 6 nemajú komplement)'),hasse(d30,[[120,0],[40,1],[120,1],[200,1],[40,2],[120,2],[200,2],[120,3]],'Delitele 30: boolovský zväz, komplement čísla x je 30/x'))}`
    },
    {
      id: 'p2', zp: 2, topic: 'graph', title: 'Havlova veta a nakreslenie grafu',
      practice: ['havel'],
      html: `
<p>Postupnosť je <b>grafová</b>, ak existuje graf, ktorého vrcholy majú presne tieto stupne.</p>
<h3>Postup</h3>
<ol><li>Over, že <b>súčet je párny</b> (súčet stupňov = 2|H|) a že najväčšie číslo je najviac n − 1.</li><li>Zoraď čísla od najväčšieho.</li><li>Prvé číslo s₁ škrtni a od <b>nasledujúcich s₁ čísel</b> odčítaj 1.</li><li><b>Znova zoraď</b> a opakuj.</li><li>Samé nuly znamenajú, že postupnosť je grafová. Ak vyjde záporné číslo alebo nie je dosť čísel na odčítanie, grafová nie je.</li></ol>
<p>Párny súčet sám nestačí. Postupnosť 5, 2, 4, 5, 1, 2, 5 z tabule má súčet 24, a predsa nie je grafová:</p>
<div class="bl-work">${hb.html}<p class="muted">Modré číslo škrtáme, od červených odčítame 1. Každý riadok je už znova zoradený.</p></div>
<h3>Ako podľa toho nakresliť graf</h3>
<p>Označ vrcholy písmenami a <b>písmeno nechaj pri svojom čísle aj po preusporiadaní</b>. Keď škrtneš vrchol, spoj ho hranou s vrcholmi, od ktorých odčítavaš 1. Na konci skontroluj stupne.</p>
<h3>Riešený príklad: úloha 2 zo Z-05</h3>
<p>Pre ktoré k je postupnosť 2, 6, 6, 5, k, 3, 3 grafová?</p>
<div class="bl-work"><ol><li>Postupnosť má 7 členov, preto 0 ≤ k ≤ 6.</li><li>Súčet je 25 + k a musí byť párny, preto k ∈ {1, 3, 5}.</li><li>Dva vrcholy stupňa 6 sú spojené so všetkými ostatnými. Každý ďalší vrchol má preto stupeň aspoň 2, takže <b>k = 1 nevyhovuje</b>.</li></ol>
<p><b>k = 5:</b></p>${hz5.html}<p><b>k = 3:</b></p>${hz.html}<p><b>Vyhovuje iba k = 3.</b> Graf nakreslíme po krokoch, nové hrany sú červené:</p>${row(...hz.steps)}
<p><b>Kontrola:</b> stupne A až G sú 6, 6, 5, 3, 3, 3, 2. Súčet je 28, teda graf má 14 hrán.</p></div>
<h3>Príklad z cvičenia</h3>
<p>Pre ktoré k je postupnosť 5, 4, 3, k, 2, 1 grafová?</p>
${sol(`<p>Vrcholov je 6, preto k ≤ 5. Súčet 15 + k musí byť párny, preto k ∈ {1, 3, 5}.</p><p><b>k = 1:</b></p>${withK(sC, 1).html}<p><b>k = 5:</b></p>${withK(sC, 5).html}<p><b>k = 3:</b></p>${withK(sC, 3).html}<p><b>Vyhovuje iba k = 3.</b></p>` + row(withK(sC, 3).final('k = 3, 9 hrán')))}
<h3>Príklad z prednášky</h3>
<p>Je postupnosť 4, 3, 2, 3, 5, 2, 4, 1 grafová? Ak áno, nakresli graf.</p>
${sol(hl.html+row(hl.final('Písmeno je vrchol, číslo jeho stupeň. Graf má '+hl.E.length+' hrán.'))+'<p class="muted">Tvoj graf môže vyzerať inak. Dôležité je, aby sedeli všetky stupne, nemal slučky a medzi dvoma vrcholmi bola najviac jedna hrana.</p>')}
<div class="bl-trap"><p><b>Časté chyby:</b> zabudnuté preusporiadanie, odčítanie od nesprávneho počtu čísel a chýbajúce zdôvodnenie pri k, ktoré nevyhovuje. Ak vyhovuje viac hodnôt k, nakresli graf pre každú z nich.</p></div>`
    },
    {
      id: 'p3a', zp: 2, topic: 'graph', title: 'Vzdialenosti maticovým algoritmom',
      practice: ['matrix-dist', 'connected'],
      html: `
<h3>Postup</h3>
<ol><li>B<sup>(1)</sup> je matica susednosti B, v ktorej na <b>hlavnú diagonálu dáš jednotky</b>.</li><li>B<sup>(2)</sup> = B<sup>(1)</sup> · B<sup>(1)</sup>, B<sup>(3)</sup> = B<sup>(2)</sup> · B<sup>(1)</sup> a tak ďalej. Počítaj <b>boolovsky: 1 + 1 = 1</b>.</li><li>Jednotka na mieste (i, j) v B<sup>(k)</sup> znamená <b>d(vᵢ, vⱼ) ≤ k</b>.</li><li>Vzdialenosť dvoch rôznych vrcholov je číslo <b>prvej</b> matice, v ktorej sa na ich mieste objaví jednotka.</li></ol>
${table(['Hľadáš','Kde to nájdeš'],[
['vzdialenosť presne 3','v B<sup>(2)</sup> je 0 a v B<sup>(3)</sup> je 1'],
['vzdialenosť väčšia ako 3','v B<sup>(3)</sup> je stále 0'],
['excentricitu vrchola','prvé k, pri ktorom má jeho riadok samé jednotky'],
['polomer r(G)','najmenšia excentricita'],
['priemer P(G)','najväčšia excentricita'],
['stred','všetky vrcholy s excentricitou r(G)']])}
<p><b>Rýchly výpočet riadka:</b> v riadku vrchola vᵢ v matici B<sup>(1)</sup> nájdi jednotky. Označujú vᵢ a jeho susedov. Zober ich riadky z <b>predchádzajúcej</b> matice a spoj ich: kde má aspoň jeden jednotku, napíš 1. Všetky matice sú symetrické, čo je dobrá kontrola.</p>
<h3>Riešený príklad z prednášky</h3>
<div class="bl-work">${row(mx(lec.B,'B',lec.lab))}
<p><b>Ukážka pre riadok v1:</b> v B<sup>(1)</sup> má jednotky v stĺpcoch v1 a v4, preto spájame riadky v1 a v4.</p>
<p class="bl-m">do B<sup>(2)</sup>: 100100 a 110100 → <b>110100</b><br>do B<sup>(3)</sup>: 110100 a 110111 → <b>110111</b></p>
${lec.mats}<p class="muted">Červené jednotky v danej matici pribudli.</p>
${lec.res}</div>
<h3>Úloha 3 zo Z-05</h3>
<p>Bez kreslenia nájdi dvojice so vzdialenosťou presne 3 a väčšou ako 3, polomer a stred grafu.</p>
${mx(z05.B,'B',z05.lab)}
${sol(z05.mats+z05.res)}
<h3>Prepis podmienok na matice (z cvičenia)</h3>
${table(['Podmienka', 'Čo hľadáš v maticiach'], [
  ['d(vᵢ, vⱼ) ≤ k', '1 v B<sup>(k)</sup>'],
  ['d(vᵢ, vⱼ) &gt; k', '0 v B<sup>(k)</sup>'],
  ['d(vᵢ, vⱼ) &lt; k', 'to isté ako d ≤ k − 1, teda 1 v B<sup>(k−1)</sup>'],
  ['d(vᵢ, vⱼ) ≥ k', 'to isté ako d &gt; k − 1, teda 0 v B<sup>(k−1)</sup>'],
  ['d(vᵢ, vⱼ) = k', '0 v B<sup>(k−1)</sup> a súčasne 1 v B<sup>(k)</sup>']])}
<p class="muted">Pre rôzne vrcholy a k ≥ 2. Pri k = 1 stačí pozrieť hrany. Ak medzi vrcholmi nie je cesta, vzdialenosť je ∞.</p>
<h3>Príklad z cvičenia (25. 11.)</h3>
<p>Graf má maticu B<sup>(1)</sup>, ktorá je prvá v riešení. Jeho hrany sú v1v2, v2v3, v2v5, v3v4, v5v6, v6v7. Urči dvojice s d &gt; 3, s d &gt; 2 a s d = 4.</p>
${sol(cv2.mats + `<ul><li>d &gt; 3 (pre všetky ostatné dvojice platí d ≤ 3): ${cv2.pr(x => x > 3)}</li><li>d &gt; 2: ${cv2.pr(x => x > 2)}</li><li>d = 4: ${cv2.pr(x => x === 4)}</li></ul><p>B<sup>(5)</sup> má samé jednotky, preto je graf <b>súvislý</b>.</p>`)}
<h3>Je graf súvislý? (bez kreslenia)</h3>
<p>Počítaj B<sup>(2)</sup>, B<sup>(3)</sup>… Keď vyjdú samé jednotky, graf je súvislý. Keď vyjdú <b>dve rovnaké matice po sebe a je v nich nula</b>, ďalšie sa už nezmenia a graf súvislý <b>nie je</b>.</p>
<div class="bl-work">${row(mx(cv3B, 'B', cv3L)) + powers(cv3B, cv3L)}
<p>B<sup>(3)</sup> = B<sup>(2)</sup> a sú v nej nuly, preto graf <b>nie je súvislý</b>. Rovnaké riadky patria do rovnakého komponentu: {v1, v3, v4, v5} a {v2, v6}.</p></div>
<h3>Graf zadaný maticou incidencie (z cvičenia)</h3>
<p>Každý <b>stĺpec</b> matice A je jedna hrana a jeho dve jednotky ukazujú jej koncové vrcholy. Z hrán zostav B a pokračuj rovnako.</p>
<div class="bl-work">${row(mx(incidence(5, cv4E), 'A', cv4.lab), mx(cv4.B, 'B', cv4.lab))}
<p>Hrany: h1 = v1v2, h2 = v1v4, h3 = v3v5, h4 = v3v4, h5 = v2v3.</p>${cv4.mats}${cv4.eccT}</div>
<div class="bl-trap"><p><b>Pozor:</b> bez jednotiek na diagonále by mocniny matice B hovorili o sledoch dĺžky presne k, nie o vzdialenosti najviac k. Ak ani B<sup>(n−1)</sup> nemá samé jednotky, graf nie je súvislý.</p></div>`
    },
    {
      id: 'p3b', zp: 2, topic: 'graph', title: 'Počet kostier cez determinant',
      practice: ['spanning'],
      html: `
<p><b>Kostra</b> obsahuje všetky vrcholy grafu a je to strom. Graf ju má práve vtedy, keď je súvislý.</p>
<h3>Postup</h3>
<ol><li>Napíš maticu susednosti B a diagonálnu maticu D so stupňami vrcholov.</li><li>Vypočítaj <b>D − B</b>: na diagonále sú stupne, pri hranách −1, inde 0.</li><li><b>Kontrola:</b> súčet každého riadka a stĺpca D − B je 0.</li><li>Vynechaj <b>i-ty riadok a i-ty stĺpec</b> s rovnakým i. Výsledok od výberu i nezávisí, preto si vyber tak, aby ostalo čo najviac núl. Často je to vrchol s najväčším stupňom.</li><li>Determinant zvyšnej matice je počet kostier.</li></ol>
<h3>Príklad s determinantom 3 × 3 (Sarrusovo pravidlo)</h3>
<p>V = {a, b, c, d}, H = {ab, ac, bc, bd, cd}. Zápis ab znamená hranu {a, b}.</p>
<div class="bl-work">${row(graph(4,eK,abc,{w:200,h:160,pos:[[25,80],[100,25],[100,135],[175,80]]}),mx(k4.B,'B',abc.slice(0,4)),mx(k4.D,'D',abc.slice(0,4)),mx(k4.Q,'D − B',abc.slice(0,4)),mx(k4.del(0),'bez riadka a stĺpca a',['b','c','d']))}
<p>Prvé dva riadky opíš pod maticu. Súčiny po uhlopriečkach zľava hore doprava dole pričítaj, súčiny sprava hore doľava dole odčítaj.</p>
<p class="bl-m">plus: 3·3·2 + (−1)·(−1)·(−1) + (−1)·(−1)·(−1) = 18 − 1 − 1 = 16<br>mínus: (−1)·3·(−1) + (−1)·(−1)·3 + 2·(−1)·(−1) = 3 + 3 + 2 = 8<br>det = 16 − 8 = <b>8</b></p><p>Graf má <b>8 kostier</b>.</p></div>
<h3>Príklad z prednášky s determinantom 4 × 4 (rozvoj)</h3>
<div class="bl-work">${row(graph(5,eL,abc,{w:210,h:205,pos:[[55,185],[155,185],[190,85],[20,85],[105,20]]}),mx(l5.Q,'D − B',abc),mx(l5.del(2),'D₃ − B₃ (bez c)',['a','b','d','e']))}
<p>Sarrusovo pravidlo platí <b>iba pre 3 × 3</b>. Maticu 4 × 4 rozvinieme podľa posledného riadka, lebo má dve nuly. Znamienko v riadku i a stĺpci j je (−1)<sup>i+j</sup>, kde i a j sú poradia v <b>zmenšenej</b> matici:</p>
${mx([['+','−','+','−'],['−','+','−','+'],['+','−','+','−'],['−','+','−','+']],'znamienka')}
<p class="bl-m">det = −(−1)·M₄₃ + 2·M₄₄ = M₄₃ + 2·M₄₄</p>
${row(mx(M43,'M₄₃ je determinant bez 4. riadka a 3. stĺpca:'),mx(M44,'M₄₄ je determinant bez 4. riadka a 4. stĺpca:'))}
<p class="bl-m">M₄₃ = (−1)·(3·3 − (−1)·(−1)) = −8<br>M₄₄ = (36 − 1 − 1) − (3 + 3 + 4) = 24<br>det = −8 + 2·24 = <b>40</b></p><p>Graf má <b>40 kostier</b>, rovnako ako v prednáške.</p></div>
<p><b>Rýchle kontroly:</b> strom má 1 kostru, kružnica Cₙ má n kostier a kompletný graf Kₙ má nⁿ⁻² kostier (Cayley), napríklad K₄ ich má 16. Výsledok musí byť nezáporné celé číslo. Ak vyjde 0, graf nie je súvislý.</p>`
    },
    {
      id: 'p4', zp: 2, topic: 'graph', title: 'Stromy, kostry a ostatné pojmy',
      practice: ['tree-center', 'complement'],
      html: `
<h3>Stred stromu</h3>
<p>Odstraň naraz <b>všetky</b> vrcholy stupňa 1 a opakuj to, kým neostane jeden vrchol alebo jedna hrana.</p>
${table(['Na konci ostane','Stred','Polomer','Priemer'],[['1 vrchol','tento vrchol','počet odstraňovaní','P = 2r'],['1 hrana','oba jej vrcholy','počet odstraňovaní + 1','P = 2r − 1']])}
<div class="bl-work">${row(graph(8,tree,U.range(8).map(i=>'v'+(i+1)),{w:350,h:140,pos:[[25,40],[85,40],[145,40],[205,40],[265,40],[325,40],[145,110],[205,110]],hl:[2,3]}))}<p>Najprv odstránime v1, v6, v7, v8, potom v2, v5. Ostane hrana v3v4, teda <b>stred = {v3, v4}, r = 2 + 1 = 3, P = 2·3 − 1 = 5</b>.</p></div>
<h3>Kostra, vetvy, tetivy a kružnice</h3>
<ul><li>Hrany kostry sú <b>vetvy</b>, ostatné hrany grafu sú <b>tetivy</b>.</li><li>Kostra má |V| − 1 hrán, tetív je <b>|H| − |V| + 1</b>.</li><li>Pridaním jednej tetivy ku kostre vznikne práve jedna kružnica. Všetky tieto kružnice tvoria <b>fundamentálny systém kružníc</b> vzhľadom na danú kostru.</li></ul>
<div class="bl-work"><p>Graf s hranami ab, ac, bc, bd, cd a kostrou {ab, bc, cd} má 5 − 4 + 1 = 2 tetivy:</p><ul><li>tetiva ac dáva kružnicu a, b, c, a</li><li>tetiva bd dáva kružnicu b, c, d, b</li></ul></div>
<h3>Počet vrcholov z grafu a jeho komplementu (z cvičenia)</h3>
<p>Graf G má 15 hrán a jeho komplement 13 hrán. Koľko má vrcholov?</p>
<div class="bl-work"><p>G a jeho komplement tvoria spolu Kₙ, ktorý má n(n − 1)/2 hrán:</p>
<p class="bl-m">n(n − 1)/2 = 15 + 13 = 28<br>n(n − 1) = 56<br>n² − n − 56 = (n − 8)(n + 7) = 0</p><p>n = −7 nemá zmysel, preto <b>n = 8</b>.</p></div>
<h3>Sled, ťah, cesta a kružnica (z cvičenia)</h3>
<div class="bl-work">${row(graph(5, [[0, 1], [0, 2], [1, 2], [1, 3], [1, 4], [2, 3], [3, 4]], ['v1', 'v2', 'v3', 'v4', 'v5'], { w: 200, h: 200, pos: [[25, 25], [175, 25], [25, 175], [175, 175], [120, 110]] }))}
<ul><li><b>sled:</b> v2, v1, v2, v1, v3, v4, v2, v5 (hrana v1v2 sa opakuje)</li><li><b>ťah:</b> v3, v4, v2, v3, v1, v2 (opakujú sa iba vrcholy)</li><li><b>cesta:</b> v4, v3, v1, v2</li><li><b>kružnica C₄:</b> v1, v2, v4, v3, v1</li></ul><p>d(v3, v5) = 2, d(v3, v4) = 1, d(v2, v2) = 0.</p></div>
<h3>Matice, pojmy a základné vety</h3>
<ul><li><b>Matica incidencie A:</b> riadky sú vrcholy, stĺpce hrany. V každom stĺpci sú práve dve jednotky a v riadku je ich toľko, aký je stupeň vrchola. Platí A · Aᵀ = B + D.</li>
<li><b>Kₙ</b> je kompletný graf, <b>Dₙ</b> je graf bez hrán, <b>Pₙ</b> je cesta dĺžky n a <b>K<sub>m,n</sub></b> je kompletný bipartitný graf s m · n hranami.</li>
<li><b>Podgraf</b> vyberá časť vrcholov a hrán, <b>faktor</b> musí obsahovať všetky vrcholy.</li>
<li>Počet vrcholov nepárneho stupňa je vždy párny.</li>
<li>Súvislý graf: |V| − 1 ≤ |H| ≤ |V|(|V| − 1)/2. Strom: |H| = |V| − 1.</li>
<li>Ak má každá dvojica nesusedných vrcholov súčet stupňov aspoň n − 1, graf je súvislý. Opačne to neplatí.</li>
<li><b>Sled</b> môže opakovať vrcholy aj hrany, <b>ťah</b> neopakuje hrany, <b>cesta</b> neopakuje vrcholy ani hrany.</li>
<li><b>Artikulácia</b> je vrchol a <b>most</b> hrana, po ktorých odstránení sa súvislý graf rozpadne.</li>
<li><b>Komplement grafu</b> má rovnaké vrcholy a práve tie hrany, ktoré v grafe chýbajú. Spolu majú n(n − 1)/2 hrán.</li>
<li><b>Izomorfné grafy</b> majú rovnaký počet vrcholov, hrán aj rovnaké stupne. Opačne to neplatí. Izomorfizmus dokážeš bijekciou, pri ktorej sú vrcholy susedné práve vtedy, keď sú susedné ich obrazy.</li>
<li><b>Boolovských funkcií</b> n premenných je 2 na exponent 2ⁿ, teda pre n = 2 ich je 16. V boolovskej algebre platí (x ∨ y)′ = x′ ∧ y′ a (x ∧ y)′ = x′ ∨ y′.</li></ul>
<p class="muted">Farbenie, eulerovské, hamiltonovské a planárne grafy (prednášky 7 a 8) aj digrafy (9 a 10) idú až po kostrách, teda sú mimo rozsahu od učiteľky.</p>`
    },
    {
      id: 'testA', zp: 2, topic: 'prep2', title: 'Skúšobný test A',
      practice: [],
      html: `
<p>Daj si 50 minút a riešenia otvor až potom. Zadania oboch testov sú vymyslené podľa typov úloh, nie sú to skutočné zadania písomky.</p>
<h3>Úloha 1 (5 b)</h3>
<p>A = {1, 2, 3, 4, 6, 12, 18, 36} s reláciou |. (a) Nakresli Hasseho diagram. (b) Pre M = {4, 6, 18} urči minimálne, maximálne, najmenší a najväčší prvok, sup M a inf M. (c) Dokáž, že A je zväz. (d) Urči komplementy a rozhodni, či je zväz komplementárny.</p>
${sol(row(hasse(mA,[[140,0],[85,1],[195,1],[50,2],[150,2],[85,3],[205,3],[145,4]]))+infoTable(mA,[['4','6','18']])+
'<p><b>(c)</b> Ak x | y, potom x ∨ y = y a x ∧ y = x. Neporovnateľné dvojice:</p>'+pairs(mA)+
'<p>Všetky spojenia aj prieseky existujú, teda <b>je to zväz</b>.</p><p><b>(d)</b> Komplementy (0 = 1, I = 36):</p>'+compl(mA)+
'<p>Napríklad prvok 2 má priesek 1 iba s 1 a 3. Spojenia sú 2 a 6, ani jedno nie je 36. Prvok 2 nemá komplement, preto zväz <b>nie je komplementárny</b>.</p>')}
<h3>Úloha 2 (5 b)</h3>
<p>Pre ktoré k je postupnosť 6, 5, k, 4, 3, 2, 2 grafová? Odpoveď zdôvodni a nakresli príslušné grafy.</p>
${sol(`<ul><li>n = 7, preto 0 ≤ k ≤ 6. Súčet 22 + k musí byť párny, preto k ∈ {0, 2, 4, 6}.</li><li><b>k = 0 nevyhovuje:</b> vrchol stupňa 6 je spojený so všetkými, nikto teda nemôže mať stupeň 0.</li></ul><p><b>k = 6:</b></p>${withK(sA,6).html}<p><b>k = 2:</b></p>${withK(sA,2).html}<p><b>k = 4:</b></p>${withK(sA,4).html}<p><b>Vyhovuje k = 2 a k = 4.</b></p>`+row(withK(sA,2).final('k = 2, 12 hrán'),withK(sA,4).final('k = 4, 13 hrán')))}
<h3>Úloha 3 (5 b)</h3>
<p>Graf je daný maticou susednosti B. Bez kreslenia nájdi dvojice so vzdialenosťou presne 3, dvojice so vzdialenosťou väčšou ako 3, polomer, priemer a stred.</p>
${mx(tA.B,'B',tA.lab)}
${sol(tA.mats+tA.res)}`
    },
    {
      id: 'testB', zp: 2, topic: 'prep2', title: 'Skúšobný test B',
      practice: [],
      html: `
<h3>Úloha 1 (5 b)</h3>
<p>A = {∅, {a}, {b}, {a,b}, {c}, {d}, {a,b,c,d}} s reláciou ⊆. (a) Nakresli Hasseho diagram. (b) Pre M = {{a}, {b}, {a,b}, {c}, {d}} urči minimálne a maximálne prvky, sup M a inf M. (c) Dokáž, že A je zväz. (d) Urči komplementy. Je zväz komplementárny, distributívny, boolovský?</p>
${sol(row(hasse(mB,[[165,0],[50,1],[130,1],[90,2],[210,1.5],[285,1.5],[165,3]]))+infoTable(mB,[['{a}','{b}','{a,b}','{c}','{d}']])+
'<p>{c} a {d} sú v M minimálne aj maximálne súčasne.</p><p><b>(c)</b> Ak x ⊆ y, potom x ∨ y = y a x ∧ y = x. Neporovnateľné dvojice:</p>'+pairs(mB)+
'<p>Všetky spojenia aj prieseky existujú, teda <b>je to zväz</b>.</p><p><b>(d)</b> Komplementy (0 = ∅, I = {a,b,c,d}):</p>'+compl(mB)+
'<p>Každý prvok má komplement, zväz <b>je komplementárny</b>. Prvky ∅, {a}, {c}, {d}, {a,b,c,d} tvoria podzväz M₅, preto zväz <b>nie je distributívny</b> ani <b>boolovský</b>.</p>')}
<h3>Úloha 2 (5 b)</h3>
<p>Pre ktoré k je postupnosť 5, 4, k, 3, 2, 2 grafová? Odpoveď zdôvodni a nakresli príslušné grafy.</p>
${sol(`<ul><li>n = 6, preto 0 ≤ k ≤ 5. Súčet 16 + k musí byť párny, preto k ∈ {0, 2, 4}.</li><li><b>k = 0 nevyhovuje:</b> vrchol stupňa 5 je spojený so všetkými ostatnými.</li></ul><p><b>k = 2:</b></p>${withK(sB,2).html}<p><b>k = 4:</b></p>${withK(sB,4).html}<p><b>Vyhovuje k = 2 a k = 4.</b></p>`+row(withK(sB,2).final('k = 2, 9 hrán'),withK(sB,4).final('k = 4, 10 hrán')))}
<h3>Úloha 3 (5 b)</h3>
<p>V = {a, b, c, d, e}, H = {ab, bc, cd, de, ae, be}. Vypočítaj počet kostier pomocou determinantu.</p>
${sol(row(graph(5,eB,abc),mx(tB.B,'B',abc),mx(tB.D,'D',abc),mx(tB.Q,'D − B',abc),mx(tB.del(1),'bez riadka a stĺpca b',['a','c','d','e']))+
'<p>Rozvoj podľa prvého riadka (2, 0, 0, −1). Znamienko na mieste (1, 1) je plus, na mieste (1, 4) mínus:</p><p class="bl-m">det = 2·M₁₁ − (−1)·M₁₄ = 2·M₁₁ + M₁₄</p>'+
row(mx(M11,'M₁₁ je determinant:'),mx(M14,'M₁₄ je determinant:'))+
'<p class="bl-m">M₁₁ = 12 − (2 + 3) = 7<br>M₁₄ = (−1)·(2·2 − (−1)·(−1)) = −3<br>det = 2·7 − 3 = <b>11</b></p><p>Graf má <b>11 kostier</b>.</p>')}`
    },
    {
      id: 'opakovanie', zp: 2, topic: 'prep2', title: 'Opakovanie pred písomkou',
      practice: [],
      html: `
${table(['Úloha','Na čo nezabudnúť'],[
['Hasse','iba pokrytia, menšie prvky dole, bez skratiek'],
['sup a inf','vypíš h(M) a d(M) z <b>celej A</b>, potom vyber najmenší prvok z h(M) a najväčší z d(M)'],
['dôkaz zväzu','tabuľka <b>všetkých</b> neporovnateľných dvojíc a veta o porovnateľných'],
['dôkaz, že to nie je zväz','stačí jedna dvojica bez spojenia alebo prieseku'],
['komplement','over <b>obe</b> podmienky: priesek 0 aj spojenie I'],
['Havel s k','rozsah, parita, vrcholy stupňa n − 1, Havel pre každé zvyšné k, graf, kontrola stupňov'],
['matice','jednotky na diagonále, 1 + 1 = 1, symetria, kontrola r ≤ P ≤ 2r'],
['determinant','súčet riadkov D − B je 0, vynechať rovnaký riadok a stĺpec, Sarrus iba pre 3 × 3, znamienka pri rozvoji']])}`
    }
  ];
})());
