'use strict';

// Návody: všeobecný postup ku každému typu úlohy (bez konkrétnych výsledkov).
// steps = kroky, traps = typické chyby, check = ako si overiť výsledok
const GUIDES = {
  'formula-type': {
    steps: [
      'Zisti počet premenných n. Tabuľka má 2ⁿ riadkov (2 premenné → 4, 3 premenné → 8).',
      'Premenné vypíš v binárnom poradí: 000, 001, 010, … 111.',
      'Rozlož formulu na podformuly zvnútra von a každej daj stĺpec, napr. pri (x ⇒ y) ⇔ z najprv x ⇒ y, potom celú formulu.',
      'Vyplň stĺpce podľa tabuliek spojok. Najdôležitejšie: α ⇒ β je 0 iba pri 1 ⇒ 0, α ⇔ β je 1, keď sú rovnaké.',
      'Pozri posledný stĺpec: samé 1 → tautológia, samé 0 → kontradikcia, aspoň jedna 1 → splniteľná.'
    ],
    traps: ['Implikácia 0 ⇒ 0 a 0 ⇒ 1 je pravdivá.', 'Splniteľná nie je to isté ako tautológia: stačí jedna 1.'],
    check: 'Počet jednotiek v poslednom stĺpci je odpoveď na časť b).'
  },
  'entail': {
    steps: [
      'Urob jednu tabuľku so stĺpcami pre všetky formuly zo S a pre α aj β.',
      '<b>Zvýrazni riadky</b>, v ktorých sú pravdivé <b>všetky</b> formuly zo S naraz.',
      'Žiadny zvýraznený riadok → S je nesplniteľný. Aspoň jeden → S je splniteľný.',
      'S ⊨ α platí, keď je α = 1 v <b>každom</b> zvýraznenom riadku. Jeden zvýraznený riadok s α = 0 je protipríklad.',
      'Ak je S nesplniteľný, vyplýva z neho každá formula.'
    ],
    traps: ['Nepozeraj na riadky, kde S nie je celé pravdivé. Tam môže byť α čokoľvek.', 'Nesplniteľný S znamená „áno, vyplýva“, nie „nie“.'],
    check: 'Rýchla skúška: hľadaj ohodnotenie so S = 1 a α = 0. Ak neexistuje, S ⊨ α platí.'
  },
  'cnf': {
    steps: [
      'Odstráň ⇔: α ⇔ β |=| (¬α ∨ β) ∧ (¬β ∨ α).',
      'Odstráň ⇒: α ⇒ β |=| ¬α ∨ β.',
      'Posuň negácie k premenným: ¬(α ∧ β) |=| ¬α ∨ ¬β, ¬(α ∨ β) |=| ¬α ∧ ¬β, ¬¬α |=| α.',
      'Roznásob ∨ cez ∧: α ∨ (β ∧ γ) |=| (α ∨ β) ∧ (α ∨ γ).',
      'Vyhoď klauzuly s p aj ¬p (tautológie) a opakujúce sa klauzuly.'
    ],
    traps: ['x ∧ y sú dve klauzuly, nie jedna.', 'Negácia pred zátvorkou mení aj spojku vnútri.'],
    check: 'Výsledok musí byť ∧ zátvoriek, v ktorých sú iba literály spojené ∨.'
  },
  'resolution': {
    steps: [
      'S ⊨ φ platí ⇔ S ∪ {¬φ} je nesplniteľný. Preto k S pridaj <b>¬φ</b>.',
      'Každú formulu prepíš na klauzuly (návod ku KT): odstráň ⇔ a ⇒, posuň negácie, roznásob.',
      'Do stĺpcov tabuľky napíš klauzuly, do riadkov postupne premenné.',
      'V riadku premennej p: 1 pod klauzuly s p, 0 pod klauzuly s ¬p. Skombinuj každú 1 s každou 0 a nové klauzuly pridaj vpravo.',
      'Použité klauzuly majú ďalej ×. Tautológiu označ T a ďalej ju nepouži.',
      'Ak vyjde F, S ⊨ φ <b>platí</b>. Ak F nevyjde, <b>neplatí</b> a ohodnotenie dopočítaj odzadu.'
    ],
    traps: ['¬(x ⇒ y) |=| x ∧ ¬y, teda dve klauzuly.', 'Rezolvuj vždy iba cez jednu premennú.', 'Nezabudni pridať ¬φ, nie φ.'],
    check: 'Nájdené ohodnotenie dosaď do všetkých formúl S ∪ {¬φ}. Musia byť pravdivé.'
  },
  'clauses-sat': {
    steps: [
      'Klauzuly napíš do stĺpcov tabuľky.',
      'Vyber premennú, pri ktorej vznikne najmenej nových klauzúl (málo 1 a 0).',
      'V jej riadku napíš 1 pod klauzuly s p a 0 pod klauzuly s ¬p. Každú 1 skombinuj s každou 0.',
      'Nové klauzuly pridaj vpravo, použité označ ×, tautológiu T.',
      'Opakuj pre ďalšie premenné, kým nevyjde F (nesplniteľný) alebo sa klauzuly nevyčerpajú (splniteľný).',
      'Ohodnotenie dopočítaj <b>odzadu</b>: v poslednom riadku zvoľ hodnotu tak, aby platili jeho klauzuly, a pokračuj hore.'
    ],
    traps: ['p ∨ ¬p nie je F, je to tautológia.', 'Ak sa premenná vyskytuje iba s jedným znamienkom, jej klauzuly len vyškrtneš.'],
    check: 'Ohodnotenie dosaď do každej klauzuly. V každej musí byť aspoň jeden pravdivý literál.'
  },
  'boolean-min': {
    steps: [
      'Zapíš tabuľku funkcie f(x, y, z) a prenes ju do Karnaughovej mapy: riadky x = 0, 1, stĺpce yz v poradí 00, 10, 11, 01.',
      '<b>MDT:</b> krúžkuj jednotky do čo najväčších obdĺžnikov veľkosti 1, 2 alebo 4. Môžu ísť aj cez okraj mapy.',
      'Pre každú skupinu nechaj premenné, ktoré sa v nej nemenia: hodnota 1 → x, hodnota 0 → ¬x. Spoj ich ∧, skupiny spoj ∨.',
      '<b>MKT:</b> krúžkuj nuly a hodnoty píš opačne: hodnota 0 → x, hodnota 1 → ¬x. Spoj ich ∨, skupiny spoj ∧.',
      'Použi čo najmenej skupín a čo najväčšie skupiny.'
    ],
    traps: ['Stĺpce idú 00, 10, 11, 01 (Grayov kód), nie 00, 01, 10, 11.', 'Pri MKT sa negujú premenné s hodnotou 1.', 'Skupina musí mať 1, 2 alebo 4 políčka, nie 3.'],
    check: 'Každá jednotka (pri MKT nula) musí byť aspoň v jednej skupine.'
  },
  'relation-props': {
    steps: [
      'Napíš maticu relácie alebo nakresli šípky.',
      '<b>Reflexívnosť:</b> sú na diagonále samé 1 (slučka pri každom prvku)?',
      '<b>Symetria:</b> je matica symetrická? Ku každej dvojici (a, b) musí byť aj (b, a).',
      '<b>Antisymetria:</b> pre a ≠ b nesmú byť (a, b) aj (b, a) súčasne.',
      '<b>Tranzitívnosť:</b> pre každé (a, b) a (b, c) musí byť aj (a, c). Prejdi všetky „cesty dĺžky 2“, aj cez slučky a späť.',
      'Typ: R + S + T = ekvivalencia, R + AS + T = čiastočné usporiadanie.'
    ],
    traps: ['Z (1, 2) a (2, 1) musí pri tranzitívnosti platiť (1, 1).', '„Nie je symetrická“ neznamená „je antisymetrická“.'],
    check: 'Ku každej vlastnosti, ktorá neplatí, napíš kontrapríklad (KP).'
  },
  'relation-inf': {
    steps: [
      'Prepíš si podmienku relácie a dosaď do nej konkrétne čísla, aby si videl, ako sa správa.',
      '<b>Reflexívnosť:</b> dosaď y = x. Platí podmienka pre <i>každé</i> x? Ak nie, KP je jedno x, napr. (1, 1) ∉ R.',
      '<b>Symetria:</b> vymeň x a y. Ak sa podmienka nezmení (x + y = y + x, |x − y| = |y − x|), je symetrická. Inak nájdi (a, b) ∈ R s (b, a) ∉ R.',
      '<b>Antisymetria:</b> hľadaj dve <i>rôzne</i> čísla, ktoré sú v relácii oboma smermi. Ak existujú, je to KP.',
      '<b>Tranzitívnosť:</b> skús reťaz (a, b), (b, c) ∈ R s (a, c) ∉ R. Pri nerovnostiach zvoľ a čo najväčšie a c čo najmenšie.',
      'Pri každej vlastnosti, ktorá platí, napíš krátke všeobecné zdôvodnenie; pri každej, ktorá neplatí, jeden konkrétny KP.'
    ],
    traps: ['Príklad nestačí na dôkaz, že vlastnosť platí – na vyvrátenie stačí jeden KP.', 'Pozor na 0 a záporné čísla v ℤ (napr. (1, −1) pri deliteľnosti).', 'x < y je antisymetrická (predpoklad nikdy nenastane), ale nie reflexívna.'],
    check: 'Over KP dosadením: musí platiť, čo tvrdíš, že ∈ R, a neplatiť, čo tvrdíš, že ∉ R.'
  },
  'lattice': {
    steps: [
      '<b>Hasseho diagram:</b> zoraď prvky od najmenších. Hranu nakresli iba vtedy, keď horný prvok pokrýva dolný (nič medzi nimi neleží).',
      '<b>Zväz:</b> pre každú neporovnateľnú dvojicu nájdi spojenie (najmenšie spoločné horné ohraničenie) a priesek (najväčšie spoločné dolné ohraničenie).',
      'Ak nejaké spojenie alebo priesek neexistuje, nie je to zväz.',
      '<b>Komplement x′:</b> x ∧ x′ = 0 (najmenší prvok) a x ∨ x′ = I (najväčší prvok). Hľadaj medzi prvkami, ktorých priesek s x je 0.',
      '<b>Komplementárny zväz:</b> každý prvok má aspoň jeden komplement.'
    ],
    traps: ['Pri ⊆ nemusí byť spojenie zjednotenie, ak zjednotenie nie je v A.', 'Pri | nemusí byť spojenie NSN, ak NSN nie je v A.', 'Nekresli „skratky“ (2 – 8, ak je tam 2 – 4 – 8).'],
    check: 'Prvok s dvoma komplementmi znamená, že zväz nie je distributívny.'
  },
  'bounds': {
    steps: [
      'Nakresli Hasseho diagram celej množiny A.',
      '<b>Minimálne / maximálne</b> hľadaj iba v M: pod / nad nimi v M nič nie je.',
      '<b>Najmenší / najväčší</b> je pod / nad <b>všetkými</b> prvkami M. Môže neexistovať.',
      '<b>h(M)</b> sú prvky z <b>celej A</b>, ktoré sú nad všetkými prvkami M (pri | sú to ich spoločné násobky v A).',
      '<b>sup M</b> = najmenší prvok h(M). Ak má h(M) dva neporovnateľné minimálne prvky, sup neexistuje.',
      'Rovnako <b>d(M)</b> (spoločné delitele v A) a <b>inf M</b> = najväčší prvok d(M).'
    ],
    traps: ['h(M) a d(M) hľadaj v celej A, nie iba v M.', 'Prvok M môže byť zároveň ohraničením (napr. najväčší prvok M patrí do h(M)).', '„Najmenší“ znamená podľa relácie, nie podľa veľkosti čísla.'],
    check: 'Ak sup M patrí do M, je to zároveň najväčší prvok M.'
  },
  'supinf': {
    steps: [
      'Nakresli Hasseho diagram: menšie čísla dole, hranu iba pri pokrytí (napr. 3 – 9, nie 3 – 45, ak je medzi nimi 9 alebo 15).',
      '<b>sup M:</b> vypíš h(M) = prvky A, ktoré sú násobkom všetkých prvkov M. sup je najmenší z nich podľa deliteľnosti.',
      '<b>inf M:</b> vypíš d(M) = prvky A, ktoré delia všetky prvky M. inf je najväčší z nich podľa deliteľnosti.',
      'Ak má h(M) dva neporovnateľné najmenšie prvky (napr. 20 a 50), sup <b>neexistuje</b>. Rovnako pri inf.',
      '<b>Zväz:</b> ak niektorá dvojica nemá sup alebo inf, nie je to zväz. Stačí jedna taká dvojica.'
    ],
    traps: ['NSN alebo NSD, ktoré v A nie je, výsledkom byť nemôže (napr. sup{2, 5} ≠ 10, ak 10 ∉ A).', 'Ak M obsahuje prvok, ktorý je násobkom všetkých ostatných, je to zároveň sup M.'],
    check: 'Výsledok sup musí deliť každý prvok h(M) a výsledok inf musí byť deliteľný každým prvkom d(M).'
  },
  'havel': {
    steps: [
      'Rozsah: v grafe s n vrcholmi je 0 ≤ k ≤ n − 1.',
      'Parita: súčet stupňov musí byť párny, tým vylúčiš polovicu hodnôt k.',
      'Vrchol stupňa n − 1 je spojený so všetkými, takže nikto nemôže mať stupeň 0. Dva takéto vrcholy → každý má stupeň aspoň 2.',
      'Pre zvyšné k použi Havlovu vetu: zoraď zostupne, prvé číslo s₁ škrtni a od ďalších s₁ čísel odčítaj 1. Znova zoraď a opakuj.',
      'Samé nuly → grafová. Záporné číslo → nie je grafová.',
      'Graf nakresli z tých istých krokov: škrtnutý vrchol spoj s vrcholmi, od ktorých si odčítal 1. Písmená pri číslach si nechaj aj po preusporiadaní.'
    ],
    traps: ['Po každom kroku znova zoraď.', 'Zdôvodni aj hodnoty k, ktoré nevyhovujú.'],
    check: 'Počet hrán = súčet stupňov / 2. Na konci over stupne v nakreslenom grafe.'
  },
  'matrix-dist': {
    steps: [
      'B⁽¹⁾ = B s jednotkami na hlavnej diagonále.',
      'B⁽²⁾ = B⁽¹⁾ · B⁽¹⁾ boolovsky (1 + 1 = 1). Rýchlo: riadok i v B⁽²⁾ je „OR“ riadkov vrchola i a jeho susedov z B⁽¹⁾.',
      'B⁽³⁾ = B⁽²⁾ · B⁽¹⁾ rovnako, atď.',
      'Jednotka v B⁽ᵏ⁾ znamená d ≤ k. Vzdialenosť je k prvej matice, kde sa objaví 1.',
      'd = 3: 0 v B⁽²⁾ a 1 v B⁽³⁾. d &gt; 3: 0 aj v B⁽³⁾.',
      'Excentricita vrchola = prvé k, keď je jeho riadok celý jednotkový. Polomer = najmenšia, stred = vrcholy s ňou.'
    ],
    traps: ['Bez jednotiek na diagonále by výsledok neplatil.', 'Počítaj boolovsky: 1 + 1 = 1.'],
    check: 'Matice musia byť symetrické a platí r ≤ P ≤ 2r.'
  },
  'connected': {
    steps: [
      'Ak je zadaná matica incidencie, každý stĺpec je hrana: dve jednotky v ňom sú jej koncové vrcholy. Z hrán zostav B.',
      'Počítaj B⁽¹⁾ = B + E, B⁽²⁾, B⁽³⁾… (boolovsky).',
      'Samé jednotky → graf je súvislý. Dve rovnaké matice po sebe s nulami → nie je súvislý.',
      'Komponenty: vrcholy s rovnakým riadkom v poslednej matici sú v jednom komponente.',
      'Podmienky: d ≤ k je 1 v B⁽ᵏ⁾, d &gt; k je 0 v B⁽ᵏ⁾, d = k je 0 v B⁽ᵏ⁻¹⁾ a 1 v B⁽ᵏ⁾.'
    ],
    traps: ['Vrcholy z rôznych komponentov majú d = ∞, teda patria medzi d &gt; k.', 'V matici incidencie má každý stĺpec práve dve jednotky.'],
    check: 'Počet hrán = počet stĺpcov matice incidencie = počet jednotiek nad diagonálou B.'
  },
  'spanning': {
    steps: [
      'Napíš maticu susednosti B a diagonálnu maticu D so stupňami.',
      'D − B: na diagonále stupne, pri hranách −1, inde 0. Kontrola: súčet každého riadka je 0.',
      'Vynechaj i-ty riadok aj i-ty stĺpec (to isté i). Vyber vrchol, po ktorom ostane najviac núl.',
      '3 × 3: Sarrusovo pravidlo. Väčšie: rozvoj podľa riadka/stĺpca s nulami, znamienko (−1)ⁱ⁺ʲ.',
      'Nuly si môžeš vyrobiť: pričítanie násobku iného riadka determinant nemení (napr. R₅ + 2R₁).',
      'Determinant je počet kostier. Každá kostra má |V| − 1 hrán.'
    ],
    traps: ['Sarrus platí iba pre 3 × 3.', 'Pri rozvoji nezabudni na znamienka (−1)ⁱ⁺ʲ.', 'Vynechaj riadok aj stĺpec s rovnakým číslom.'],
    check: 'Strom má 1 kostru, kružnica Cₙ má n kostier, Kₙ má nⁿ⁻² kostier.'
  },
  'tree-center': {
    steps: [
      'Nakresli strom a urči stupne vrcholov.',
      'Odstráň naraz všetky listy (vrcholy stupňa 1). Opakuj na zvyšnom strome.',
      'Ostane 1 vrchol → stred je on, r = počet odstraňovaní, P = 2r.',
      'Ostane 1 hrana → stred sú jej 2 vrcholy, r = počet odstraňovaní + 1, P = 2r − 1.'
    ],
    traps: ['V jednom kroku odstráň všetky listy naraz, nie po jednom.'],
    check: 'Priemer je dĺžka najdlhšej cesty v strome, polomer excentricita stredu.'
  },
  'complement': {
    steps: [
      'Graf a jeho komplement majú rovnaké vrcholy a spolu dávajú kompletný graf Kₙ.',
      'Kₙ má n(n − 1)/2 hrán, preto |H| + |Hᶜ| = n(n − 1)/2.',
      'Vyrieš n(n − 1) = 2(|H| + |Hᶜ|), napr. rozkladom (n − a)(n + b) = 0. Záporné riešenie vyhoď.',
      'Súčet stupňov v G = 2|H|.'
    ],
    traps: ['Hrany komplementu nie sú „chýbajúce vrcholy“, ale chýbajúce hrany.'],
    check: 'Dosaď n späť: n(n − 1)/2 musí dať súčet hrán.'
  },
  'planar-euler': {
    steps: [
      'Eulerova veta pre súvislý planárny graf: |H| − |V| + 2 = r.',
      'k-pravidelný graf: súčet stupňov k · |V| = 2|H|.',
      'Každá oblasť je trojuholník: |H| = 3(|V| − 2) = 3|V| − 6.',
      'Neplanárnosť: ak |H| &gt; 3|V| − 6 (alebo bez trojuholníkov |H| &gt; 2|V| − 4), graf nie je planárny.'
    ],
    traps: ['Ak nerovnosť platí, z toho nevyplýva, že graf je planárny.', 'r zahŕňa aj vonkajšiu oblasť.'],
    check: 'Dosaď výsledky späť do |H| − |V| + 2 = r.'
  },
  'digraph-degrees': {
    steps: [
      'Pre každý vrchol spočítaj, koľko hrán z neho vychádza (δ⁺) a koľko doňho vchádza (δ⁻).',
      'Prameň: δ⁺ &gt; 0, δ⁻ = 0. Ústie: δ⁺ = 0, δ⁻ &gt; 0. Rovnovážny: δ⁺ = δ⁻.',
      'Zosilňovač: δ⁺ &gt; δ⁻ &gt; 0. Zoslabovač: 0 &lt; δ⁺ &lt; δ⁻.'
    ],
    traps: ['V dvojici (u, v) je u začiatok a v koniec hrany.'],
    check: 'Σ δ⁺ = Σ δ⁻ = |H|.'
  }
};

function guideHTML(id) {
  const g = GUIDES[id];
  if (!g) return '';
  return `<details class="guide"><summary>💡 Návod: ako na to</summary><div class="guide-body">` +
    `<ol>${g.steps.map(s => `<li>${s}</li>`).join('')}</ol>` +
    (g.traps.length ? `<p><b>Pozor na:</b></p><ul>${g.traps.map(s => `<li>${s}</li>`).join('')}</ul>` : '') +
    `<p><b>Kontrola:</b> ${g.check}</p></div></details>`;
}
