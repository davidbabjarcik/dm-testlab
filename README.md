# DM TestLab

**DM TestLab** je offline aplikácia (Electron) na prípravu na zápočet z predmetu
**Diskrétna matematika** (FEI TUKE). Vychádza z prednášok: výroková logika, relácie a zväzy, neorientované grafy.

Na rozdiel od klasického kvízu tu príklady **generuje počítač**. Každý je iný, aplikácia ho sama skontroluje
a ukáže celý postup riešenia.

---

## ✨ Funkcie

- 🔀 **Prepínač Zápočet 1 / Zápočet 2 / Všetko** – podľa neho sa zobrazia testy, príklady, kvíz aj teória
  - *Zápočet 1* – logika, rezolučná metóda, boolovské funkcie, binárne relácie
  - *Zápočet 2* – od čiastočne usporiadaných množín po kostry grafu
- 📝 **Zápočtový test** – 3 úlohy × 5 bodov, 50 minút (Zápočet 1; Zápočet 2 – skupina A, skupina B a celý rozsah; Mix)
- 🎯 **Precvičovanie** – 17 typov príkladov, ku každému návod (postup, typické chyby, kontrola), kontrola po častiach a riešenie krok po kroku:
  - tautológia / kontradikcia / splniteľná formula (pravdivostná tabuľka)
  - splniteľnosť a vyplývanie S ⊨ φ
  - prepis do klauzúl (KT)
  - rezolučná metóda (S ⊨ φ) – rezolučná tabuľka ako na cvičeniach, ohodnotenie odzadu
  - splniteľnosť systému klauzúl
  - boolovská funkcia – NDT, NKT, MDT, MKT, Karnaughova mapa
  - vlastnosti binárnej relácie (R, S, AS, T, ekvivalencia, čiastočné usporiadanie)
  - význačné prvky, h(M), sup M, d(M), inf M
  - Hasseho diagram, zväz, komplementy, distributívnosť
  - grafová postupnosť s parametrom k (Havlova veta aj s nakreslením grafu)
  - vzdialenosti, polomer a stred z matice susednosti (matice B⁽ᵏ⁾)
  - súvislosť a vzdialenosti z matice incidencie alebo susednosti
  - počet kostier (det(D − B))
  - stred, polomer a priemer stromu
  - počet vrcholov z grafu a jeho komplementu
  - navyše (mimo zápočtov): Eulerova veta o planárnych grafoch, stupne vrcholov v digrafe
- 🧠 **ABC kvíz z teórie** – 84 otázok s vysvetlením, zlé a obľúbené otázky
- 📘 **Teória** – vysvetlenie tém, príklady z prednášok a cvičení, vzorová písomka pre opakujúcich, dva skúšobné testy na zápočet 2, planárne grafy a digrafy; každá kapitola je označená ZP1, ZP2 alebo navyše
- 📊 **História** testov s detailom, body a riešeniami
- 🌙 Tmavý / svetlý režim

Formuly sa píšu tlačidlami (¬ ∧ ∨ ⇒ ⇔) alebo z klávesnice: `! & | -> <->`.

---

## 🚀 Spustenie

- 🌐 **Online:** https://davidbabjarcik.github.io/dm-testlab/
- 💾 **Windows inštalátor (.exe):** [Releases](https://github.com/davidbabjarcik/dm-testlab/releases/latest)
- Bez inštalácie – stačí otvoriť `public/index.html` v prehliadači (dáta sa ukladajú do prehliadača).

Zo zdrojového kódu ako desktopová aplikácia:

```bash
npm install
npm start
```

Inštalátor pre Windows (`dist/`):

```bash
npm run build
```

---

## ⚠️ Upozornenie

Aplikácia je pomôcka na učenie. Negarantuje zhodu so skutočnými zápočtovými testami.

🐞 Chyby a návrhy: Discord `david.babjarcik`
