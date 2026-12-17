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
- 🎓 **Skutočný zápočet 1** – presné zadania skupín Z-01, Z-03 a Z-04 (45 min) ako test s hodnotením aj ako kapitoly s riešením; nová úloha na vlastnosti relácie na ℕ, ℤ, ℝ s kontrapríkladmi
- 🏛️ **Skúška** – nový režim: 14 starých skúšok (papierové z januára 2018, online pravdepodobne z rokov 2020 – 2021) ako testy s hodnotením aj riešené kapitoly, teória na zakrúžkovanie, osnovy otvorených otázok a nové úlohy: Prim, Kruskal, Dijkstra, Floyd, koreňové kostry, Huffmanov kód, farbenie grafu, acyklickosť digrafu, boolovská funkcia 4 premenných
- 🗂️ **Zápočty z minulých rokov** – zápočty 1 a 2 z roku 2021 (skupiny A – E), online zápočty Z-12 a Z-28, starší zápočet KMTI Z-01 a vzorová písomka pre opakujúcich, ako testy s hodnotením aj riešené kapitoly
- 📄 **PDF na učenie** – [zápočet 1](https://davidbabjarcik.github.io/dm-testlab/pdf/DM-zapocet1-zadania-a-riesenia.pdf) a [zápočet 2](https://davidbabjarcik.github.io/dm-testlab/pdf/DM-zapocet2-zadania-a-riesenia.pdf): všetky zadania s postupmi a úplnými riešeniami
- 🎓 **Skutočný zápočet 2 (4. 12. 2026)** – presné zadania skupín Z-20, Z-21, Z-22 a Z-23 ako test s hodnotením aj ako kapitoly s riešením
- 🎯 **Precvičovanie** – 18 typov príkladov, ku každému návod (postup, typické chyby, kontrola), kontrola po častiach a riešenie krok po kroku:
  - tautológia / kontradikcia / splniteľná formula (pravdivostná tabuľka)
  - splniteľnosť a vyplývanie S ⊨ φ
  - prepis do klauzúl (KT)
  - rezolučná metóda (S ⊨ φ) – rezolučná tabuľka ako na cvičeniach, ohodnotenie odzadu
  - splniteľnosť systému klauzúl
  - boolovská funkcia – NDT, NKT, MDT, MKT, Karnaughova mapa
  - vlastnosti binárnej relácie (R, S, AS, T, ekvivalencia, čiastočné usporiadanie)
  - význačné prvky, h(M), sup M, d(M), inf M
  - supremá a infimá viacerých množín a rozhodnutie, či ide o zväz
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
- 💾 **Windows (.exe) a Mac (.dmg):** [Releases](https://github.com/davidbabjarcik/dm-testlab/releases/latest)
- Bez inštalácie – stačí otvoriť `public/index.html` v prehliadači (dáta sa ukladajú do prehliadača).

### 🍎 Inštalácia na Macu

1. Zisti, aký máš Mac:  → **O tomto Macu**.
   - **Čip Apple M1, M2, M3…** → stiahni `DM-TestLab-…-arm64.dmg`
   - **Procesor Intel** → stiahni `DM-TestLab-…-x64.dmg`
2. Otvor stiahnutý `.dmg` a presuň **DM TestLab** do priečinka **Aplikácie**.
3. Pri prvom spustení macOS napíše, že aplikáciu nevie overiť (nie je podpísaná certifikátom Apple). Klikni **Hotovo**.
4. Otvor **Nastavenia systému → Súkromie a bezpečnosť**, dole pri DM TestLab klikni **Aj tak otvoriť** a potvrď heslom. Na starších macOS stačí na aplikáciu kliknúť pravým tlačidlom a zvoliť **Otvoriť**.
5. Ak macOS hlási, že aplikácia je **poškodená**, spusti v Termináli:
   ```bash
   xattr -cr "/Applications/DM TestLab.app"
   ```

Na Macu funguje aj webová verzia v Safari alebo Chrome, bez inštalácie.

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
