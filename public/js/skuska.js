'use strict';

// =======================
// SKÚŠKA: nové typy úloh, staré zadania skúšok, teória na skúšku
// Načíta sa po guides.js, pridáva úlohy, kapitoly, otázky a návody.
// =======================

const SK = (() => {
  const INF = Infinity;
  const fmtD = d => d === INF ? '∞' : String(d);

  // ---------- kreslenie ohodnoteného (aj orientovaného) grafu s pevnými polohami ----------
  // g = { labels, pos: [[x, y]], edges: [[a, b, w, krivosť]] (a, b od 1), directed }
  function draw(g, o = {}) {
    const n = g.labels.length;
    const pos = g.pos || Draw.circlePos(n, 300);
    const xs = pos.map(p => p[0]), ys = pos.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const sw = (maxX - minX) || 1, sh = (maxY - minY) || 1;
    const maxW = o.width || 440, maxH = o.height || 330;
    const k = Math.min(maxW / sw, maxH / sh);
    const curve = Math.max(0, ...g.edges.map(e => Math.abs(e[3] || 0))) * k * 0.55;
    const pad = 34 + curve, W = sw * k + 2 * pad, H = sh * k + 2 * pad;
    const P = pos.map(([x, y]) => [pad + (x - minX) * k, pad + (y - minY) * k]);
    const hl = o.hl || new Set();
    const id = 'ar' + Math.random().toString(36).slice(2, 8);
    let s = `<svg class="gsvg wg" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" width="${W.toFixed(0)}" height="${H.toFixed(0)}" role="img" aria-label="graf">`;
    if (g.directed) {
      s += `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">` +
        `<path d="M0,0 L10,5 L0,10 z" class="arrowhead"/></marker></defs>`;
    }
    const labels = [];
    g.edges.forEach((e, i) => {
      const [a, b, w, c = 0] = e;
      const [x1, y1] = P[a - 1], [x2, y2] = P[b - 1];
      const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
      const cx = (x1 + x2) / 2 + (-dy / L) * c * k, cy = (y1 + y2) / 2 + (dx / L) * c * k;
      let ex = x2, ey = y2;
      if (g.directed) {
        const tx = x2 - cx, ty = y2 - cy, tl = Math.hypot(tx, ty) || 1;
        ex = x2 - tx / tl * 13; ey = y2 - ty / tl * 13;
      }
      const cls = 'edge' + (hl.has(i) ? ' hl-edge' : '');
      s += `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}" class="${cls}" fill="none"` +
        (g.directed ? ` marker-end="url(#${id})"` : '') + '/>';
      if (w !== undefined && w !== null) {
        // popis váhy: stred krivky, kúsok bokom
        const mx = (x1 + 2 * cx + x2) / 4 + (-dy / L) * 9, my = (y1 + 2 * cy + y2) / 4 + (dx / L) * 9;
        labels.push(`<text x="${mx.toFixed(1)}" y="${my.toFixed(1)}" class="wlabel">${w}</text>`);
      }
    });
    s += labels.join('');
    s += P.map(([x, y], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" class="node ${o.nodeCls ? o.nodeCls(i) : ''}"/>` +
      `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="nlabel small">${g.labels[i]}</text>`).join('');
    return `<div class="center">${s}</svg></div>`;
  }

  const vlab = n => U.range(n).map(i => 'v' + (i + 1));
  // matica vzdialeností / váh do tabuľky
  const mat = (M, lab, cls) => U.matrix(M.map(r => r.map(fmtD)), lab, lab, cls);

  // ---------- algoritmy ----------
  function adjW(g) {
    const n = g.labels.length, A = U.range(n).map(() => Array(n).fill(INF));
    g.edges.forEach(([a, b, w]) => {
      A[a - 1][b - 1] = Math.min(A[a - 1][b - 1], w);
      if (!g.directed) A[b - 1][a - 1] = Math.min(A[b - 1][a - 1], w);
    });
    return A;
  }

  function dijkstra(g, src) {
    const n = g.labels.length, A = adjW(g);
    const d = Array(n).fill(INF), prev = Array(n).fill(-1), done = Array(n).fill(false);
    d[src] = 0;
    const steps = [];
    for (let it = 0; it < n; it++) {
      let u = -1;
      for (let i = 0; i < n; i++) if (!done[i] && d[i] < INF && (u < 0 || d[i] < d[u])) u = i;
      if (u < 0) break;
      done[u] = true;
      for (let v = 0; v < n; v++) if (!done[v] && A[u][v] < INF && d[u] + A[u][v] < d[v]) { d[v] = d[u] + A[u][v]; prev[v] = u; }
      steps.push({ u, d: d.slice(), done: done.slice() });
    }
    return { d, prev, steps };
  }

  function floyd(g) {
    const n = g.labels.length, A = adjW(g);
    let D = A.map((r, i) => r.map((x, j) => i === j ? 0 : x));
    const all = [D.map(r => r.slice())], changed = [[]];
    for (let k = 0; k < n; k++) {
      const N = D.map(r => r.slice()), ch = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        if (D[i][k] + D[k][j] < N[i][j]) { N[i][j] = D[i][k] + D[k][j]; ch.push(i * n + j); }
      }
      D = N; all.push(D.map(r => r.slice())); changed.push(ch);
    }
    return { D, all, changed };
  }

  // Primov algoritmus; pri rovnakej váhe vyberie vrchol s menším číslom (rešpektuje očíslovanie)
  function prim(g, start) {
    const n = g.labels.length, inT = Array(n).fill(false);
    inT[start] = true;
    const steps = [];
    for (let it = 1; it < n; it++) {
      let best = null;
      g.edges.forEach(([a, b, w], i) => {
        const x = a - 1, y = b - 1;
        if (inT[x] === inT[y]) return;
        const out = inT[x] ? y : x, inn = inT[x] ? x : y;
        const key = [w, out, inn];
        if (!best || key[0] < best.key[0] || (key[0] === best.key[0] && (key[1] < best.key[1] || (key[1] === best.key[1] && key[2] < best.key[2])))) best = { i, key, out, inn, w };
      });
      if (!best) break;
      inT[best.out] = true;
      steps.push(best);
    }
    return { steps, weight: steps.reduce((s, x) => s + x.w, 0), edges: steps.map(s => s.i), ok: steps.length === n - 1 };
  }

  function kruskal(g) {
    const n = g.labels.length, par = U.range(n);
    const find = x => par[x] === x ? x : (par[x] = find(par[x]));
    const order = g.edges.map((e, i) => i).sort((i, j) => {
      const [a1, b1, w1] = g.edges[i], [a2, b2, w2] = g.edges[j];
      return w1 - w2 || Math.min(a1, b1) - Math.min(a2, b2) || Math.max(a1, b1) - Math.max(a2, b2);
    });
    const rows = [], taken = [];
    for (const i of order) {
      if (taken.length === n - 1) { rows.push({ i, st: 'skip' }); continue; }
      const [a, b] = g.edges[i], ra = find(a - 1), rb = find(b - 1);
      if (ra === rb) rows.push({ i, st: 'cycle' });
      else { par[ra] = rb; taken.push(i); rows.push({ i, st: 'ok' }); }
    }
    return { rows, edges: taken, weight: taken.reduce((s, i) => s + g.edges[i][2], 0) };
  }

  // počet koreňových kostier s koreňom r (hrany smerujú od koreňa): det (D⁻ − A) bez riadka a stĺpca r
  function rootedCount(g, r) {
    const n = g.labels.length;
    const L = U.range(n).map(() => Array(n).fill(0));
    g.edges.forEach(([a, b]) => { if (a !== b) { L[a - 1][b - 1] -= 1; L[b - 1][b - 1] += 1; } });
    const idx = U.range(n).filter(i => i !== r);
    const M = idx.map(i => idx.map(j => L[i][j]));
    return { L, M, idx, count: Math.round(Graph.det(M)) };
  }

  function laplaceCount(n, edges) {
    const L = U.range(n).map(() => Array(n).fill(0));
    edges.forEach(([a, b]) => { L[a][b] -= 1; L[b][a] -= 1; L[a][a] += 1; L[b][b] += 1; });
    const M = L.slice(1).map(r => r.slice(1));
    return { L, M, count: Math.round(Graph.det(M)) };
  }

  // Huffman: p v stotinách (celé čísla), vráti dĺžky, kódy a kroky
  function huffman(syms, p100) {
    let nodes = syms.map((s, i) => ({ p: p100[i], leaf: i, name: s }));
    const steps = [];
    let id = 0;
    while (nodes.length > 1) {
      nodes.sort((a, b) => a.p - b.p || (a.leaf ?? 99) - (b.leaf ?? 99));
      const [x, y] = nodes;
      const z = { p: x.p + y.p, kids: [y, x], name: 'u' + (++id) };
      steps.push({ a: x, b: y, z });
      nodes = [z, ...nodes.slice(2)];
    }
    const code = Array(syms.length).fill('');
    const walk = (t, c) => { if (t.leaf !== undefined) code[t.leaf] = c || '0'; else { walk(t.kids[0], c + '0'); walk(t.kids[1], c + '1'); } };
    walk(nodes[0], '');
    const len = code.map(c => c.length);
    return { code, len, steps, L100: len.reduce((s, l, i) => s + l * p100[i], 0) };
  }

  function colorNum(n, edges) {
    const adj = U.range(n).map(() => new Set());
    edges.forEach(([a, b]) => { adj[a].add(b); adj[b].add(a); });
    for (let k = 1; k <= n; k++) {
      const col = Array(n).fill(-1);
      const order = U.range(n).sort((a, b) => adj[b].size - adj[a].size);
      const bt = t => {
        if (t === n) return true;
        const v = order[t];
        for (let c = 0; c < k; c++) {
          if ([...adj[v]].some(u => col[u] === c)) continue;
          col[v] = c;
          if (bt(t + 1)) return true;
          col[v] = -1;
        }
        return false;
      };
      if (bt(0)) return { k, col };
    }
    return { k: n, col: U.range(n) };
  }

  function edgeColorNum(n, edges) {
    const m = edges.length;
    const le = [];
    for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) {
      const [a, b] = edges[i], [c, d] = edges[j];
      if (a === c || a === d || b === c || b === d) le.push([i, j]);
    }
    return colorNum(m, le);
  }

  function hamiltonian(n, edges) {
    const adj = U.range(n).map(() => new Set());
    edges.forEach(([a, b]) => { adj[a].add(b); adj[b].add(a); });
    if (n < 3) return null;
    const path = [0], used = Array(n).fill(false);
    used[0] = true;
    const bt = () => {
      if (path.length === n) return adj[path[n - 1]].has(0);
      for (const v of adj[path[path.length - 1]]) {
        if (used[v]) continue;
        used[v] = true; path.push(v);
        if (bt()) return true;
        path.pop(); used[v] = false;
      }
      return false;
    };
    return bt() ? path.slice() : null;
  }

  // vrstvy podľa vstupných stupňov (ako na prednáške): opakovane odoberáme vrcholy bez vstupných hrán
  function layers(g) {
    const n = g.labels.length;
    const alive = Array(n).fill(true);
    const indeg = () => U.range(n).map(v => g.edges.filter(([a, b]) => alive[a - 1] && alive[b - 1] && b - 1 === v).length);
    const out = [];
    while (alive.some(x => x)) {
      const d = indeg();
      const L = U.range(n).filter(v => alive[v] && d[v] === 0);
      if (!L.length) break;
      L.forEach(v => { alive[v] = false; });
      out.push(L);
    }
    const rest = U.range(n).filter(v => alive[v]);
    let cycle = null;
    if (rest.length) {
      // v zvyšku má každý vrchol vstupnú hranu – ideme späť po vstupných hranách, kým sa vrchol nezopakuje
      const seen = new Map();
      let v = rest[0], path = [];
      while (!seen.has(v)) {
        seen.set(v, path.length); path.push(v);
        const e = g.edges.find(([a, b]) => b - 1 === v && alive[a - 1]);
        v = e[0] - 1;
      }
      cycle = path.slice(seen.get(v)).reverse();
    }
    return { layers: out, rest, cycle };
  }

  // ---------- Karnaughova mapa pre 4 premenné (rovnaké poradie ako na cvičení: 00, 10, 11, 01) ----------
  function kmap4(val, vs) {
    const G = ['00', '10', '11', '01'];
    const head = `<tr><td></td><td></td><td colspan="2" class="bar">${vs[2]} = 1</td><td></td></tr><tr><td></td><td></td><td></td><td colspan="2" class="bar">${vs[3]} = 1</td></tr>`;
    const rows = G.map((r, ri) => `<tr><td class="side">${ri === 1 || ri === 2 ? vs[0] + ' = 1' : ''}</td><td class="side">${ri >= 2 ? vs[1] + ' = 1' : ''}</td>` +
      G.map(c => { const m = parseInt(r + c, 2); const v = val(m); return `<td class="cell ${v ? 'one' : ''}"><small>${r}${c}</small>${v}</td>`; }).join('') + '</tr>').join('');
    return `<div class="bl-scroll"><table class="bl-km">${head}${rows}</table></div>`;
  }

  // minimálne pokrytie: implikanty ako reťazce '01-…', T = mintermy, ktoré treba pokryť
  function minimizeN(mask, n, dnf) {
    const N = 1 << n;
    const T = U.range(N).filter(m => ((mask >> m) & 1) === (dnf ? 1 : 0));
    const cubes = [];
    const gen = pre => { if (pre.length === n) { cubes.push(pre); return; } ['0', '1', '-'].forEach(c => gen(pre + c)); };
    gen('');
    const cov = c => U.range(N).filter(m => c.split('').every((ch, i) => ch === '-' || +ch === ((m >> (n - 1 - i)) & 1)));
    const Tset = new Set(T);
    const impl = cubes.filter(c => cov(c).every(m => Tset.has(m)));
    const contains = (big, small) => big.split('').every((ch, i) => ch === '-' || ch === small[i]);
    const primes = impl.filter(c => !impl.some(d => d !== c && contains(d, c)));
    const tIdx = new Map(T.map((m, i) => [m, i]));
    const pm = primes.map(c => cov(c).reduce((s, m) => s | (1 << tIdx.get(m)), 0));
    const full = T.length >= 31 ? -1 : (1 << T.length) - 1;
    const lits = c => c.split('').filter(ch => ch !== '-').length;
    let best = null, bestCost = Infinity;
    if (!T.length) return { cubes: [], lits: 0, terms: 0 };
    for (let s = 1; s < (1 << primes.length); s++) {
      let m = 0, cost = 0, cnt = 0;
      for (let i = 0; i < primes.length; i++) if (s & (1 << i)) { m |= pm[i]; cost += lits(primes[i]); cnt++; }
      if (m !== full) continue;
      const c2 = cost * 100 + cnt;
      if (c2 < bestCost) { bestCost = c2; best = primes.filter((_, i) => s & (1 << i)); }
    }
    return { cubes: best, lits: best.reduce((s, c) => s + lits(c), 0), terms: best.length };
  }

  return { INF, fmtD, draw, vlab, mat, adjW, dijkstra, floyd, prim, kruskal, rootedCount, laplaceCount, huffman, colorNum, edgeColorNum, hamiltonian, layers, kmap4, minimizeN };
})();

// ---------- spoločné ----------
F.text = (k, ph = '') => `<input type="text" class="num wide" data-k="${k}" placeholder="${ph}" autocomplete="off">`;
const skNum = s => { const t = String(s ?? '').trim().replace(',', '.'); return t === '' ? null : Number(t); };
const skPts = (wrong, total) => wrong === 0 ? 5 : total > 0 && wrong <= Math.ceil(total * 0.1) ? 4 : wrong <= Math.ceil(total * 0.25) ? 3 : wrong <= Math.ceil(total * 0.4) ? 2 : wrong <= Math.ceil(total * 0.6) ? 1 : 0;
const skEdgeLab = (g, i) => { const [a, b, w] = g.edges[i]; return `${g.directed ? '(' : '{'}${g.labels[a - 1]}, ${g.labels[b - 1]}${g.directed ? ')' : '}'}${w !== undefined ? ' – ' + w : ''}`; };
// postupnosť vrcholov z textu „v1 v3 v2“, „1, 3, 2“, „A C B“
const skSeq = (s, labels) => String(s || '').split(/[\s,;→>-]+/).filter(Boolean).map(t => {
  const i = labels.findIndex(l => l.toLowerCase() === t.toLowerCase());
  if (i >= 0) return i;
  const k = Number(t.replace(/^v/i, ''));
  return Number.isInteger(k) && k >= 1 && k <= labels.length && labels[0] === 'v1' ? k - 1 : (labels[0] === 'v0' && Number.isInteger(k) ? k : -1);
});

function skRandomGraph(n, extra, wmax) {
  const edges = Graph.randomConnected(n, extra);
  return { labels: SK.vlab(n), pos: Draw.circlePos(n, 300), edges: edges.map(([a, b]) => [a + 1, b + 1, U.rnd(1, wmax)]) };
}

// =======================
// 1. MINIMÁLNA KOSTRA – PRIM / KRUSKAL
// =======================
reg('mst', 'graph', 'Minimálna kostra (Prim, Kruskal)',
  'Hranovo ohodnotený graf, postup algoritmu a váha kostry.', opt => {
    const g = opt ? opt.g : skRandomGraph(U.rnd(6, 7), U.rnd(4, 6), 9);
    const algo = opt ? opt.algo : U.pick(['prim', 'kruskal']);
    const start = opt ? (opt.start ?? 0) : 0;
    const PR = SK.prim(g, start), K = SK.kruskal(g);
    const W = PR.weight;
    const n = g.labels.length;
    const statement = opt?.text || (algo === 'prim'
      ? `Pomocou Primovho algoritmu (začnite vo vrchole ${g.labels[start]}, pri rovnakej váhe rešpektujte očíslovanie vrcholov) určte minimálnu kostru grafu na obrázku a jej váhu w(T).`
      : 'Pomocou Kruskalovho (pažravého) algoritmu určte minimálnu kostru grafu na obrázku a jej váhu w(T).');
    const steps = algo === 'prim'
      ? `<p><b>Primov algoritmus</b> zo ${g.labels[start]}: v každom kroku pridáme najlacnejšiu hranu, ktorá spája strom s vrcholom mimo stromu.</p>` +
        Blocks.table(['krok', 'pridaná hrana', 'váha', 'nový vrchol'], PR.steps.map((s, i) => [i + 1, skEdgeLab(g, s.i).replace(/ – \d+$/, ''), s.w, g.labels[s.out]]))
      : `<p><b>Kruskalov algoritmus:</b> hrany usporiadame podľa váhy a postupne berieme tie, ktoré nevytvoria kružnicu.</p>` +
        Blocks.table(['hrana', 'váha', 'výsledok'], K.rows.filter(r => r.st !== 'skip').map(r => [skEdgeLab(g, r.i).replace(/ – \d+$/, ''), g.edges[r.i][2], r.st === 'ok' ? '✓ berieme' : '✗ kružnica']));
    const T = new Set(algo === 'prim' ? PR.edges : K.edges);
    return {
      title: algo === 'prim' ? 'Minimálna kostra – Primov algoritmus' : 'Minimálna kostra – Kruskalov algoritmus',
      statement: statement + SK.draw(g),
      form: F.part('a) Váha minimálnej kostry w(T)', 3, F.num('w')) +
        F.part(`b) Hrany minimálnej kostry (${n - 1} hrán)`, 2, F.chips('e', g.edges.map((e, i) => ({ v: i, l: skEdgeLab(g, i) })))),
      check(root) {
        const w = read.num(root, 'w'), sel = read.chips(root, 'e').map(Number);
        markChips(root, 'e', [...T]);
        // akceptujeme ľubovoľnú minimálnu kostru
        const par = U.range(n), find = x => par[x] === x ? x : (par[x] = find(par[x]));
        let tree = sel.length === n - 1;
        sel.forEach(i => { const [a, b] = g.edges[i]; const ra = find(a - 1), rb = find(b - 1); if (ra === rb) tree = false; else par[ra] = rb; });
        const sw = sel.reduce((s, i) => s + g.edges[i][2], 0);
        const okE = tree && sw === W;
        return result([
          P('a) w(T)', w === W ? 3 : 0, 3, w, W),
          P('b) hrany kostry', okE ? 2 : 0, 2, sel.length ? `${sel.length} hrán, súčet ${sw}${okE ? '' : tree ? ' – kostra nie je minimálna' : ' – nie je to kostra'}` : null, [...T].map(i => skEdgeLab(g, i).replace(/ – \d+$/, '')).join(', '))
        ]);
      },
      solution: steps + `<p>Minimálna kostra (zvýraznená) má váhu <b>w(T) = ${W}</b>.</p>` + SK.draw(g, { hl: T }) +
        `<p class="muted">Kontrola: kostra na ${n} vrcholoch má vždy ${n - 1} hrán. Prim aj Kruskal dajú rovnakú váhu.</p>`
    };
  });

// =======================
// 2. DIJKSTRA
// =======================
reg('dijkstra', 'graph', 'Dijkstrov algoritmus',
  'Dĺžky minimálnych ciest z jedného vrchola.', opt => {
    const g = opt ? opt.g : skRandomGraph(U.rnd(6, 7), U.rnd(3, 6), 12);
    const src = opt ? (opt.src ?? 0) : 0;
    const R = SK.dijkstra(g, src);
    const n = g.labels.length, others = U.range(n).filter(i => i !== src);
    const rows = R.steps.map((s, k) => [k + 1, `<b>${g.labels[s.u]}</b>`, ...U.range(n).map(v => {
      const fixedBefore = k > 0 && R.steps[k - 1].done[v];
      return fixedBefore ? '–' : v === s.u ? `<b>${SK.fmtD(s.d[v])}</b>` : SK.fmtD(s.d[v]);
    })]);
    const path = v => { const p = []; for (let x = v; x >= 0; x = R.prev[x]) p.unshift(g.labels[x]); return p.join(' → '); };
    return {
      title: 'Dĺžky minimálnych ciest – Dijkstra',
      statement: (opt?.text || `Pomocou Dijkstrovho algoritmu určte dĺžky minimálnych ciest z vrchola ${g.labels[src]} do všetkých ostatných vrcholov.`) + SK.draw(g),
      form: F.part(`Vzdialenosti d(${g.labels[src]}, v)`, 5,
        `<div class="assign">${others.map(v => `<label>${g.labels[v]}: ${F.num('d' + v)}</label>`).join('')}</div>`, 'Za každú chybnú hodnotu sa strháva.'),
      check(root) {
        const wrong = others.filter(v => read.num(root, 'd' + v) !== R.d[v]);
        return result([P('vzdialenosti', skPts(wrong.length, others.length), 5,
          wrong.length ? `chyba pri ${wrong.map(v => g.labels[v]).join(', ')}` : 'všetky správne',
          others.map(v => `${g.labels[v]}: ${SK.fmtD(R.d[v])}`).join(', '))]);
      },
      solution: `<p>V každom kroku <b>natrvalo</b> označíme vrchol s najmenšou dočasnou hodnotou (tučne) a cez neho zlepšíme ostatné hodnoty.</p>` +
        `<div class="bl-scroll">${Blocks.table(['krok', 'označený', ...g.labels], rows)}</div>` +
        Blocks.table(['vrchol', 'd', 'minimálna cesta'], others.map(v => [g.labels[v], `<b>${SK.fmtD(R.d[v])}</b>`, path(v)]))
    };
  });

// =======================
// 3. FLOYD
// =======================
reg('floyd', 'graph', 'Floydov algoritmus (dištančná matica)',
  'Matice D⁽⁰⁾ … D⁽ⁿ⁾ pre ohodnotený digraf.', opt => {
    let g = opt?.g;
    if (!g) {
      const n = U.rnd(4, 5);
      const edges = [];
      for (let i = 1; i <= n; i++) edges.push([i, i % n + 1, U.rnd(1, 9)]);
      for (let t = 0; t < n; t++) {
        const a = U.rnd(1, n), b = U.rnd(1, n);
        if (a !== b && !edges.some(e => e[0] === a && e[1] === b)) edges.push([a, b, U.rnd(1, 9)]);
      }
      g = { labels: SK.vlab(n), pos: Draw.circlePos(n, 260), edges, directed: true };
    }
    const n = g.labels.length, R = SK.floyd(g);
    const cells = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) cells.push([i, j]);
    const input = `<div class="bl-scroll"><table class="mx-in"><tr><th></th>${g.labels.map(l => `<th>${l}</th>`).join('')}</tr>` +
      U.range(n).map(i => `<tr><th>${g.labels[i]}</th>${U.range(n).map(j => `<td>${i === j ? '0' : `<input type="text" class="num tiny" data-k="m${i}_${j}" autocomplete="off">`}</td>`).join('')}</tr>`).join('') + '</table></div>';
    const parse = s => { const t = String(s || '').trim().toLowerCase(); if (['∞', 'inf', 'oo', '-', 'x', 'nek'].includes(t)) return SK.INF; return t === '' ? null : Number(t.replace(',', '.')); };
    return {
      title: 'Dištančná matica – Floydov algoritmus',
      statement: (opt?.text || 'Pomocou Floydovho algoritmu určte pre hranovo ohodnotený digraf na obrázku dĺžky minimálnych spojení medzi všetkými dvojicami vrcholov (dištančnú maticu).') + SK.draw(g),
      form: F.part('Dištančná matica D', 5, input, 'Riadok = odkiaľ, stĺpec = kam. Ak spojenie neexistuje, napíš ∞ (alebo inf).'),
      check(root) {
        const wrong = cells.filter(([i, j]) => parse(root.querySelector(`[data-k="m${i}_${j}"]`).value) !== R.D[i][j]);
        return result([P('dištančná matica', skPts(wrong.length, cells.length), 5,
          wrong.length ? `${wrong.length} chybných políčok` : 'všetko správne', 'pozri maticu D v riešení')]);
      },
      solution: `<p>D⁽⁰⁾ je matica váh (∞ = hrana neexistuje). V kroku k skúšame ísť cez vrchol ${g.labels[0]}, …: d<sub>ij</sub> := min(d<sub>ij</sub>, d<sub>ik</sub> + d<sub>kj</sub>). Zmenené políčka sú zvýraznené.</p>` +
        `<div class="mx-row">${R.all.map((M, k) => `<div><p><b>D⁽${k}⁾</b>${k ? ` (cez ${g.labels[k - 1]})` : ''}</p>${SK.mat(M, g.labels, (i, j) => R.changed[k].includes(i * n + j) ? 'hl' : '')}</div>`).join('')}</div>` +
        `<p><b>Dištančná matica</b> je posledná matica D⁽${n}⁾.</p>`
    };
  });

// =======================
// 4. KOREŇOVÉ KOSTRY DIGRAFU
// =======================
reg('rooted-trees', 'graph', 'Počet koreňových kostier digrafu',
  'Maticová veta o kostrách pre digraf s daným koreňom.', opt => {
    let g = opt?.g, r = opt?.root ?? 0, R;
    for (let t = 0; !opt && t < 300; t++) {
      const n = U.rnd(4, 5), edges = [];
      U.range(n * 2).forEach(() => { const a = U.rnd(1, n), b = U.rnd(1, n); if (a !== b && !edges.some(e => e[0] === a && e[1] === b)) edges.push([a, b]); });
      g = { labels: SK.vlab(n), pos: Draw.circlePos(n, 240), edges, directed: true };
      r = U.rnd(0, n - 1);
      R = SK.rootedCount(g, r);
      if (R.count >= 2 && R.count <= 12) break;
    }
    R = SK.rootedCount(g, r);
    const n = g.labels.length;
    // jedna kostra: prehľadávanie do šírky z koreňa
    const seen = new Set([r]), q = [r], tree = [];
    while (q.length) { const u = q.shift(); g.edges.forEach(([a, b], i) => { if (a - 1 === u && !seen.has(b - 1)) { seen.add(b - 1); q.push(b - 1); tree.push(i); } }); }
    const lab = g.labels;
    return {
      title: 'Koreňové kostry digrafu',
      statement: (opt?.text || `Pre digraf na obrázku vypočítajte počet rôznych koreňových kostier s koreňom vo vrchole ${lab[r]} a aspoň jednu z nich znázornite.`) + SK.draw(g),
      form: F.part(`Počet koreňových kostier s koreňom ${lab[r]}`, 5, F.num('k')),
      check(root) {
        const k = read.num(root, 'k');
        return result([P('počet kostier', k === R.count ? 5 : 0, 5, k, R.count)]);
      },
      solution: `<p>Zostavíme maticu <b>D⁻ − A</b>: na diagonále sú vstupné stupne, mimo nej −(počet hrán z v<sub>i</sub> do v<sub>j</sub>).</p>` +
        U.matrix(R.L, lab, lab) +
        `<p>Vynecháme riadok a stĺpec koreňa ${lab[r]} a vypočítame determinant:</p>` +
        U.matrix(R.M, R.idx.map(i => lab[i]), R.idx.map(i => lab[i])) +
        `<p>Počet koreňových kostier s koreňom ${lab[r]} = det = <b>${R.count}</b>.</p>` +
        (seen.size === n ? `<p>Jedna z nich (hrany vedú od koreňa):</p>${SK.draw(g, { hl: new Set(tree) })}` : '<p>Z koreňa sa nedá dostať do všetkých vrcholov, kostra neexistuje.</p>') +
        `<p class="muted">Pozor: hrany kostry musia smerovať <b>od koreňa</b>, do každého iného vrchola vchádza práve jedna hrana kostry.</p>`
    };
  });

// =======================
// 5. HUFFMAN – binárny strom s minimálnou vonkajšou w-dĺžkou
// =======================
reg('huffman', 'graph', 'Huffmanov kód (minimálna w-dĺžka)',
  'Binárny strom s minimálnou vonkajšou w-dĺžkou a optimálny kód.', opt => {
    let syms, p;
    if (opt) { syms = opt.syms; p = opt.p.map(x => Math.round(x * 100)); }
    else {
      const k = U.rnd(6, 8);
      syms = 'ABCDEFGH'.slice(0, k).split('');
      do { p = U.range(k).map(() => U.rnd(1, 30)); } while (p.reduce((a, b) => a + b, 0) > 100);
      const s = p.reduce((a, b) => a + b, 0);
      p[U.rnd(0, k - 1)] += 100 - s;
    }
    const H = SK.huffman(syms, p);
    const Lstr = (H.L100 / 100).toFixed(2).replace('.', ',');
    const ask = opt?.ask || syms;
    const pS = x => (x / 100).toFixed(2).replace('.', ',');
    return {
      title: 'Binárny strom s minimálnou vonkajšou w-dĺžkou',
      statement: (opt?.text || `Zostrojte binárny strom s minimálnou vonkajšou w-dĺžkou, ktorého listy sú ohodnotené pravdepodobnosťami z tabuľky. Určte jeho vonkajšiu w-dĺžku a napíšte optimálny kód pre signály ${ask.join(', ')}.`) +
        Blocks.table(['znak', ...syms], [['p', ...p.map(pS)]]),
      form: F.part('a) Vonkajšia w-dĺžka stromu', 2, F.text('L', 'napr. 2,64')) +
        F.part('b) Dĺžky kódových slov', 3, `<div class="assign">${syms.map((s, i) => `<label>${s}: ${F.num('l' + i)}</label>`).join('')}</div>`,
          'Dĺžka slova = hĺbka listu v strome. Pri rovnakých pravdepodobnostiach môže vyjsť viac správnych stromov.'),
      check(root) {
        const L = skNum(read.text(root, 'L'));
        const ls = syms.map((_, i) => read.num(root, 'l' + i));
        const filled = ls.every(x => Number.isInteger(x) && x > 0);
        const kraft = filled && Math.abs(ls.reduce((s, l) => s + Math.pow(2, -l), 0) - 1) < 1e-9;
        const w = filled ? ls.reduce((s, l, i) => s + l * p[i], 0) : null;
        const okL = filled && kraft && w === H.L100;
        return result([
          P('a) w-dĺžka', L !== null && Math.abs(L * 100 - H.L100) < 0.5 ? 2 : 0, 2, L, Lstr),
          P('b) dĺžky slov', okL ? 3 : 0, 3, filled ? ls.join(', ') + (okL ? '' : !kraft ? ' – takýto binárny strom neexistuje' : ` – w-dĺžka ${(w / 100).toFixed(2)}, nie je minimálna`) : 'nevyplnené',
            H.len.join(', '))
        ]);
      },
      solution: `<p><b>Huffmanov postup:</b> vždy spojíme dva vrcholy s najmenšími pravdepodobnosťami do nového vrchola so súčtom.</p><ol class="steps">` +
        H.steps.map(s => `<li>${s.a.name} (${pS(s.a.p)}) + ${s.b.name} (${pS(s.b.p)}) → ${s.z.name} (${pS(s.z.p)})</li>`).join('') + '</ol>' +
        `<p>Ľavá hrana = 0, pravá = 1. Kód signálu je cesta od koreňa k listu:</p>` +
        Blocks.table(['znak', 'p', 'kód', 'dĺžka'], syms.map((s, i) => [ask.includes(s) ? `<b>${s}</b>` : s, pS(p[i]), `<code>${H.code[i]}</code>`, H.len[i]])) +
        `<p>Vonkajšia w-dĺžka = Σ p<sub>i</sub> · l<sub>i</sub> = <b>${Lstr}</b>.</p>` +
        `<p class="muted">Kódy sa môžu líšiť (výmena 0 a 1, iné poradie pri rovnakých pravdepodobnostiach), ale w-dĺžka je vždy rovnaká.</p>`
    };
  });

// =======================
// 6. CHROMATICKÉ ČÍSLO A INDEX
// =======================
reg('chromatic', 'graph', 'Chromatické číslo a chromatický index',
  'Farbenie vrcholov a hrán, eulerovský a hamiltonovský graf.', opt => {
    let n, edges, pos, labels;
    if (opt) { n = opt.n; edges = opt.edges.map(([a, b]) => [a - 1, b - 1]); pos = opt.pos; labels = opt.labels || SK.vlab(n); }
    else { n = U.rnd(6, 7); edges = Graph.randomConnected(n, U.rnd(3, 6)); pos = Draw.circlePos(n, 280); labels = SK.vlab(n); }
    const C = SK.colorNum(n, edges), E = SK.edgeColorNum(n, edges);
    const deg = U.range(n).map(v => edges.filter(e => e.includes(v)).length), D = Math.max(...deg);
    const extra = !!opt?.extra;
    const euler = deg.every(d => d % 2 === 0) && Graph.dist(n, edges)[0].every(x => x < Infinity && x >= 0);
    const ham = SK.hamiltonian(n, edges);
    const g = { labels, pos, edges: edges.map(([a, b]) => [a + 1, b + 1]) };
    const colors = ['#2563eb', '#dc2626', '#16a34a', '#d97706', '#9333ea', '#0891b2'];
    const yesno = (k, b) => [read => null, b];
    const form = F.part('a) Chromatické číslo χ(G)', extra ? 1 : 3, F.num('x')) +
      F.part("b) Chromatický index χ'(G)", extra ? 1 : 2, F.num('y')) +
      (extra ? F.part('c) Je G eulerovský?', 1, F.yesNo('e')) + F.part('d) Je G hamiltonovský?', 1, F.yesNo('h')) + F.part('e) Je G planárny?', 1, F.yesNo('p')) : '');
    return {
      title: extra ? 'Farbenie a vlastnosti grafu' : 'Chromatické číslo a index',
      statement: (opt?.text || 'Určte chromatické číslo χ(G) a chromatický index χ\'(G) grafu G na obrázku.') + (opt?.noDraw ? '' : SK.draw(g, { nodeCls: () => '' })),
      form,
      check(root) {
        const x = read.num(root, 'x'), y = read.num(root, 'y');
        const parts = [P('a) χ(G)', x === C.k ? (extra ? 1 : 3) : 0, extra ? 1 : 3, x, C.k), P("b) χ'(G)", y === E.k ? (extra ? 1 : 2) : 0, extra ? 1 : 2, y, E.k)];
        if (extra) {
          [['e', 'c) eulerovský', euler], ['h', 'd) hamiltonovský', !!ham], ['p', 'e) planárny', opt.planar]].forEach(([k, l, b]) => {
            const u = read.one(root, k);
            markChips(root, k, [b ? 'y' : 'n']);
            parts.push(P(l, u === (b ? 'y' : 'n') ? 1 : 0, 1, yn(u), YN(b)));
          });
        }
        return result(parts);
      },
      solution: `<p>Stupne vrcholov: ${labels.map((l, i) => `${l}: ${deg[i]}`).join(', ')} → Δ(G) = ${D}.</p>` +
        `<p><b>χ(G) = ${C.k}</b>. Farbenie vrcholov (rovnaká farba = rovnaké číslo): ${labels.map((l, i) => `${l} → ${C.col[i] + 1}`).join(', ')}.` +
        (C.k >= 3 ? ' Menej farieb nestačí, lebo graf obsahuje ' + (C.k === 3 ? 'kružnicu nepárnej dĺžky (napr. trojuholník).' : 'podgraf, ktorý potrebuje toľko farieb.') : C.k === 2 ? ' Graf je bipartitný (nemá nepárnu kružnicu).' : '') + '</p>' +
        SK.draw(g, { nodeCls: i => 'c' + C.col[i] }) +
        `<p><b>χ'(G) = ${E.k}</b>. Podľa Vizingovej vety je χ'(G) = Δ alebo Δ + 1, tu ${E.k === D ? 'stačí Δ = ' + D + ' farieb' : 'treba Δ + 1 = ' + (D + 1) + ' farieb'}. ` +
        `Farbenie hrán: ${edges.map(([a, b], i) => `{${labels[a]}, ${labels[b]}} → ${E.col[i] + 1}`).join(', ')}.</p>` +
        (extra ? `<ul><li><b>${euler ? 'Je' : 'Nie je'} eulerovský</b> – ${euler ? 'je súvislý a všetky stupne sú párne.' : 'má vrchol nepárneho stupňa (' + labels.filter((_, i) => deg[i] % 2).join(', ') + ').'}</li>` +
          `<li><b>${ham ? 'Je' : 'Nie je'} hamiltonovský</b> – ${ham ? 'hamiltonovská kružnica: ' + [...ham, ham[0]].map(i => labels[i]).join(' – ') : opt.hamWhy || 'neexistuje kružnica cez všetky vrcholy.'}</li>` +
          `<li><b>${opt.planar ? 'Je' : 'Nie je'} planárny</b> – ${opt.planarWhy}</li></ul>` : '')
    };
  });

// =======================
// 7. ACYKLICKÝ DIGRAF
// =======================
reg('acyclic', 'graph', 'Je digraf acyklický?',
  'Odoberanie vrcholov bez vstupných hrán, topologické očíslovanie.', opt => {
    let g = opt?.g;
    if (!g) {
      const n = U.rnd(6, 8), perm = U.shuffle(U.range(n)), edges = [];
      for (let t = 0; t < n + 4; t++) {
        let a = U.rnd(0, n - 2), b = U.rnd(a + 1, n - 1);
        if (!edges.some(e => e[0] === perm[a] + 1 && e[1] === perm[b] + 1)) edges.push([perm[a] + 1, perm[b] + 1]);
      }
      if (U.chance(0.45)) { const e = U.pick(edges); edges.push([e[1], e[0]]); }
      g = { labels: SK.vlab(n), pos: Draw.circlePos(n, 280), edges, directed: true };
    }
    const n = g.labels.length, R = SK.layers(g), acyc = !R.rest.length;
    const order = R.layers.flat();
    const lab = g.labels;
    return {
      title: 'Acyklickosť digrafu',
      statement: (opt?.text || 'Rozhodnite, či digraf na obrázku je acyklický. Svoje kroky výpočtu riadne popíšte a zdôvodnite svoj záver.') + SK.draw(g),
      form: F.part('a) Je digraf acyklický?', 3, F.yesNo('a')) +
        F.part('b) Dôkaz', 2, F.text('s', 'napr. v1 v3 v2 …'),
          'Ak je acyklický: napíš všetky vrcholy v topologickom poradí (každá hrana ide dopredu). Ak nie je: napíš vrcholy jedného cyklu.'),
      check(root) {
        const a = read.one(root, 'a');
        markChips(root, 'a', [acyc ? 'y' : 'n']);
        const s = skSeq(read.text(root, 's'), lab);
        if (!acyc && s.length > 2 && s[0] === s[s.length - 1]) s.pop(); // cyklus zapísaný aj s návratom do začiatku
        const has = (x, y) => g.edges.some(([p, q]) => p - 1 === x && q - 1 === y);
        let ok = false;
        if (s.length && !s.includes(-1)) {
          if (acyc) ok = s.length === n && new Set(s).size === n && g.edges.every(([p, q]) => s.indexOf(p - 1) < s.indexOf(q - 1));
          else ok = s.length >= 2 && new Set(s).size === s.length && s.every((x, i) => has(x, s[(i + 1) % s.length]));
        }
        return result([
          P('a) acyklický', a === (acyc ? 'y' : 'n') ? 3 : 0, 3, yn(a), YN(acyc)),
          P('b) poradie / cyklus', ok ? 2 : 0, 2, read.text(root, 's') || null, acyc ? order.map(i => lab[i]).join(' ') : R.cycle.map(i => lab[i]).join(' → ') + ' → ' + lab[R.cycle[0]])
        ]);
      },
      solution: `<p><b>Veta:</b> digraf je acyklický práve vtedy, keď každý jeho neprázdny podgraf má vrchol so vstupným stupňom 0. Preto opakovane odoberáme vrcholy, do ktorých nevchádza žiadna hrana:</p><ol class="steps">` +
        R.layers.map((L, i) => `<li>vrstva ${i + 1}: ${L.map(v => lab[v]).join(', ')}</li>`).join('') + '</ol>' +
        (acyc ? `<p>Odobrali sme všetky vrcholy, digraf je <b>acyklický</b>. Topologické poradie: ${order.map(i => lab[i]).join(', ')} – každá hrana vedie z nižšej vrstvy do vyššej.</p>`
          : `<p>Zostali vrcholy ${R.rest.map(v => lab[v]).join(', ')}, z ktorých má každý vstupnú hranu, preto digraf <b>nie je acyklický</b>. Cyklus: ${R.cycle.map(i => lab[i]).join(' → ')} → ${lab[R.cycle[0]]}.</p>`)
    };
  });

// =======================
// 8. ČUM S DELITEĽNOSŤOU – EXTRÉMNE PRVKY, ZVÄZ
// =======================
reg('poset-div', 'rel', 'Najmenší, najväčší, minimálne a maximálne prvky',
  'Množina čísel s reláciou „delí“, je to zväz?', opt => {
    let A;
    if (opt) A = opt.A;
    else {
      const N = U.pick([72, 96, 120, 144, 180]);
      const ds = U.range(N).map(i => i + 1).filter(d => N % d === 0 && d > 1);
      A = U.sample(ds, U.rnd(6, 8)).sort((a, b) => a - b);
    }
    const lab = A.map(String);
    const PO = Poset.make(lab, (i, j) => A[j] % A[i] === 0);
    const minimal = U.range(A.length).filter(i => !U.range(A.length).some(j => PO.lt(j, i)));
    const maximal = U.range(A.length).filter(i => !U.range(A.length).some(j => PO.lt(i, j)));
    const least = PO.bottom ?? -1, great = PO.top ?? -1;
    const opts1 = [{ v: -1, l: 'neexistuje' }, ...A.map((a, i) => ({ v: i, l: String(a) }))];
    const optsM = A.map((a, i) => ({ v: i, l: String(a) }));
    // doplnenie na zväz: uzáver na nsd a nsn
    const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a / gcd(a, b) * b;
    let cl = [...A], grew = true;
    while (grew) {
      grew = false;
      for (const a of cl) for (const b of cl) for (const c of [gcd(a, b), lcm(a, b)]) if (!cl.includes(c)) { cl.push(c); grew = true; }
    }
    const added = cl.filter(x => !A.includes(x)).sort((a, b) => a - b);
    const why = [];
    if (!PO.isLattice) {
      for (let i = 0; i < A.length && why.length < 3; i++) for (let j = i + 1; j < A.length && why.length < 3; j++) {
        if (PO.sup(i, j) < 0) why.push(`spojenie ${A[i]} ∨ ${A[j]} neexistuje`);
        else if (PO.inf(i, j) < 0) why.push(`priesek ${A[i]} ∧ ${A[j]} neexistuje`);
      }
    }
    const nm = ix => ix.map(i => A[i]).join(', ');
    return {
      title: 'Extrémne prvky a zväz',
      statement: opt?.text || `Nech A = {${A.join(', ')}} a | je relácia „delí“. Nájdite najmenší, najväčší, minimálne a maximálne prvky čiastočne usporiadanej množiny (A; |). Je to zväz?`,
      form: F.part('a) Najmenší prvok', 1, F.radio('a', opts1)) + F.part('b) Najväčší prvok', 1, F.radio('b', opts1)) +
        F.part('c) Minimálne prvky', 1, F.chips('c', optsM)) + F.part('d) Maximálne prvky', 1, F.chips('d', optsM)) +
        F.part('e) Je (A; |) zväz?', 1, F.yesNo('z')),
      check(root) {
        const a = read.one(root, 'a'), b = read.one(root, 'b');
        const c = read.chips(root, 'c').map(Number), d = read.chips(root, 'd').map(Number), z = read.one(root, 'z');
        markChips(root, 'a', [least]); markChips(root, 'b', [great]); markChips(root, 'c', minimal); markChips(root, 'd', maximal); markChips(root, 'z', [PO.isLattice ? 'y' : 'n']);
        const nmS = v => v === null ? null : +v < 0 ? 'neexistuje' : A[+v];
        return result([
          P('a) najmenší', a !== null && +a === least ? 1 : 0, 1, nmS(a), least < 0 ? 'neexistuje' : A[least]),
          P('b) najväčší', b !== null && +b === great ? 1 : 0, 1, nmS(b), great < 0 ? 'neexistuje' : A[great]),
          P('c) minimálne', U.setEq(c, minimal) ? 1 : 0, 1, c.length ? nm(c) : null, nm(minimal)),
          P('d) maximálne', U.setEq(d, maximal) ? 1 : 0, 1, d.length ? nm(d) : null, nm(maximal)),
          P('e) zväz', z === (PO.isLattice ? 'y' : 'n') ? 1 : 0, 1, yn(z), YN(PO.isLattice))
        ]);
      },
      solution: `<p>Relácia „delí“ na kladných číslach je reflexívna, antisymetrická a tranzitívna, takže (A; |) je ČUM. Hasseho diagram:</p>` +
        Draw.hasse(lab, PO.level, PO.covers) +
        `<ul><li>Minimálne prvky (nič pod nimi): <b>${nm(minimal)}</b>; ${least < 0 ? 'najmenší prvok <b>neexistuje</b> (minimálnych je viac)' : `najmenší prvok je <b>${A[least]}</b>`}.</li>` +
        `<li>Maximálne prvky (nič nad nimi): <b>${nm(maximal)}</b>; ${great < 0 ? 'najväčší prvok <b>neexistuje</b>' : `najväčší prvok je <b>${A[great]}</b>`}.</li>` +
        `<li>${PO.isLattice ? '(A; |) <b>je zväz</b> – každá dvojica má spojenie (najmenší spoločný násobok v A) aj priesek (najväčší spoločný deliteľ v A).' :
          `(A; |) <b>nie je zväz</b>, napr. ${why.join(', ')}.${added.length ? ` Stačí doplniť prvky <b>${added.join(', ')}</b> (nsd a nsn všetkých dvojíc), potom je to zväz.` : ''}`}</li></ul>`
    };
  });

// =======================
// 9. BOOLOVSKÁ FUNKCIA 3 alebo 4 PREMENNÝCH – NDT, NKT, MDT, MKT
// =======================
reg('boolean4', 'logic', 'Boolovská funkcia 4 premenných (MDT, MKT)',
  'Karnaughova mapa 4 × 4, normálne a minimálne tvary.', opt => {
    const vs = opt?.vars || ['x', 'y', 'z', 'w'];
    const n = vs.length, N = 1 << n;
    let mask = 0;
    const bitsOf = m => U.range(n).map(i => (m >> (n - 1 - i)) & 1);
    if (opt?.formula) {
      const f = Logic.parse(opt.formula);
      U.range(N).forEach(m => { const b = bitsOf(m); if (Logic.ev(f, Object.fromEntries(vs.map((v, i) => [v.toLowerCase(), !!b[i]])))) mask |= 1 << m; });
    } else if (opt?.ones) opt.ones.forEach(t => { mask |= 1 << parseInt(t.join(''), 2); });
    else if (opt?.zeros) { mask = N === 32 ? -1 : (1 << N) - 1; opt.zeros.forEach(t => { mask &= ~(1 << parseInt(t.join(''), 2)); }); }
    else {
      const k = U.rnd(4, 7), ms = U.sample(U.range(N), k);
      if (U.chance(0.5)) ms.forEach(m => { mask |= 1 << m; });
      else { mask = (1 << N) - 1; ms.forEach(m => { mask &= ~(1 << m); }); }
    }
    const ask = opt?.ask || [['mdt', 3], ['mkt', 2]];
    const val = m => (mask >> m) & 1;
    const lv = vs.map(v => v.toLowerCase());
    const fn = v => !!val(lv.reduce((s, x, i) => s + (v[x] ? 1 << (n - 1 - i) : 0), 0));
    const ones = U.range(N).filter(m => val(m)), zeros = U.range(N).filter(m => !val(m));
    const lit = (m, i, dnf) => { const b = bitsOf(m)[i]; return dnf ? (b ? lv[i] : '¬' + lv[i]) : (b ? '¬' + lv[i] : lv[i]); };
    const ndt = ones.map(m => '(' + U.range(n).map(i => lit(m, i, true)).join(' ∧ ') + ')').join(' ∨ ') || '0';
    const nkt = zeros.map(m => '(' + U.range(n).map(i => lit(m, i, false)).join(' ∨ ') + ')').join(' ∧ ') || '1';
    const mdt = SK.minimizeN(mask, n, true), mkt = SK.minimizeN(mask, n, false);
    const mdtS = mdt.cubes.map(c => cubeStr(c, lv, true)).join(' ∨ ') || '0';
    const mktS = mkt.cubes.map(c => cubeStr(c, lv, false)).join(' ∧ ') || '1';
    const scoreMin = (s, dnf, max, best) => {
      const r = tryParse(s);
      if (r.err) return [0, r.err];
      const eq = Logic.equivFn(r.f, lv, fn), form = dnf ? Logic.isDNF(r.f) : Logic.isCNF(r.f);
      const nl = Logic.countLits(r.f), minimal = nl <= best.lits;
      const pts = eq && form && minimal ? max : eq && form ? Math.max(0, max - 1) : 0;
      return [pts, Logic.str(r.f) + (!eq ? ' (nerealizuje f)' : !form ? ` (nie je v ${dnf ? 'DT' : 'KT'})` : !minimal ? ` (nie je minimálny: ${nl} literálov, dá sa ${best.lits})` : '')];
    };
    const scoreFull = (s, dnf, max) => {
      const r = tryParse(s);
      if (r.err) return [0, r.err];
      const eq = Logic.equivFn(r.f, lv, fn);
      const full = (dnf ? Logic.isDNF(r.f) : Logic.isCNF(r.f)) && Logic.flat(r.f, dnf ? 'or' : 'and').every(c => {
        const ls = Logic.flat(c, dnf ? 'and' : 'or').map(l => Logic.str(l).replace('¬', ''));
        return ls.length === n && lv.every(v => ls.includes(v));
      });
      return [eq && full ? max : 0, Logic.str(r.f) + (!eq ? ' (nerealizuje f)' : !full ? ` (nie je úplný ${dnf ? 'NDT' : 'NKT'})` : '')];
    };
    const NAMES = { ndt: 'NDT', nkt: 'NKT', mdt: 'MDT', mkt: 'MKT' };
    const CORR = { ndt, nkt, mdt: mdtS, mkt: mktS };
    const PH = { ndt: 'úplné konjunkcie spojené ∨', nkt: 'úplné disjunkcie spojené ∧', mdt: 'napr. (¬x ∧ z) ∨ (y ∧ ¬w)', mkt: 'napr. (x ∨ ¬z) ∧ (¬y ∨ w)' };
    const desc = opt?.text || `Boolovská funkcia f(${lv.join(', ')}) nadobúda hodnotu 1 práve v argumentoch ${ones.map(m => '(' + bitsOf(m).join(', ') + ')').join(', ')}. Nájdite ${ask.map(([k]) => NAMES[k]).join(' a ')}.`;
    const tt = `<div class="bl-scroll"><table class="tt"><tr>${lv.map(v => `<th>${v}</th>`).join('')}<th class="main">f</th></tr>` +
      U.range(N).map(m => `<tr class="${val(m) ? 'hl' : ''}">${bitsOf(m).map(b => `<td>${b}</td>`).join('')}<td class="main">${val(m)}</td></tr>`).join('') + '</table></div>';
    return {
      title: 'Boolovská funkcia: ' + ask.map(([k]) => NAMES[k]).join(', '),
      statement: desc,
      form: ask.map(([k, p], i) => F.part(`${'abcd'[i]}) ${NAMES[k]}`, p, F.formula(k, PH[k]))).join(''),
      check(root) {
        return result(ask.map(([k, p], i) => {
          const s = read.text(root, k);
          const [pts, your] = k === 'ndt' ? scoreFull(s, true, p) : k === 'nkt' ? scoreFull(s, false, p) : scoreMin(s, k === 'mdt', p, k === 'mdt' ? mdt : mkt);
          return P(`${'abcd'[i]}) ${NAMES[k]}`, pts, p, your, CORR[k]);
        }));
      },
      solution: (opt?.formula ? `<p>Najprv pravdivostná tabuľka formuly (riadky s f = 1 sú zvýraznené):</p>` : '<p>Pravdivostná tabuľka (riadky s f = 1 sú zvýraznené):</p>') + tt +
        `<p><b>NDT</b> (z riadkov s f = 1): ${fm(ndt)}</p><p><b>NKT</b> (z riadkov s f = 0, premenná s hodnotou 1 sa neguje): ${fm(nkt)}</p>` +
        `<p><b>Karnaughova mapa</b> (riadky a stĺpce v poradí 00, 10, 11, 01, susedné políčka sa líšia v jednom bite, mapa sa „zatáča“ cez okraje):</p>` +
        (n === 4 ? SK.kmap4(val, lv) : Blocks.kmap(U.range(8).map(val).join(''))) +
        `<p>Jednotky pokryjeme čo najmenším počtom čo najväčších obdĺžnikov (1, 2, 4, 8 políčok) → <b>MDT:</b> ${fm(mdtS)}</p>` +
        `<p>Nuly pokryjeme rovnako, z každej skupiny je elementárna disjunkcia → <b>MKT:</b> ${fm(mktS)}</p>`
    };
  });

// =======================
// 10. PEVNÁ ÚLOHA (iba v skúškach) – áno/nie, čísla, výber
// =======================
reg('fixed-q', 'graph', 'Úloha zo skúšky', 'Pevné zadanie zo skúšky.', opt => {
  const o = opt || { title: 'Planárny graf', statement: 'Súvislý planárny graf má 6 vrcholov a 9 hrán. Na koľko oblastí rozdeľuje rovinu?', fields: [{ t: 'num', k: 'f', label: 'Počet oblastí', ans: 5, pts: 5 }], solution: '<p>n − m + f = 2 ⇒ f = 2 − 6 + 9 = <b>5</b>.</p>' };
  const fld = f => f.t === 'yn' ? F.yesNo(f.k) : f.t === 'num' ? F.num(f.k) : f.t === 'text' || f.t === 'list' ? F.text(f.k, f.ph || '') :
    f.t === 'choice' ? F.radio(f.k, f.opts) : F.chips(f.k, f.opts);
  return {
    title: o.title,
    statement: o.statement,
    form: o.fields.map(f => F.part(f.label, f.pts, fld(f), f.hint || '')).join(''),
    check(root) {
      return result(o.fields.map(f => {
        let ok = false, your = null, corr = '';
        if (f.t === 'yn') { const u = read.one(root, f.k); markChips(root, f.k, [f.ans ? 'y' : 'n']); ok = u === (f.ans ? 'y' : 'n'); your = yn(u); corr = YN(f.ans); }
        else if (f.t === 'num') { const u = read.num(root, f.k); ok = u === f.ans; your = u; corr = f.ans; }
        else if (f.t === 'list') {
          const u = read.text(root, f.k).split(/[\s,;]+/).filter(Boolean).map(Number);
          ok = u.length === f.ans.length && u.every((x, i) => x === f.ans[i]); your = u.length ? u.join(', ') : null; corr = f.ans.join(', ');
        } else if (f.t === 'choice') { const u = read.one(root, f.k); markChips(root, f.k, [f.ans]); ok = u === String(f.ans); your = u === null ? null : f.opts.find(x => String(x.v) === u)?.l; corr = f.opts.find(x => x.v === f.ans).l; }
        else { const u = read.chips(root, f.k); markChips(root, f.k, f.ans); ok = U.setEq(u, f.ans.map(String)); your = u.length ? u.map(v => f.opts.find(x => String(x.v) === v).l).join(', ') : null; corr = f.ans.map(v => f.opts.find(x => x.v === v).l).join(', '); }
        return P(f.label, ok ? f.pts : 0, f.pts, your, corr);
      }));
    },
    solution: o.solution
  };
});
Tasks['fixed-q'].hidden = true;

// nové úlohy patria ku skúške
['mst', 'dijkstra', 'floyd', 'rooted-trees', 'huffman', 'chromatic', 'acyclic', 'poset-div', 'boolean4', 'fixed-q'].forEach(id => { Tasks[id].zp = 3; });

// =======================
// RELÁCIE ZO SKÚŠOK
// =======================
REL_INF.push(
  { key: '|x-y|<=27-Z', set: 'ℤ', def: '|x − y| ≤ 27', fn: (x, y) => Math.abs(x - y) <= 27, p: {
    refl: [1, '|x − x| = 0 ≤ 27'], sym: [1, '|x − y| = |y − x|'],
    anti: [0, 'KP: (1, 2) ∈ R aj (2, 1) ∈ R, ale 1 ≠ 2'],
    trans: [0, 'KP: (0, 27) ∈ R, (27, 54) ∈ R, ale (0, 54) ∉ R, lebo |0 − 54| = 54 > 27'] } },
  { key: '|x-y|<=27-N', set: 'ℕ', def: '|x − y| ≤ 27', fn: (x, y) => Math.abs(x - y) <= 27, pos: true, p: {
    refl: [1, '|x − x| = 0 ≤ 27'], sym: [1, '|x − y| = |y − x|'],
    anti: [0, 'KP: (1, 2) ∈ R aj (2, 1) ∈ R, ale 1 ≠ 2'],
    trans: [0, 'KP: (1, 28) ∈ R, (28, 55) ∈ R, ale (1, 55) ∉ R, lebo |1 − 55| = 54 > 27'] } },
  { key: 'x|(2-y)', set: 'ℕ', def: 'x delí (2 − y)', fn: (x, y) => (2 - y) % x === 0, pos: true, p: {
    refl: [0, 'KP: (3, 3) ∉ R, lebo 3 nedelí 2 − 3 = −1 (x | 2 − x platí iba pre x = 1, 2)'],
    sym: [0, 'KP: (1, 3) ∈ R (1 | −1), ale (3, 1) ∉ R (3 nedelí 1)'],
    anti: [0, 'KP: (2, 4) ∈ R (2 | −2) aj (4, 2) ∈ R (4 | 0), ale 2 ≠ 4'],
    trans: [0, 'KP: (3, 5) ∈ R (3 | −3), (5, 7) ∈ R (5 | −5), ale (3, 7) ∉ R (3 nedelí −5)'] } },
  { key: 'x|(x+y)', set: 'A = {1, 2, 3, 4, 5}', setName: 'A', fin: [1, 2, 3, 4, 5], def: 'x delí (x + y)', fn: (x, y) => (x + y) % x === 0, p: {
    refl: [1, 'x | 2x pre každé x ∈ A'],
    sym: [0, 'KP: (1, 2) ∈ R (1 | 3), ale (2, 1) ∉ R (2 nedelí 3)'],
    anti: [1, 'x | (x + y) ⇔ x | y; z x | y a y | x pre kladné čísla vyplýva x = y'],
    trans: [1, 'x | (x + y) ⇔ x | y a „delí“ je tranzitívna: z y = kx a z = ly vyplýva z = (lk)x'] } },
  { key: '3|(2x+y)', set: 'ℤ', def: '3 delí (2x + y)', fn: (x, y) => (2 * x + y) % 3 === 0, p: {
    refl: [1, '2x + x = 3x'],
    sym: [1, '2y + x = 2(2x + y) − 3x, teda ak 3 | 2x + y, tak 3 | 2y + x'],
    anti: [0, 'KP: (0, 3) ∈ R (3 | 3) aj (3, 0) ∈ R (3 | 6), ale 0 ≠ 3'],
    trans: [1, '3 | 2x + y ⇔ y ≡ −2x ≡ x (mod 3); z y ≡ x a z ≡ y vyplýva z ≡ x, teda 3 | 2x + z'] } },
  { key: 'x2-y2', set: 'ℤ', def: 'x² − y² ≡ 0 (mod 2)', fn: (x, y) => Math.abs(x * x - y * y) % 2 === 0, p: {
    refl: [1, 'x² − x² = 0 je párne'],
    sym: [1, 'y² − x² = −(x² − y²)'],
    anti: [0, 'KP: (1, 3) ∈ R aj (3, 1) ∈ R (1 − 9 = −8), ale 1 ≠ 3'],
    trans: [1, 'x² − y² je párne ⇔ x a y majú rovnakú paritu; rovnaká parita je tranzitívna'] } },
  { key: 'x-y-odd', set: 'ℤ', def: 'x − y ≡ 1 (mod 2)', fn: (x, y) => Math.abs(x - y) % 2 === 1, p: {
    refl: [0, 'KP: (1, 1) ∉ R, lebo 1 − 1 = 0 je párne'],
    sym: [1, 'y − x = −(x − y) je tiež nepárne'],
    anti: [0, 'KP: (1, 2) ∈ R aj (2, 1) ∈ R, ale 1 ≠ 2'],
    trans: [0, 'KP: (1, 2) ∈ R, (2, 3) ∈ R, ale (1, 3) ∉ R, lebo 1 − 3 = −2 je párne'] } },
  { key: 'xy-odd', set: 'ℤ', def: 'x · y ≡ 1 (mod 2)', fn: (x, y) => Math.abs(x * y) % 2 === 1, p: {
    refl: [0, 'KP: (2, 2) ∉ R, lebo 2 · 2 = 4 je párne'],
    sym: [1, 'x · y = y · x'],
    anti: [0, 'KP: (1, 3) ∈ R aj (3, 1) ∈ R, ale 1 ≠ 3'],
    trans: [1, 'x · y nepárne ⇔ x aj y sú nepárne; potom sú nepárne aj x a z, teda x · z je nepárne'] } },
  { key: 'div-Z0', set: 'ℤ', def: 'x | y (existuje q ∈ ℤ, že y = x · q)', fn: (x, y) => x === 0 ? y === 0 : y % x === 0, p: {
    refl: [1, 'x = x · 1'],
    sym: [0, 'KP: (1, 2) ∈ R, ale 2 nedelí 1'],
    anti: [0, 'KP: 1 | −1 aj −1 | 1, ale 1 ≠ −1'],
    trans: [1, 'z y = x · q a z = y · r vyplýva z = x · (qr)'] } }
);

// =======================
// GRAFY Z FOTIEK ZADANÍ (súradnice podľa obrázkov)
// =======================
const SKG = (() => {
  const L = n => SK.vlab(n);
  const G18 = { labels: L(10), pos: [[1345, 1025], [1690, 1035], [1385, 1170], [1578, 1172], [1348, 1308], [1678, 1318], [1275, 1165], [1497, 1030], [1502, 1310], [1795, 1188]],
    edges: [[1, 8, 2], [8, 2, 5], [1, 7, 1], [1, 3, 7], [8, 3, 4], [8, 4, 8], [2, 4, 6], [2, 10, 1], [7, 3, 3], [7, 5, 8], [3, 5, 4], [3, 9, 3], [5, 4, 1], [4, 9, 4], [4, 6, 5], [9, 10, 3], [10, 6, 4], [5, 9, 6], [9, 6, 2]] };
  const DIG18 = { labels: L(5), pos: [[1355, 775], [1525, 775], [1705, 840], [1355, 885], [1525, 895]], directed: true,
    edges: [[2, 1], [1, 4], [4, 2], [2, 3], [2, 5], [3, 4], [5, 4]] };
  const gridPos = [[772, 822], [905, 822], [1040, 822], [772, 938], [905, 938], [1040, 938], [1173, 938], [905, 1055], [1040, 1055], [1173, 1055]];
  const gridE = [[1, 2, 18], [2, 3, 3], [1, 4, 10], [4, 5, 6], [1, 5, 20], [2, 4, 7], [2, 5, 5], [2, 6, 28], [3, 5, 5], [3, 6, 8], [5, 6, 2], [6, 7, 3], [5, 8, 17], [5, 9, 14], [6, 8, 11], [6, 9, 2], [6, 10, 7], [7, 9, 4], [7, 10, 1], [8, 9, 1], [9, 10, 3]];
  const GRID = { labels: L(10), pos: gridPos, edges: gridE };
  const GRIDABC = { labels: 'ABCDEFGHIJ'.split(''), pos: gridPos, edges: gridE };
  const S12 = { labels: U.range(9).map(i => 'v' + i), pos: [[735, 400], [600, 400], [470, 400], [470, 527], [470, 662], [600, 662], [735, 662], [735, 527], [600, 535]],
    edges: [[2, 1, 4], [1, 0, 5], [2, 0, 5, -55], [2, 3, 5], [1, 3, 5], [1, 8, 6], [1, 7, 6], [0, 7, 6], [3, 8, 4], [8, 7, 5], [3, 4, 5], [3, 5, 5], [8, 5, 6], [7, 5, 4], [7, 6, 4], [4, 5, 5], [5, 6, 4], [2, 4, 6, 45], [0, 6, 5, -45], [4, 6, 5, 55]]
      .map(([a, b, w, c]) => c === undefined ? [a + 1, b + 1, w] : [a + 1, b + 1, w, c]) };
  const S18D = { labels: L(11), pos: [[40, 362], [1135, 365], [525, 52], [285, 365], [780, 365], [525, 668], [525, 365], [195, 55], [930, 52], [195, 670], [900, 670]],
    edges: [[8, 3, 8], [3, 9, 2], [8, 1, 2], [9, 2, 10], [1, 10, 4], [10, 6, 12], [6, 11, 3], [11, 2, 11], [8, 4, 9], [8, 7, 5], [1, 3, 4], [4, 3, 8], [1, 4, 10], [4, 7, 1], [3, 7, 3],
      [3, 5, 5], [9, 7, 4], [9, 5, 8], [3, 2, 3], [7, 5, 6], [5, 2, 1], [1, 6, 7], [4, 10, 3], [4, 6, 11], [7, 10, 2], [7, 6, 6], [7, 11, 7], [5, 6, 5], [5, 11, 4], [6, 2, 2]] };
  const S20P = { labels: L(11), pos: [[193, 68], [672, 322], [463, 66], [465, 573], [266, 322], [962, 322], [463, 322], [68, 322], [772, 575], [195, 575], [795, 66]],
    edges: [[1, 3, 8], [3, 11, 2], [1, 8, 2], [11, 6, 10], [8, 10, 4], [10, 4, 1], [4, 9, 3], [9, 6, 11], [1, 5, 9], [1, 7, 5], [8, 3, 4], [5, 3, 8], [8, 5, 10], [5, 7, 12], [3, 7, 3],
      [3, 2, 5], [11, 7, 4], [11, 2, 8], [3, 6, 3], [7, 2, 6], [2, 6, 5], [8, 4, 7], [5, 10, 3], [5, 4, 11], [7, 10, 2], [7, 4, 6], [7, 9, 7], [2, 4, 1], [2, 9, 4], [4, 6, 2]] };
  const S18K = { labels: L(12), pos: [[680, 1375], [875, 1375], [1068, 1375], [680, 1278], [875, 1278], [1068, 1278], [680, 1182], [875, 1182], [1068, 1182], [680, 1085], [875, 1085], [1068, 1085]],
    edges: [[10, 11, 13], [11, 12, 4], [10, 7, 10], [10, 8, 2], [11, 8, 9], [8, 12, 6], [12, 9, 5], [7, 8, 4], [8, 9, 3], [7, 4, 4], [4, 8, 6], [8, 5, 2], [8, 6, 6], [9, 6, 6], [4, 5, 8], [5, 6, 8], [4, 1, 3], [1, 5, 3], [5, 2, 5], [5, 3, 7], [6, 3, 4], [1, 2, 5], [2, 3, 2]] };
  const S21F = { labels: L(6), pos: [[727, 1042], [910, 1042], [1095, 1042], [1095, 1262], [910, 1262], [727, 1262]], directed: true,
    edges: [[1, 2, 2], [2, 3, 5], [1, 3, 6, -45], [2, 5, 1], [6, 1, 4], [3, 6, 3], [4, 3, 7], [5, 6, 8], [5, 4, 12], [6, 4, 4, 45]] };
  const S09F = { labels: L(6), pos: [[120, 308], [313, 110], [567, 117], [313, 500], [567, 500], [760, 310]], directed: true,
    edges: [[1, 2, 7], [2, 3, 5], [2, 4, 11], [4, 2, 4, 50], [4, 1, 9], [1, 5, 3], [5, 3, 2], [3, 6, 8], [6, 5, 3], [5, 4, 6]] };
  const D18F = { labels: L(6), pos: [[40, 180], [215, 10], [240, 355], [465, 5], [500, 350], [680, 165]], directed: true,
    edges: [[1, 2, 4], [1, 4, 12], [2, 4, 3], [4, 6, 6], [4, 5, 19], [3, 2, 7], [3, 4, 11], [3, 1, 5], [3, 6, 6], [3, 5, 22], [6, 5, 8]] };
  const D18R = { labels: L(5), pos: Draw.circlePos(5, 240), directed: true, edges: [[1, 2], [2, 3], [3, 4], [1, 4], [5, 1], [5, 2], [3, 5], [4, 5]] };
  const digPos = [[622, 1290], [796, 1290], [970, 1290], [1145, 1290], [1145, 1030], [970, 1030], [796, 1030], [622, 1030], [708, 1160], [1058, 1160]];
  const S19A = { labels: L(10), pos: digPos, directed: true,
    edges: [[1, 8], [1, 9], [1, 2], [8, 9], [8, 7], [2, 7], [2, 6], [3, 2], [3, 7], [3, 10], [3, 4], [7, 6], [6, 5], [6, 10], [9, 5], [9, 10], [9, 4], [5, 10], [5, 4], [4, 10]] };
  const S17A = { labels: L(10), pos: digPos, directed: true,
    edges: [[1, 8], [1, 9], [8, 9], [8, 7], [1, 2], [2, 3], [2, 7], [2, 6], [3, 7], [3, 10], [3, 4], [7, 6], [6, 5], [9, 10], [9, 4], [10, 6], [10, 5], [4, 10], [4, 5]] };
  const S20C = { n: 13, labels: U.range(13).map(i => String(i + 1)),
    pos: [[195, 50], [428, 50], [658, 50], [428, 252], [245, 370], [610, 370], [55, 490], [250, 490], [428, 490], [605, 490], [800, 490], [428, 625], [428, 762]],
    edges: [[1, 2], [2, 3], [1, 7], [3, 11], [2, 5], [2, 6], [4, 5], [4, 6], [4, 8], [4, 10], [5, 7], [6, 11], [7, 8], [8, 9], [9, 10], [10, 11], [8, 12], [10, 12], [12, 13], [7, 13], [11, 13]] };
  const S11B = [[0, 1, 1, 1, 0, 0, 0], [1, 0, 0, 1, 0, 0, 0], [1, 0, 0, 1, 0, 0, 0], [1, 1, 1, 0, 1, 0, 0], [0, 0, 0, 1, 0, 1, 1], [0, 0, 0, 0, 1, 0, 1], [0, 0, 0, 0, 1, 1, 0]];
  const S21G = { labels: L(6), pos: [[768, 790], [910, 790], [1050, 790], [768, 930], [910, 930], [1050, 930]],
    edges: [[1, 2], [1, 4], [2, 4], [2, 5], [4, 5], [5, 6], [3, 6], [1, 3, -50]] };
  return { G18, DIG18, GRID, GRIDABC, S12, S18D, S20P, S18K, S21F, S09F, D18F, D18R, S19A, S17A, S20C, S11B, S21G };
})();

// incidenčná matica z hrán (0-based) pre úlohu 'spanning'
const skIncidence = (n, edges) => U.range(n).map(i => edges.map(([a, b]) => (a === i || b === i) ? 1 : 0));
const skComplement = (n, edges) => {
  const out = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (!edges.some(([a, b]) => (a === i && b === j) || (a === j && b === i))) out.push([i, j]);
  return out;
};
const skMatEdges = B => { const e = []; B.forEach((r, i) => r.forEach((v, j) => { if (v && i < j) e.push([i, j]); })); return e; };

// =======================
// ZADANIA SKÚŠOK
// =======================
const SKUSKY = (() => {
  const yn = (k, label, ans, pts) => ({ t: 'yn', k, label, ans, pts });
  const num = (k, label, ans, pts, hint) => ({ t: 'num', k, label, ans, pts, hint });
  const sol = h => h;

  // pomocné výpočty pre pevné úlohy
  const S21Gc = (() => { const e = skComplement(6, SKG.S21G.edges.map(([a, b]) => [a - 1, b - 1])); return { e, cnt: SK.laplaceCount(6, e) }; })();
  const P5c = (() => { const e = skComplement(5, [[0, 1], [1, 2], [2, 3], [3, 4]]); return { e, cnt: SK.laplaceCount(5, e) }; })();
  const K5ef = (() => { const e = skComplement(5, []).filter(([a, b]) => !((a === 0 && b === 1) || (a === 1 && b === 2))); return { e, cnt: SK.laplaceCount(5, e) }; })();
  const havA = Blocks.havel([1, 5, 3, 4, 7, 2, 1, 3, 5, 4, 8, 9], false);
  const havAok = havA.ok;
  const S17B = [[0, 1, 0, 0, 1, 0], [1, 0, 1, 0, 0, 1], [0, 1, 0, 1, 0, 0], [0, 0, 1, 0, 0, 1], [1, 0, 0, 0, 0, 1], [0, 1, 0, 1, 1, 0]];
  const S17D = Graph.dist(6, skMatEdges(S17B));
  const S17ecc = S17D.map(r => Math.max(...r)), S17rad = Math.min(...S17ecc), S17diam = Math.max(...S17ecc);
  const S17center = U.range(6).filter(i => S17ecc[i] === S17rad);
  const C6 = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]];

  const spanSol = (title, n, e, cnt, extra = '') => `<p>${title}</p>` + Draw.graph(n, e, SK.vlab(n)) +
    `<p>Laplaceova matica L = D − B (stupne na diagonále, −1 pre susedné vrcholy):</p>${U.matrix(cnt.L, SK.vlab(n), SK.vlab(n))}` +
    `<p>Podľa maticovej vety o kostrách je počet kostier ľubovoľný algebraický doplnok L, napr. determinant matice bez 1. riadka a 1. stĺpca: <b>τ = ${cnt.count}</b>.</p>` + extra;

  const list = [
    // ---------- 2018, papierové ----------
    {
      code: 'D-18', year: '24. 1. 2018', kind: 'paper', tasks: [
        { id: 'poset-div', pts: 7, opt: { A: [2, 3, 4, 6, 8, 12, 16, 18, 36, 48], text: 'Nájdite najmenší, najväčší, minimálne a maximálne prvky čiastočne usporiadanej množiny (A; |), ak A = {2, 3, 4, 6, 8, 12, 16, 18, 36, 48}. Je to zväz? Svoju odpoveď zdôvodnite. Ak to nie je zväz, ktoré prvky je potrebné doplniť do množiny A tak, aby to bol zväz?' } },
        { id: 'boolean4', pts: 7, opt: { vars: ['x', 'y', 'z'], formula: '!(!(x|y)|(x&!z))', ask: [['nkt', 2], ['mkt', 3]], text: "Nájdite normálny konjunktívny tvar a minimálny konjunktívny tvar boolovskej funkcie [(x ∨ y)' ∨ (x ∧ z')]' (symbol ' znamená negáciu)." } },
        { id: 'matrix-dist', pts: 7, opt: { B: [[0, 1, 1, 0, 0, 0, 0], [1, 0, 1, 1, 0, 0, 0], [1, 1, 0, 0, 0, 0, 0], [0, 1, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1, 0], [0, 0, 0, 1, 1, 0, 1], [0, 0, 0, 1, 0, 1, 0]], k: 3 } },
        { id: 'rooted-trees', pts: 7, opt: { g: SKG.D18R, root: 0, text: 'V digrafe G s vrcholovou množinou V = {v1, …, v5} a hranovou množinou H = {(v1, v2), (v2, v3), (v3, v4), (v1, v4), (v5, v1), (v5, v2), (v3, v5), (v4, v5)} vypočítajte počet rôznych koreňových kostier s koreňom vo vrchole v1 a aspoň jednu z nich znázornite.' } },
        { id: 'floyd', pts: 7, opt: { g: SKG.D18F, text: 'Pomocou Floydovho algoritmu určte pre hranovo ohodnotený digraf na obrázku dĺžky minimálnych spojení medzi všetkými dvojicami vrcholov (dištančnú maticu). <i>Graf je prepísaný z rozmazanej fotky.</i>' } }
      ],
      theory: [
        { q: 'Nech (A; R) je čiastočne usporiadaná množina a M ⊂ A, M ≠ ∅. Potom suprémum množiny M', o: ['nie je prvkom M', 'musí byť prvkom M', 'môže a nemusí byť prvkom M'], c: [2], e: 'Napr. v (ℕ; |) je sup{2, 3} = 6 ∉ M, ale sup{2, 4} = 4 ∈ M.' },
        { q: 'Ktorá z vlastností NEPLATÍ (vo všeobecnosti) v distributívnom zväze (L; ∨, ∧)?', o: ['∀x, y ∈ L: x ∧ y = y ∧ x', '∀x, y, z ∈ L: x ∧ (y ∨ z) = (x ∧ y) ∨ z', '∀x, y ∈ L: x ∨ (y ∧ x) = x', '∀x, y ∈ L: x ∧ y = y ∨ x'], c: [1, 3], e: 'a) je komutatívnosť, c) absorpcia. Správne distributívne pravidlo je x ∧ (y ∨ z) = (x ∧ y) ∨ (x ∧ z), takže b) neplatí; d) neplatí, lebo priesek a spojenie sa vo všeobecnosti líšia.' },
        { q: 'Ak je graf G = (V, H) súvislý, potom', o: ['každý jeho podgraf je súvislý', 'obsahuje most alebo artikuláciu', 'existuje jeho planárny podgraf', 'jeho komplement je vždy súvislý'], c: [2], e: 'Planárnym podgrafom je napr. jeden vrchol alebo kostra. a) Vynechaním hrany kružnice… nie, vynechaním vrcholov môže vzniknúť nesúvislý podgraf. b) Kružnica Cₙ nemá most ani artikuláciu. d) Komplement Kₙ nie je súvislý.' },
        { q: 'Eulerovský graf G = (V, H)', o: ['neobsahuje artikuláciu', 'neobsahuje most', 'je vždy planárny', 'má chromatické číslo aspoň 3'], c: [1], e: 'V eulerovskom grafe leží každá hrana na uzavretom ťahu, preto nemôže byť mostom. Dva trojuholníky so spoločným vrcholom majú artikuláciu; K₅ je eulerovský a nie je planárny; C₄ je eulerovský a má χ = 2.' }
      ],
      open: [1, 2, 3, 4]
    },
    {
      code: 'C-18', year: '17. 1. 2018', kind: 'paper', tasks: [
        { id: 'relation-inf', pts: 7, opt: { key: '|x-y|<=27-Z' } },
        { id: 'boolean4', pts: 7, opt: { vars: ['A', 'B', 'C'], formula: '((a=>b)<=>(a=>c))&((a=>b)|c)', ask: [['ndt', 1], ['nkt', 1], ['mdt', 2], ['mkt', 1]], text: 'Boolovskú funkciu, ktorá realizuje výrokovú formulu [(A ⇒ B) ⇔ (A ⇒ C)] ∧ [(A ⇒ B) ∨ C], zapíšte v normálnom disjunktívnom tvare aj v normálnom konjunktívnom tvare a minimalizujte túto boolovskú funkciu. <i>Do políčok píš premenné malými písmenami a, b, c.</i>' } },
        { id: 'fixed-q', pts: 7, opt: {
          title: 'Postupnosti stupňov a komplement', statement: 'Vrcholy grafu G = (V, H) majú nasledujúce stupne: a) 1, 5, 3, 4, 7, 2, 1, 3, 5, 4, 8, 9; b) 1, 7, 3, 5, 3, 2, 2. Koľko hrán má komplementárny graf G̅?',
          fields: [yn('a', 'a) Existuje graf s postupnosťou a)?', havAok, 1), num('am', 'a) Počet hrán komplementu G̅', havAok ? 66 - 26 : -1, 2, 'Ak graf neexistuje, napíš −1.'), yn('b', 'b) Existuje graf s postupnosťou b)?', false, 2)],
          solution: `<p><b>a)</b> 12 vrcholov, súčet stupňov 52 je párny → hrán by bolo 26. Havlova veta:</p>${havA.html}` +
            `<p>${havAok ? 'Postupnosť je grafová. Komplement má ' + 'C(12, 2) − 26 = 66 − 26 = <b>40</b> hrán.' : 'Postupnosť nie je grafová, graf neexistuje.'}</p>` +
            `<p><b>b)</b> 7 vrcholov, ale stupeň 7 je väčší ako n − 1 = 6, navyše súčet 23 je nepárny. Taký graf <b>neexistuje</b>, otázka o komplemente nemá zmysel.</p>`
        } },
        { id: 'huffman', pts: 7, opt: { syms: 'ABCDEFGH'.split(''), p: [0.02, 0.04, 0.1, 0.08, 0.3, 0.1, 0.2, 0.16], text: 'Zostrojte binárny strom s minimálnou vonkajšou w-dĺžkou, ktorého listy sú ohodnotené pravdepodobnosťami tak, ako je uvedené v tabuľke. Určte jeho vonkajšiu w-dĺžku.' } },
        { id: null, pts: 7, statement: 'Zistite dĺžky minimálnych ciest z vrchola a do ostatných vrcholov ohodnoteného grafu na obrázku. Uveďte, akú metódu ste použili.', note: 'Obrázok grafu je na fotke príliš malý, váhy hrán sa nedajú spoľahlivo prečítať, preto túto úlohu aplikácia nehodnotí. Postup: <b>Dijkstrov algoritmus</b> z vrchola a – precvič si ho v úlohe „Dijkstrov algoritmus“.', practice: 'dijkstra' }
      ],
      theory: [
        { q: 'Nech G = (V, H), |V| = n, je súvislý graf a G̅ jeho komplement. Potom', o: ['G ∩ G̅ = V (bez hrán)', 'G ∩ G̅ = ∅', 'G ∪ G̅ = Kₙ', 'G ∪ G̅ = G'], c: [0, 2], e: 'G a G̅ majú rovnaké vrcholy a žiadnu spoločnú hranu, ich zjednotenie je úplný graf Kₙ. (Ak sa v možnosti a) myslí graf bez hrán na množine V, platí aj a).)' },
        { q: 'V komplementárnom zväze ku každému prvku', o: ['existuje práve jeden komplementárny', 'existuje aspoň jeden komplementárny', 'môže a nemusí existovať komplementárny'], c: [1], e: 'Komplementárny zväz = každý prvok má aspoň jeden komplement. Práve jeden je zaručený až v distributívnom (boolovskom) zväze.' },
        { q: 'Ak graf neobsahuje kružnicu, tak', o: ['má práve jednu kostru', 'nemá kostru', 'má viac kostier', 'môže aj nemusí mať kostru'], c: [3], e: 'Les bez kružníc má kostru iba ak je súvislý (vtedy je sám stromom a kostru má práve jednu). Nesúvislý les kostru nemá.' }
      ],
      open: [5, 6, 7, 8]
    },
    {
      code: '5-1-18', label: 'Skúška 5. 1. 2018', year: '5. 1. 2018', kind: 'paper', tasks: [
        { id: 'relation-inf', pts: 7, opt: { key: '|x-y|<=27-N' } },
        { id: 'boolean4', pts: 7, opt: { vars: ['x', 'y', 'z'], formula: '((x=>y)&(x<=>!x))<=>(!z|y)', ask: [['nkt', 2], ['mkt', 3]], text: 'Nájdite normálny konjunktívny tvar boolovskej funkcie, ktorá realizuje formulu výrokovej logiky [(x ⇒ y) ∧ (x ⇔ ¬x)] ⇔ (¬z ∨ y), a minimalizujte ho.' } },
        { id: 'matrix-dist', pts: 7, opt: { B: [[0, 1, 0, 0, 0, 0, 0], [1, 0, 1, 0, 0, 0, 0], [0, 1, 0, 1, 0, 0, 0], [0, 0, 1, 0, 1, 1, 0], [0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 1, 0, 0, 1], [0, 0, 0, 0, 0, 1, 0]], k: 4 } },
        { id: 'rooted-trees', pts: 7, opt: { g: SKG.DIG18, root: 1 } },
        { id: 'mst', pts: 7, opt: { g: SKG.G18, algo: 'prim', start: 0, text: 'Pre hranovo ohodnotený graf na obrázku určte minimálnu kostru a jej váhu. Postupujte pomocou Primovho algoritmu, ktorý rešpektuje očíslovanie vrcholov (začnite vo v1). Zo zápisu riešenia musí byť zrejmý váš postup.' } }
      ]
    },
    {
      code: 'P-A', label: 'Skúška 2018 – premietané zadanie A', year: 'pravdepodobne január 2018', kind: 'paper', tasks: [
        { id: 'boolean4', pts: 7, opt: { zeros: [[0, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1]], ask: [['mdt', 5]], vars: ['x', 'y', 's', 't'], text: 'Nájdite minimálny disjunktívny tvar boolovskej funkcie f(x, y, s, t), ktorá nadobúda hodnotu 0 iba pre usporiadané štvorice (0, 1, 0, 0), (0, 1, 1, 0), (0, 0, 1, 0), (1, 0, 1, 1), (1, 1, 0, 1).' } },
        { id: 'poset-div', pts: 7, opt: { A: [1, 2, 4, 6, 24, 36, 72], text: 'Nech A = {1, 2, 4, 6, 24, 36, 72} a | je binárna relácia „delí“. Zistite, či (A; |) je čiastočne usporiadaná množina a či je to zväz. (Aplikácia sa pýta aj na extrémne prvky.)' } },
        { id: 'fixed-q', pts: 7, opt: {
          title: 'Planárny pravidelný graf', statement: 'G = (V, H) je súvislý, planárny, pravidelný graf stupňa 5. Jeho diagram bez priesečníkov rozdeľuje rovinu na 20 oblastí. Zistite a) koľko má vrcholov, b) na aké oblasti rozdeľuje rovinu (koľkouholníky).',
          fields: [num('n', 'a) Počet vrcholov', 12, 3), { t: 'choice', k: 'f', label: 'b) Oblasti sú', pts: 2, opts: [{ v: 3, l: 'trojuholníky' }, { v: 4, l: 'štvoruholníky' }, { v: 5, l: 'päťuholníky' }], ans: 3 }],
          solution: '<p>Pravidelný stupňa 5: 2m = 5n. Eulerov vzorec: n − m + f = 2, f = 20.</p><p>n − 5n/2 + 20 = 2 ⇒ 3n/2 = 18 ⇒ <b>n = 12</b>, m = 30.</p><p>Súčet dĺžok hraníc všetkých oblastí je 2m = 60 a každá oblasť má aspoň 3 hrany: 20 · 3 = 60, preto je každá oblasť <b>trojuholník</b> (je to dvadsaťsten).</p>'
        } },
        { id: 'rooted-trees', pts: 7, opt: { g: SKG.DIG18, root: 1 } },
        { id: 'mst', pts: 7, opt: { g: SKG.G18, algo: 'prim', start: 0, text: 'Pre hranovo ohodnotený graf na obrázku určte minimálnu kostru a jej váhu. Postupujte pomocou Primovho algoritmu, ktorý rešpektuje očíslovanie vrcholov (začnite vo v1).' } }
      ],
      theory: [
        { q: 'Binárna relácia R ⊂ ℤ × ℤ definovaná predpisom xRy ⇔ |x − y| < 5 je', o: ['reflexívna', 'symetrická', 'antisymetrická', 'tranzitívna'], c: [0, 1], e: '|x − x| = 0 < 5, |x − y| = |y − x|. Antisymetria neplatí (1, 2), tranzitívnosť neplatí: (0, 4), (4, 8) ∈ R, ale |0 − 8| = 8.' },
        { q: 'Každá boolovská funkcia n premenných sa dá zapísať ako elementárna konjunkcia alebo ako elementárna disjunkcia.', o: ['Áno', 'Nie'], c: [1], e: 'Elementárnou konjunkciou je len funkcia s jedinou jednotkou (alebo bez núl v premenných, ktoré nevystupujú). Napr. x ⊕ y (XOR) nie je ani elementárna konjunkcia, ani disjunkcia – vo všeobecnosti treba NDT/NKT.' },
        { q: 'Ktorú z vlastností musí mať hamiltonovský graf (n ≥ 3)?', o: ['neobsahuje artikuláciu', 'je bipartitný a má nepárny počet vrcholov', 'nie je eulerovský', 'má chromatické číslo 2'], c: [0], e: 'Hamiltonovská kružnica prechádza všetkými vrcholmi, odobratím jedného vrchola zostane cesta – graf ostane súvislý. Bipartitný hamiltonovský graf má párny počet vrcholov; Cₙ je hamiltonovský aj eulerovský; C₃ má χ = 3.' },
        { q: 'Ak digraf G obsahuje prameň (vrchol, z ktorého hrany iba vychádzajú), tak', o: ['neobsahuje cyklus', 'obsahuje určite aj ústie', 'obsahuje vrchol s vnútorným stupňom väčším, ako je jeho vonkajší stupeň', 'nie je súvislý'], c: [2], e: 'Súčet vstupných stupňov = súčet výstupných. Prameň má výstupný stupeň väčší ako vstupný, preto niekde musí byť vrchol s opačnou nerovnosťou. Cyklus môže byť inde, ústie byť nemusí (prameň → cyklus).' }
      ],
      open: [9, 10, 11, 12]
    },
    {
      code: 'P-B', label: 'Skúška 2018 – premietané zadanie B', year: 'pravdepodobne január 2018', kind: 'paper', tasks: [
        { id: 'fixed-q', pts: 7, opt: {
          title: 'Deliteľnosť na ℤ a ℕ', statement: 'Nech pre celé čísla a, b symbol a | b znamená, že existuje q ∈ ℤ, že b = a · q. Zistite, či a) (ℤ; |) je čiastočne usporiadanou množinou, b) (ℕ; |) je čiastočne usporiadanou množinou.',
          fields: [yn('a', 'a) (ℤ; |) je ČUM?', false, 3), yn('b', 'b) (ℕ; |) je ČUM?', true, 2)],
          solution: '<p>ČUM = reflexívna, antisymetrická a tranzitívna relácia.</p><ul><li>Reflexívnosť: a = a · 1 ✓. Tranzitívnosť: b = aq, c = br ⇒ c = a(qr) ✓.</li><li><b>Na ℤ antisymetria neplatí:</b> 1 | −1 (−1 = 1 · (−1)) aj −1 | 1, ale 1 ≠ −1. Preto (ℤ; |) <b>nie je</b> ČUM.</li><li><b>Na ℕ</b> z a | b a b | a vyplýva a ≤ b a b ≤ a, teda a = b. (ℕ; |) <b>je</b> ČUM.</li></ul>'
        } },
        { id: 'boolean4', pts: 7, opt: { vars: ['A', 'B', 'C'], formula: '((a=>b)<=>(a=>c))&((a=>b)|c)', ask: [['ndt', 1], ['nkt', 1], ['mdt', 2], ['mkt', 1]], text: 'Boolovskú funkciu, ktorá realizuje výrokovú formulu [(A ⇒ B) ⇔ (A ⇒ C)] ∧ [(A ⇒ B) ∨ C], zapíšte v normálnom disjunktívnom tvare aj v normálnom konjunktívnom tvare a minimalizujte ju. <i>Do políčok píš a, b, c.</i>' } },
        { id: 'fixed-q', pts: 7, opt: {
          title: 'Neplanárny graf s neplanárnym komplementom', statement: 'Rozhodnite, či existuje neplanárny graf G taký, že k nemu komplementárny graf G̅ je tiež neplanárny. Zdôvodnite svoje rozhodnutie.',
          fields: [yn('a', 'Existuje taký graf?', true, 5)],
          solution: '<p><b>Áno.</b> Príklad: G = K₅ a k nemu 3 izolované vrcholy (8 vrcholov). G obsahuje K₅, preto nie je planárny. V G̅ je každý z troch izolovaných vrcholov spojený so všetkými piatimi vrcholmi K₅, takže G̅ obsahuje K₃,₅ ⊇ K₃,₃ a tiež nie je planárny.</p><p class="muted">Platí aj viac: pre n ≥ 9 je vždy aspoň jeden z grafov G, G̅ neplanárny.</p>'
        } },
        { id: 'dijkstra', pts: 7, opt: { g: SKG.GRID, src: 0, text: 'V ohodnotenom grafe na obrázku vypočítajte dĺžky minimálnych ciest z vrchola v1 do ostatných vrcholov.' } },
        { id: 'mst', pts: 7, opt: { g: SKG.GRID, algo: 'prim', start: 0, text: 'Pre graf na obrázku nájdite minimálnu kostru a určte jej hodnotu (súčet ohodnotení jej hrán).' } }
      ],
      theory: [
        { q: 'Zloženie dvoch injektívnych zobrazení', o: ['je injektívne', 'nie je injektívne', 'môže, ale aj nemusí byť injektívne'], c: [0], e: 'Ak g(f(x)) = g(f(y)), z injektívnosti g je f(x) = f(y) a z injektívnosti f je x = y.' },
        { q: 'Ak má zväz sedem prvkov a je distributívny, tak', o: ['je aj komplementárny', 'nie je komplementárny', 'môže, ale aj nemusí byť komplementárny'], c: [1], e: 'Distributívny a komplementárny zväz je boolovský a má 2ⁿ prvkov. 7 nie je mocnina 2.' },
        { q: 'Ak dva grafy majú rovnaké stupne vrcholov, tak', o: ['určite sú izomorfné', 'určite nie sú izomorfné', 'môžu, ale aj nemusia byť izomorfné'], c: [2], e: 'Napr. C₆ a dva trojuholníky 2C₃ majú všetky stupne 2, ale nie sú izomorfné.' },
        { q: 'Ak digraf obsahuje dva silné komponenty, tak', o: ['je silne súvislý', 'nie je silne súvislý', 'môže, ale aj nemusí byť silne súvislý'], c: [1], e: 'Silne súvislý digraf má práve jeden silný komponent – seba samého.' }
      ],
      open: [5, 6, 7, 8]
    },
    // ---------- online skúšky ----------
    {
      code: 'S-09', year: 'pravdepodobne 2020 – 2021', kind: 'online', tasks: [
        { id: 'fixed-q', pts: 8, opt: {
          title: 'Injektívne, surjektívne, bijektívne', statement: 'Pre každé z nasledujúcich zobrazení rozhodnite, či je injektívne, surjektívne, bijektívne. a) f: ℕ → ℕ, f(x) = 2x; b) g: ℤ → ℤ, g(x) = x − 1.',
          fields: [yn('fi', 'f je injektívne?', true, 1), yn('fs', 'f je surjektívne?', false, 1), yn('gi', 'g je injektívne?', true, 1), yn('gs', 'g je surjektívne?', true, 1),
            { t: 'choice', k: 'b', label: 'Ktoré je bijektívne?', pts: 1, opts: [{ v: 'f', l: 'iba f' }, { v: 'g', l: 'iba g' }, { v: 'fg', l: 'obe' }, { v: '0', l: 'žiadne' }], ans: 'g' }],
          solution: '<ul><li><b>f(x) = 2x na ℕ:</b> injektívne (2x = 2y ⇒ x = y), nie surjektívne (nepárne čísla, napr. 1, nemajú vzor), teda nie bijektívne.</li><li><b>g(x) = x − 1 na ℤ:</b> injektívne (x − 1 = y − 1 ⇒ x = y), surjektívne (ku každému y je vzor x = y + 1 ∈ ℤ), teda <b>bijektívne</b>.</li></ul>'
        } },
        { id: 'boolean4', pts: 8, opt: { zeros: [[0, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1]], ask: [['mdt', 5]], text: 'Nájdite minimálny disjunktívny tvar boolovskej funkcie f(x, y, z, w), ktorá nadobúda hodnotu 0 iba pre usporiadané štvorice (0, 1, 0, 0), (0, 1, 1, 0), (0, 0, 1, 0), (1, 0, 1, 1), (1, 1, 0, 1).' } },
        { id: 'spanning', pts: 8, opt: { A: skIncidence(5, P5c.e) }, text: 'Nech P₅ je cesta na piatich vrcholoch. Vypočítajte počet rôznych kostier komplementárneho grafu P̅₅ ku grafu P₅. <i>Aplikácia ukazuje P̅₅ cez incidenčnú maticu.</i>' },
        { id: null, pts: 8, statement: 'Ktoré z grafov G₁, G₂ a G₃ (na obrázku v zadaní) sú izomorfné a ktoré nie sú? Pre každú dvojicu izomorfných grafov nájdite zodpovedajúci izomorfizmus.', note: 'Obrázok troch grafov je na fotke príliš malý, aby sa dal presne prepísať, preto túto úlohu aplikácia nehodnotí. Postup: porovnaj počty vrcholov a hrán, postupnosti stupňov, počty trojuholníkov a kružníc danej dĺžky; ak sa invarianty zhodujú, hľadaj bijekciu vrcholov, ktorá zachová susednosť.' },
        { id: 'floyd', pts: 8, opt: { g: SKG.S09F } }
      ]
    },
    {
      code: 'S-10', year: 'pravdepodobne 2020 – 2021', kind: 'online', tasks: [
        { id: 'relation-inf', pts: 8, opt: { key: 'xy-odd' } },
        { id: 'boolean4', pts: 8, opt: { vars: ['x', 'y', 'z'], formula: '(x<=>!y)=>(z&!x)', ask: [['ndt', 2], ['mkt', 3]], text: 'Nájdite normálny disjunktívny tvar a minimálny konjunktívny tvar boolovskej funkcie realizovanej formulou (x ⇔ ȳ) ⇒ (z ∧ x̄).' } },
        { id: 'fixed-q', pts: 8, opt: {
          title: 'Postupnosti stupňov a komplement', statement: 'Vrcholy grafu G = (V, H) majú nasledujúce stupne: a) 1, 5, 3, 4, 7, 2, 1, 3, 5, 4, 8, 9; b) 1, 7, 3, 5, 3, 2, 2. Koľko hrán má komplementárny graf G̅?',
          fields: [yn('a', 'a) Existuje graf s postupnosťou a)?', havAok, 1), num('am', 'a) Počet hrán komplementu G̅', havAok ? 40 : -1, 2, 'Ak graf neexistuje, napíš −1.'), yn('b', 'b) Existuje graf s postupnosťou b)?', false, 2)],
          solution: `<p><b>a)</b> Súčet stupňov 52 ⇒ 26 hrán. Havlova veta:</p>${havA.html}<p>${havAok ? 'Postupnosť je grafová, G̅ má 66 − 26 = <b>40</b> hrán.' : 'Postupnosť nie je grafová.'}</p><p><b>b)</b> Stupeň 7 na 7 vrcholoch je nemožný (max. 6) a súčet 23 je nepárny – graf <b>neexistuje</b>.</p>`
        } },
        { id: 'fixed-q', pts: 8, opt: {
          title: 'Komplement minimálneho hamiltonovského grafu', statement: 'Nech G = (V, H), |V| = 6, je minimálny hamiltonovský graf (vzhľadom na počet hrán). Nech G̅ je komplementárny graf ku grafu G. Zistite: a) či G̅ je eulerovský, b) či G̅ je planárny.',
          fields: [yn('e', 'a) G̅ je eulerovský?', false, 2), yn('p', 'b) G̅ je planárny?', true, 3)],
          solution: `<p>Minimálny hamiltonovský graf na 6 vrcholoch je kružnica C₆ (6 hrán). Komplement má 15 − 6 = 9 hrán a každý vrchol stupeň 5 − 2 = 3.</p>${Draw.graph(6, skComplement(6, C6), SK.vlab(6))}<ul><li>a) Stupne sú nepárne (3) ⇒ G̅ <b>nie je eulerovský</b>.</li><li>b) G̅ = trojboký hranol (dva trojuholníky v1 v3 v5 a v2 v4 v6 spojené hranami v1v4, v2v5, v3v6) – dá sa nakresliť bez priesečníkov, je <b>planárny</b>.</li></ul>`
        } },
        { id: 'dijkstra', pts: 8, opt: { g: SKG.GRID, src: 0 } }
      ]
    },
    {
      code: 'S-11', year: 'pravdepodobne 2020 – 2021', kind: 'online', tasks: [
        { id: 'entail', pts: 8, opt: { S: ['(x&y)=>z', '(x&!y)=>z', 'x=>z'], a: 'x=>z', ask: ['sat'], text: 'Zistite, či množina formúl výrokovej logiky M = {(x ∧ y) ⇒ z; (x ∧ ¬y) ⇒ z; x ⇒ z} je splniteľná. Svoj záver zdôvodnite.' } },
        { id: 'supinf', pts: 8, opt: { A: [2, 3, 12, 18, 24, 36, 72], q: [['sup', [24, 18]], ['inf', [24, 18]], ['inf', [12, 18, 24, 36]], ['sup', [12, 18, 24, 36]]] }, text: 'Nech A = {2, 3, 12, 18, 24, 36, 72} a | je binárna relácia „delí“. a) Zistite, či (A; |) je čiastočne usporiadaná množina. b) Ak to je ČUM, určte priesek a spojenie prvkov 24 a 18 a tiež infimum a suprémum podmnožiny B = {12, 18, 24, 36}.' },
        { id: 'fixed-q', pts: 8, opt: {
          title: 'Planárny pravidelný graf', statement: 'Graf G = (V, H) je súvislý, planárny, pravidelný graf stupňa 5. Jeho diagram bez priesečníkov rozdeľuje rovinu na 20 oblastí. Zistite a) koľko má vrcholov, b) aké oblasti musí vytvárať jeho planárny diagram, ak vieme, že každá oblasť je ohraničená kružnicou rovnakej dĺžky.',
          fields: [num('n', 'a) Počet vrcholov', 12, 3), { t: 'choice', k: 'f', label: 'b) Oblasti sú', pts: 2, opts: [{ v: 3, l: 'trojuholníky' }, { v: 4, l: 'štvoruholníky' }, { v: 5, l: 'päťuholníky' }], ans: 3 }],
          solution: '<p>2m = 5n, n − m + f = 2, f = 20 ⇒ n − 5n/2 = −18 ⇒ <b>n = 12</b>, m = 30. Ak má každá oblasť k hrán: 20k = 2m = 60 ⇒ k = 3, oblasti sú <b>trojuholníky</b>.</p>'
        } },
        { id: 'spanning', pts: 8, opt: { A: skIncidence(5, K5ef.e) }, text: 'Vypočítajte počet rôznych kostier grafu K₅ − {e, f}, pričom e a f sú ľubovoľné susedné hrany. <i>Aplikácia ukazuje graf cez incidenčnú maticu (odobraté hrany {v1, v2} a {v2, v3}).</i>' },
        { id: 'chromatic', pts: 8, opt: { n: 7, edges: skMatEdges(SKG.S11B).map(([a, b]) => [a + 1, b + 1]), extra: true, planar: true,
          planarWhy: 'dá sa nakresliť bez priesečníkov: v1 v2 v3 v4 tvoria K₄ bez hrán v2v3 (rovinný), v5 v6 v7 je trojuholník pripojený cez artikuláciu v4.',
          hamWhy: 'v4 je artikulácia (oddeľuje {v1, v2, v3} od {v5, v6, v7}), hamiltonovský graf artikuláciu nemá.',
          text: `Graf G = (V, H) je zadaný maticou susednosti B. Určte chromatické číslo χ(G) a chromatický index χ'(G) grafu G. Zistite, či je graf G eulerovský, či hamiltonovský a či je planárny. Uveďte seriózne dôvody.<div class="center">B = ${U.matrix(SKG.S11B, SK.vlab(7), SK.vlab(7))}</div>`, noDraw: true } }
      ]
    },
    {
      code: 'S-12', year: 'pravdepodobne 2021', kind: 'online', tasks: [
        { id: 'relation-inf', pts: 8, opt: { key: 'x-y-odd' } },
        { id: 'fixed-q', pts: 8, opt: {
          title: 'Zväz množín', statement: 'Nech A = {∅, {a}, {b}, {c}, {a, b}, {a, c}, {a, b, c}}. Viete, že (A; ⊂) je zväz. a) Zistite, či (A; ⊂) je komplementárny zväz a či je to boolovský zväz. b) Zistite, či (B; ⊂) je jeho podzväz, ak B = {∅, {a}, {b}, {c}, {a, b, c}}. c) Nájdite aspoň jeden 4-prvkový podzväz zväzu (A; ⊂).',
          fields: [yn('k', 'a) Komplementárny zväz?', false, 1), yn('b', 'a) Boolovský zväz?', false, 1), yn('p', 'b) (B; ⊂) je podzväz?', false, 2),
            { t: 'choice', k: 'c', label: 'c) 4-prvkový podzväz', pts: 1, opts: [{ v: 1, l: '{∅, {a}, {b}, {c}}' }, { v: 2, l: '{∅, {a}, {b}, {a, b}}' }, { v: 3, l: '{{a}, {b}, {a, b}, {a, c}}' }], ans: 2 }],
          solution: '<p>Priesek = ∩ (je v A vždy), spojenie = najmenšia množina z A, ktorá obsahuje zjednotenie.</p><ul>' +
            '<li>a) Komplement {a} by musel byť {b, c} ∉ A (priesek ∅ a spojenie {a, b, c}); žiadny iný prvok nevyhovuje ⇒ zväz <b>nie je komplementárny</b>, a teda ani <b>boolovský</b> (má aj 7 prvkov, nie 2ⁿ).</li>' +
            '<li>b) V A je {a} ∨ {b} = {a, b} ∉ B, preto B nie je uzavretá na spojenie ⇒ <b>nie je podzväz</b> (hoci sama o sebe je zväz).</li>' +
            '<li>c) Napr. <b>{∅, {a}, {b}, {a, b}}</b>: {a} ∧ {b} = ∅, {a} ∨ {b} = {a, b}. Vyhovuje aj {∅, {b}, {c}, {a, b, c}}, alebo reťazec ∅ ⊂ {a} ⊂ {a, b} ⊂ {a, b, c}.</li></ul>'
        } },
        { id: 'fixed-q', pts: 8, opt: {
          title: 'Počet oblastí planárneho grafu', statement: 'Nech G = (V, H) je súvislý planárny graf s 2021 vrcholmi, pričom každý vrchol má stupeň 4. Na koľko oblastí rozdeľuje rovinu jeho diagram, ak sa v ňom hrany nepretínajú?',
          fields: [num('f', 'Počet oblastí', 2023, 5)],
          solution: '<p>m = 4 · 2021 / 2 = 4042. Eulerov vzorec n − m + f = 2 ⇒ f = 2 − 2021 + 4042 = <b>2023</b>.</p>'
        } },
        { id: 'huffman', pts: 8, opt: { syms: 'ABCDEFGHI'.split(''), p: [0.03, 0.2, 0.2, 0.29, 0.1, 0.02, 0.05, 0.1, 0.01], ask: ['F', 'I', 'G', 'A'] } },
        { id: 'mst', pts: 8, opt: { g: SKG.S12, algo: 'prim', start: 0, text: 'Primovým algoritmom určte minimálnu kostru grafu G = (V, H) na obrázku. Začnite vo vrchole v0. Vypočítajte váhu tejto kostry.' } }
      ]
    },
    {
      code: 'S-17', year: 'pravdepodobne 2020 – 2021', kind: 'online', tasks: [
        { id: 'relation-inf', pts: 8, opt: { key: 'x2-y2' } },
        { id: 'boolean4', pts: 8, opt: { vars: ['x', 'y', 'z'], formula: '((x=>!y)|(x<=>!z))=>(z&y)', ask: [['nkt', 1], ['ndt', 1], ['mdt', 2], ['mkt', 1]], text: 'Nájdite normálny konjunktívny tvar a normálny disjunktívny tvar boolovskej funkcie, ktorá realizuje formulu výrokovej logiky [(x ⇒ ¬y) ∨ (x ⇔ ¬z)] ⇒ (z ∧ y), a minimalizujte ich.' } },
        { id: 'mst', pts: 8, opt: { g: SKG.GRIDABC, algo: 'kruskal', text: 'Pomocou Kruskalovho algoritmu nájdite minimálnu kostru grafu G na obrázku. Vypočítajte váhu minimálnej kostry. Kroky vášho výpočtu musia zreteľne popisovať jednotlivé kroky algoritmu.' } },
        { id: 'fixed-q', pts: 8, opt: {
          title: 'Excentricity, priemer, polomer, stred', statement: `Graf je zadaný maticou susednosti B. Bez kreslenia diagramu grafu určte a) excentricity všetkých vrcholov, b) priemer, polomer a stred grafu.<div class="center">B = ${U.matrix(S17B, SK.vlab(6), SK.vlab(6))}</div>`,
          fields: [{ t: 'list', k: 'e', label: 'a) Excentricity e(v1), …, e(v6)', pts: 2, ans: S17ecc, ph: 'napr. 2, 3, 3, 2, 3, 2' }, num('d', 'b) Priemer', S17diam, 1), num('r', 'b) Polomer', S17rad, 1),
            { t: 'multi', k: 's', label: 'b) Stred grafu', pts: 1, opts: SK.vlab(6).map((l, i) => ({ v: i, l })), ans: S17center }],
          solution: `<p>Vzdialenosti zistíme z mocnín matice B (alebo prehľadávaním do šírky):</p>${U.matrix(S17D, SK.vlab(6), SK.vlab(6))}` +
            `<p>Excentricita e(v) = najväčšie číslo v riadku: ${S17ecc.map((e, i) => `e(v${i + 1}) = ${e}`).join(', ')}.</p><p>Priemer = max = <b>${S17diam}</b>, polomer = min = <b>${S17rad}</b>, stred = vrcholy s e(v) = polomer: <b>${S17center.map(i => 'v' + (i + 1)).join(', ')}</b>.</p>`
        } },
        { id: 'acyclic', pts: 8, opt: { g: SKG.S17A } }
      ]
    },
    {
      code: 'S-18', year: 'pravdepodobne 2020 – 2021', kind: 'online', tasks: [
        { id: 'relation-inf', pts: 8, opt: { key: '3|(2x+y)' } },
        { id: 'boolean4', pts: 8, opt: { zeros: [[0, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [1, 1, 1, 1]], ask: [['mdt', 5]], text: 'Nájdite minimálny disjunktívny tvar boolovskej funkcie f(x, y, z, w), ktorá nadobúda hodnotu 0 iba pre usporiadané štvorice (0, 1, 0, 0), (0, 1, 1, 0), (0, 0, 1, 0), (1, 0, 1, 1), (1, 1, 0, 1), (1, 1, 1, 1).' } },
        { id: 'fixed-q', pts: 8, opt: {
          title: 'Planárny 4-pravidelný graf', statement: 'Nech G = (V, H) je súvislý planárny graf na 1024 vrcholoch, pričom každý vrchol má stupeň 4. Na koľko oblastí rozdeľuje rovinu jeho diagram, ak sa v ňom hrany nepretínajú? Je tento graf eulerovský?',
          fields: [num('f', 'Počet oblastí', 1026, 3), yn('e', 'Je eulerovský?', true, 2)],
          solution: '<p>m = 4 · 1024 / 2 = 2048, f = 2 − n + m = 2 − 1024 + 2048 = <b>1026</b>.</p><p>Graf je súvislý a všetky stupne (4) sú párne ⇒ <b>je eulerovský</b>.</p>'
        } },
        { id: 'dijkstra', pts: 8, opt: { g: SKG.S18D, src: 0 } },
        { id: 'mst', pts: 8, opt: { g: SKG.S18K, algo: 'kruskal', text: 'Graf G je daný na obrázku. Určte minimálnu kostru grafu G pomocou pažravého (Kruskalovho) algoritmu a vypočítajte váhu optimálnej kostry. Svoje kroky výpočtu riadne popíšte.' } }
      ]
    },
    {
      code: 'S-19', year: 'pravdepodobne 2020 – 2021', kind: 'online', tasks: [
        { id: 'relation-inf', pts: 8, opt: { key: 'x|(x+y)' } },
        { id: 'entail', pts: 8, opt: { S: ['!x=>!(y&z)', 'x<=>!y', '!x|(y=>z)'], a: '!(y&!x)', ask: ['ent'], text: 'Zistite, či M ⊨ α, ak M = {¬x ⇒ ¬(y ∧ z); x ⇔ ¬y; ¬x ∨ (y ⇒ z)} a α: ¬(y ∧ ¬x). Svoj záver zdôvodnite.' } },
        { id: 'havel', pts: 8, opt: { seq: [5, 4, 3, null, 3, 2, 2] }, text: 'Nech G = (V, H) je graf, ktorý má grafovú postupnosť 5, 4, 3, k, 3, 2, 2. Určte všetky k ∈ ℤ, pre ktoré existuje komplement G̅ ku grafu G (t. j. graf G existuje), a aspoň pre jeden taký komplement znázornite jeho diagram.' },
        { id: 'matrix-dist', pts: 8, opt: { B: [[0, 1, 0, 0, 0, 0, 1, 1], [1, 0, 1, 1, 1, 0, 0, 1], [0, 1, 0, 0, 1, 0, 0, 1], [0, 1, 0, 0, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 1, 1], [1, 0, 0, 0, 0, 1, 0, 0], [1, 1, 1, 0, 0, 1, 0, 0]], k: 3, gt: 4, diameter: true } },
        { id: 'acyclic', pts: 8, opt: { g: SKG.S19A } }
      ]
    },
    {
      code: 'S-20', year: 'pravdepodobne 2020 – 2021', kind: 'online', tasks: [
        { id: 'fixed-q', pts: 8, opt: {
          title: 'Deliteľe čísla 40', statement: 'Nech D₄₀ je množina všetkých kladných deliteľov čísla 40 a nech | je binárna relácia „delí“. Zistite: a) či (D₄₀; |) je čiastočne usporiadaná množina, b) či (D₄₀; |) je boolovský zväz.',
          fields: [yn('a', 'a) (D₄₀; |) je ČUM?', true, 2), yn('b', 'b) (D₄₀; |) je boolovský zväz?', false, 3)],
          solution: (() => {
            const A = [1, 2, 4, 5, 8, 10, 20, 40], PO = Poset.make(A.map(String), (i, j) => A[j] % A[i] === 0);
            return `<p>D₄₀ = {1, 2, 4, 5, 8, 10, 20, 40}. „Delí“ je reflexívna, antisymetrická a tranzitívna ⇒ <b>je ČUM</b> (a je to zväz: priesek = nsd, spojenie = nsn).</p>${Draw.hasse(A.map(String), PO.level, PO.covers)}` +
              '<p>Boolovský zväz = distributívny a komplementárny. Prvok 2 nemá komplement: hľadáme x s nsd(2, x) = 1 a nsn(2, x) = 40 – musí byť x nepárne, teda x ∈ {1, 5}, ale nsn(2, 5) = 10 ≠ 40. Preto (D₄₀; |) <b>nie je boolovský</b>. (Dₙ je boolovský práve vtedy, keď n je súčin rôznych prvočísel; 40 = 2³ · 5 nie je.)</p>';
          })()
        } },
        { id: 'entail', pts: 8, opt: { S: ['!(!x|y)|z', '(x=>z)&!y'], a: 'x<=>!(y|z)', ask: ['sat', 'ent'], satM: ['!(!x|y)|z', '(x=>z)&!y', 'x<=>!(y|z)'], name: 'N', text: 'Rozhodnite, či systém formúl M je splniteľný a či N ⊨ α, ak M = {¬(¬x ∨ y) ∨ z; (x ⇒ z) ∧ ¬y; x ⇔ ¬(y ∨ z)}, N = {¬(¬x ∨ y) ∨ z; (x ⇒ z) ∧ ¬y}, α: x ⇔ ¬(y ∨ z).' } },
        { id: 'chromatic', pts: 8, opt: { n: 13, labels: SKG.S20C.labels, pos: SKG.S20C.pos, edges: SKG.S20C.edges, text: 'Určte chromatické číslo χ(G) a chromatický index χ\'(G) grafu G, ktorý je daný diagramom.' } },
        { id: 'mst', pts: 8, opt: { g: SKG.S20P, algo: 'prim', start: 0, text: 'Pomocou Primovho algoritmu určte minimálnu kostru grafu na obrázku. Zo zápisu musí byť jasné, že ste rešpektovali postup, ktorý vyžaduje Primov algoritmus. Začnite vo vrchole v1 a vypočítajte váhu optimálnej kostry w(T).' } },
        { id: 'huffman', pts: 8, opt: { syms: 'ABCDEFGHI'.split(''), p: [0.06, 0.02, 0.1, 0.02, 0.3, 0.1, 0.2, 0.16, 0.04], ask: ['A', 'D', 'F', 'H'] } }
      ]
    },
    {
      code: 'S-21', year: 'pravdepodobne 2020 – 2021', kind: 'online', tasks: [
        { id: 'relation-inf', pts: 8, opt: { key: 'x|(2-y)' } },
        { id: 'boolean4', pts: 8, opt: { ones: [[0, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 0], [1, 0, 1, 1], [1, 0, 0, 1]], ask: [['mdt', 3], ['mkt', 2]], text: 'Nájdite minimálny disjunktívny tvar a minimálny konjunktívny tvar boolovskej funkcie f(x, y, z, w), ktorá nadobúda hodnotu 1 iba pre usporiadané štvorice (0, 1, 0, 0), (0, 1, 1, 0), (0, 0, 1, 0), (1, 0, 1, 1), (1, 0, 0, 1).' } },
        { id: 'spanning', pts: 8, opt: { A: skIncidence(6, S21Gc.e) }, text: `Vypočítajte počet kostier grafu G̅, pričom graf G je daný diagramom, a načrtnite dve neizomorfné kostry grafu G̅.${SK.draw(SKG.S21G)}<i>Aplikácia ukazuje G̅ cez incidenčnú maticu.</i>` },
        { id: 'fixed-q', pts: 8, opt: {
          title: 'Hrany a oblasti planárneho grafu', statement: 'Súvislý, planárny graf má 10 vrcholov, ktorých stupne sú 6, 5, 4, 4, 4, 4, 3, 3, 3, 2. Koľko hrán má graf? Na koľko oblastí rozdeľuje rovinu jeho diagram?',
          fields: [num('m', 'Počet hrán', 19, 2), num('f', 'Počet oblastí', 11, 3)],
          solution: '<p>Súčet stupňov = 38 = 2m ⇒ <b>m = 19</b>. Eulerov vzorec: f = 2 − n + m = 2 − 10 + 19 = <b>11</b>.</p>'
        } },
        { id: 'floyd', pts: 8, opt: { g: SKG.S21F } }
      ]
    }
  ];

  // riešenia kostier pre kapitoly
  list.find(x => x.code === 'S-21').tasks[2].extra = spanSol('G̅ (komplement grafu G) má hrany:', 6, S21Gc.e, S21Gc.cnt,
    '<p>Dve neizomorfné kostry nájdeš napr. ako cestu (všetky stupne ≤ 2) a ako strom s vrcholom stupňa 3 – líšia sa postupnosťou stupňov.</p>');
  list.find(x => x.code === 'S-09').tasks[2].extra = spanSol('P̅₅ (komplement cesty v1 – v2 – v3 – v4 – v5):', 5, P5c.e, P5c.cnt);
  list.find(x => x.code === 'S-11').tasks[3].extra = spanSol('K₅ bez susedných hrán {v1, v2} a {v2, v3}:', 5, K5ef.e, K5ef.cnt);
  return list;
})();

// =======================
// OTVORENÉ OTÁZKY Z TEÓRIE
// =======================
const SK_OPEN = {
  1: ['Binárna relácia z A do B. Skladanie binárnych relácií. Binárna relácia na množine A. Vlastnosti binárnej relácie na množine A.',
    '<ul><li><b>Binárna relácia z A do B</b> je ľubovoľná podmnožina R ⊆ A × B; píšeme aRb ⇔ (a, b) ∈ R. Inverzná relácia R⁻¹ = {(b, a) : (a, b) ∈ R}.</li>' +
    '<li><b>Skladanie:</b> ak R ⊆ A × B, S ⊆ B × C, tak S ∘ R = {(a, c) : ∃ b ∈ B: aRb ∧ bSc}. Skladanie je asociatívne, nie je komutatívne; (S ∘ R)⁻¹ = R⁻¹ ∘ S⁻¹. Maticovo: boolovský súčin matíc.</li>' +
    '<li><b>Relácia na A</b> = podmnožina A × A. Zobrazujeme ju maticou alebo grafom (šípky, slučky).</li>' +
    '<li><b>Vlastnosti:</b> reflexívna (∀a: aRa), ireflexívna, symetrická (aRb ⇒ bRa), antisymetrická (aRb ∧ bRa ⇒ a = b), tranzitívna (aRb ∧ bRc ⇒ aRc); maticovo: diagonála jednotiek, symetrická matica, R ∘ R ⊆ R.</li>' +
    '<li><b>Ekvivalencia</b> (R + S + T) rozkladá A na triedy ekvivalencie; <b>čiastočné usporiadanie</b> (R + AS + T).</li></ul>'],
  2: ['Výrokové formuly. Ekvivalencia (sémantická) výrokových formúl. Reprezentácia výrokových formúl pomocou boolovských funkcií.',
    '<ul><li><b>Formula:</b> výroková premenná je formula; ak α, β sú formuly, tak aj ¬α, (α ∧ β), (α ∨ β), (α ⇒ β), (α ⇔ β).</li>' +
    '<li><b>Ohodnotenie</b> v: premenné → {0, 1} sa rozšíri na všetky formuly podľa pravdivostných tabuliek spojok. Tautológia, kontradikcia, splniteľná formula.</li>' +
    '<li><b>Sémantická ekvivalencia</b> α |=| β ⇔ v(α) = v(β) pre každé ohodnotenie ⇔ α ⇔ β je tautológia. Zákony: De Morgan, distributívnosť, absorpcia, α ⇒ β |=| ¬α ∨ β, …</li>' +
    '<li><b>Boolovská funkcia</b> f: {0, 1}ⁿ → {0, 1}. Každá formula s n premennými realizuje boolovskú funkciu (jej pravdivostnú tabuľku); ekvivalentné formuly realizujú tú istú funkciu.</li>' +
    '<li>Naopak, každá funkcia (okrem konštánt) sa dá zapísať formulou v <b>NDT</b> (z riadkov s 1) a <b>NKT</b> (z riadkov s 0) – {¬, ∧, ∨} je úplný systém spojok. Minimalizácia: Karnaughova mapa → MDT, MKT.</li></ul>'],
  3: ['Sledy v neorientovaných grafoch – aspoň 4 druhy. Vzdialenosť v grafe, axiómy metriky. Priemer, polomer a stred grafu.',
    '<ul><li><b>Sled</b> = postupnosť v₀, h₁, v₁, …, hₖ, vₖ, kde hᵢ spája vᵢ₋₁ a vᵢ; dĺžka = počet hrán. <b>Ťah</b> = sled bez opakovania hrán. <b>Cesta</b> = sled bez opakovania vrcholov. <b>Uzavretý sled</b> (v₀ = vₖ), <b>uzavretý ťah</b>, <b>kružnica</b> (uzavretý, vrcholy okrem prvého/posledného sa neopakujú, dĺžka ≥ 3).</li>' +
    '<li>Ak existuje sled z u do v, existuje aj cesta (vynecháme cykly).</li>' +
    '<li><b>Vzdialenosť</b> d(u, v) = dĺžka najkratšej cesty (∞ ak neexistuje). V súvislom grafe je d metrika: d(u, v) ≥ 0, d(u, v) = 0 ⇔ u = v; d(u, v) = d(v, u); d(u, w) ≤ d(u, v) + d(v, w).</li>' +
    '<li><b>Excentricita</b> e(v) = max d(v, u). <b>Priemer</b> = max e(v), <b>polomer</b> = min e(v), <b>stred</b> = vrcholy s e(v) = polomer. Platí r ≤ P ≤ 2r.</li>' +
    '<li>Výpočet: matice B⁽ᵏ⁾ (boolovské mocniny) – d(u, v) = najmenšie k, pre ktoré je na mieste (u, v) jednotka.</li></ul>'],
  4: ['Orientované stromy, koreňové stromy. Koreňové kostry v digrafe. Binárne stromy.',
    '<ul><li><b>Orientovaný strom</b> = digraf, ktorého symetrizácia je strom. <b>Koreňový strom</b> = orientovaný strom s vrcholom r (koreň), z ktorého vedie orientovaná cesta do každého vrchola; ekvivalentne d⁻(r) = 0 a d⁻(v) = 1 pre v ≠ r.</li>' +
    '<li><b>Koreňová kostra</b> digrafu s koreňom r = faktor, ktorý je koreňovým stromom s koreňom r. Existuje ⇔ z r je dosiahnuteľný každý vrchol.</li>' +
    '<li><b>Počet koreňových kostier</b> (maticová veta): zostav maticu D⁻ − A (vstupné stupne na diagonále, −aᵢⱼ mimo), vynechaj riadok a stĺpec koreňa, determinant = počet kostier.</li>' +
    '<li><b>Binárny strom</b> = koreňový strom, kde má každý vrchol najviac 2 nasledovníkov (ľavý, pravý). Úplný binárny strom, hĺbka, listy. Použitie: vyhľadávanie, Huffmanov kód – strom s minimálnou vonkajšou w-dĺžkou Σ wᵢ · lᵢ.</li></ul>'],
  5: ['Čiastočne usporiadaná množina – definícia a základné vlastnosti (suprémum, infimum, priesek, spojenie, Hasseho diagram, …).',
    '<ul><li><b>ČUM</b> (A; ≤): relácia ≤ je reflexívna, antisymetrická, tranzitívna. Porovnateľné / neporovnateľné prvky, reťazec, lineárne usporiadanie.</li>' +
    '<li><b>Hasseho diagram:</b> b pokrýva a, ak a < b a nič nie je medzi nimi; kreslíme len pokrytia, väčší prvok vyššie.</li>' +
    '<li>Minimálny / maximálny prvok, najmenší / najväčší prvok (najviac jeden). Pre M ⊆ A: horné ohraničenia h(M), dolné d(M), <b>suprémum</b> = najmenšie horné ohraničenie, <b>infimum</b> = najväčšie dolné ohraničenie (nemusia existovať, nemusia patriť do M).</li>' +
    '<li><b>Spojenie</b> a ∨ b = sup{a, b}, <b>priesek</b> a ∧ b = inf{a, b}. <b>Zväz</b> = ČUM, kde každá dvojica má spojenie aj priesek. Vlastnosti: komutatívnosť, asociatívnosť, absorpcia, idempotentnosť.</li>' +
    '<li>Príklady: (ℕ; |), (P(A); ⊆), (ℝ; ≤).</li></ul>'],
  6: ['Výroková logika: výroky, pravdivostná hodnota výrokov, operácie s výrokmi, formuly výrokovej logiky.',
    '<ul><li><b>Výrok</b> = oznamovacia veta, o ktorej má zmysel povedať, či je pravdivá (1) alebo nepravdivá (0).</li>' +
    '<li><b>Operácie:</b> negácia ¬, konjunkcia ∧, disjunkcia ∨, implikácia ⇒ (nepravdivá iba 1 ⇒ 0), ekvivalencia ⇔ – pravdivostné tabuľky.</li>' +
    '<li><b>Formuly</b> (rekurzívna definícia), priorita spojok, ohodnotenie, tautológia / kontradikcia / splniteľná formula, sémantická ekvivalencia, sémantický dôsledok S ⊨ φ.</li>' +
    '<li>Dôležité tautológie: zákon vylúčenia tretieho, kontrapozícia (α ⇒ β) ⇔ (¬β ⇒ ¬α), modus ponens.</li></ul>'],
  7: ['Maticové reprezentácie grafov. Veta o tom, ako pomocou špeciálnych maticových operácií určiť vzdialenosť dvoch vrcholov v grafe. Dôsledky.',
    '<ul><li><b>Matica susednosti</b> B (bᵢⱼ = 1 ⇔ {vᵢ, vⱼ} ∈ H), <b>incidenčná matica</b> (vrcholy × hrany), Laplaceova matica D − B.</li>' +
    '<li><b>Veta:</b> v k-tej mocnine Bᵏ (obyčajné násobenie) je na mieste (i, j) počet sledov dĺžky k z vᵢ do vⱼ.</li>' +
    '<li><b>Boolovské mocniny</b> B⁽ᵏ⁾ = (E ∨ B)ᵏ: jednotka na (i, j) ⇔ existuje sled dĺžky ≤ k ⇔ d(vᵢ, vⱼ) ≤ k. Preto d(vᵢ, vⱼ) = najmenšie k, pre ktoré je b⁽ᵏ⁾ᵢⱼ = 1.</li>' +
    '<li><b>Dôsledky:</b> graf je súvislý ⇔ B⁽ⁿ⁻¹⁾ má samé jednotky; z matíc určíme excentricity, priemer, polomer, stred.</li>' +
    '<li>Maticová veta o kostrách: počet kostier = ľubovoľný algebraický doplnok matice D − B.</li></ul>'],
  8: ['Sformulujte a dokážte nutnú a postačujúcu podmienku pre acyklickosť digrafu.',
    '<ul><li><b>Veta:</b> digraf G je acyklický ⇔ každý jeho neprázdny podgraf obsahuje vrchol so vstupným stupňom 0 (ekvivalentne: vrcholy sa dajú očíslovať tak, že každá hrana ide z menšieho čísla na väčšie).</li>' +
    '<li><b>⇒:</b> Nech G je acyklický a H jeho podgraf. Vezmime najdlhšiu cestu v H, nech začína vo v. Keby do v viedla hrana z u: ak u leží na ceste, vznikne cyklus; ak nie, cesta sa dá predĺžiť. Spor ⇒ d⁻(v) = 0.</li>' +
    '<li><b>⇐:</b> Keby G obsahoval cyklus C, podgraf C nemá vrchol so vstupným stupňom 0 (každý vrchol cyklu má vstupnú hranu z cyklu). Spor.</li>' +
    '<li><b>Algoritmus:</b> opakovane odoberáme vrcholy so vstupným stupňom 0 (vrstvy). Ak odoberieme všetky, digraf je acyklický a poradie odoberania je topologické; ak sa zastavíme, zvyšok obsahuje cyklus.</li></ul>'],
  9: ['Veta o delení so zvyškom. Kongruencia na množine celých čísel, vlastnosti kongruencie.',
    '<ul><li><b>Veta o delení so zvyškom:</b> pre a ∈ ℤ, m ∈ ℕ existujú jediné q, r ∈ ℤ, že a = q · m + r a 0 ≤ r < m. (Dôkaz existencie: r = najmenší nezáporný prvok množiny {a − qm}; jednoznačnosť: rozdiel dvoch zápisov je násobok m menší ako m.)</li>' +
    '<li><b>Kongruencia:</b> a ≡ b (mod m) ⇔ m | (a − b) ⇔ a a b majú pri delení m rovnaký zvyšok.</li>' +
    '<li>Je to <b>ekvivalencia</b> na ℤ; triedy = zvyškové triedy 0̄, 1̄, …, m − 1̄ (ℤₘ).</li>' +
    '<li>Zlučiteľnosť s operáciami: ak a ≡ b, c ≡ d (mod m), tak a + c ≡ b + d, a − c ≡ b − d, a · c ≡ b · d, aⁿ ≡ bⁿ (mod m). Delenie len ak nsd(c, m) = 1.</li></ul>'],
  10: ['Boolovský zväz. Definícia a základné vlastnosti.',
    '<ul><li><b>Distributívny zväz:</b> x ∧ (y ∨ z) = (x ∧ y) ∨ (x ∧ z) (a duálne). V distributívnom zväze má každý prvok najviac jeden komplement.</li>' +
    '<li><b>Komplement</b> prvku a (v zväze s 0 a 1): a′ s a ∧ a′ = 0, a ∨ a′ = 1. <b>Komplementárny zväz</b>: každý prvok má komplement.</li>' +
    '<li><b>Boolovský zväz</b> = distributívny + komplementárny. Platia De Morganove zákony (a ∨ b)′ = a′ ∧ b′, (a′)′ = a.</li>' +
    '<li>Príklady: (P(A); ⊆), (Dₙ; |) pre n súčin rôznych prvočísel, {0, 1}ⁿ. Každý konečný boolovský zväz je izomorfný s (P(A); ⊆), má teda 2ⁿ prvkov.</li></ul>'],
  11: ['Eulerovské grafy, hamiltonovské grafy – definície a základné vlastnosti.',
    '<ul><li><b>Eulerovský ťah</b> obsahuje každú hranu práve raz; graf je <b>eulerovský</b>, ak má uzavretý eulerovský ťah.</li>' +
    '<li><b>Veta:</b> súvislý graf je eulerovský ⇔ všetky stupne sú párne. Otvorený eulerovský ťah ⇔ práve 2 vrcholy nepárneho stupňa. Eulerovský graf nemá most.</li>' +
    '<li><b>Hamiltonovská kružnica</b> prechádza každým vrcholom práve raz; graf je <b>hamiltonovský</b>, ak ju má. Nutné: súvislý, bez artikulácie; bipartitný hamiltonovský má párny počet vrcholov.</li>' +
    '<li>Postačujúce: Diracova veta (δ(G) ≥ n/2, n ≥ 3), Oreho veta (deg u + deg v ≥ n pre nesusedné u, v). Pre hamiltonovskosť nie je známa jednoduchá charakterizácia.</li></ul>'],
  12: ['Dĺžky minimálnych spojení v hranovo ohodnotenom digrafe. Floydov algoritmus.',
    '<ul><li>Hranovo ohodnotený digraf, dĺžka spojenia (cesty) = súčet váh; minimálne spojenie, <b>dištančná matica</b> D (∞, ak spojenie neexistuje). Predpoklad: žiadny cyklus zápornej dĺžky.</li>' +
    '<li><b>Floyd:</b> D⁽⁰⁾ = matica váh (0 na diagonále, ∞ kde nie je hrana). Pre k = 1, …, n: dᵢⱼ⁽ᵏ⁾ = min(dᵢⱼ⁽ᵏ⁻¹⁾, dᵢₖ⁽ᵏ⁻¹⁾ + dₖⱼ⁽ᵏ⁻¹⁾). D⁽ⁿ⁾ je dištančná matica.</li>' +
    '<li>Význam: dᵢⱼ⁽ᵏ⁾ = dĺžka najkratšej cesty z vᵢ do vⱼ, ktorej vnútorné vrcholy sú len z {v₁, …, vₖ} (dôkaz indukciou podľa k). Zložitosť O(n³).</li>' +
    '<li>Porovnanie: Dijkstra počíta z jedného vrchola a vyžaduje nezáporné váhy.</li></ul>']
};

// =======================
// KAPITOLY, TESTY, OTÁZKY
// =======================
// úloha skúšky s vlastným znením (t.text) a riešením (t.extra)
function skGenFixed(t) {
  const g = Tasks[t.id].gen(t.opt);
  if (t.text) g.statement = t.text + (t.id === 'spanning' ? (g.statement.match(/<div class="center">[\s\S]*<\/div>/)?.[0] || '') : '');
  if (t.extra) g.solution = t.extra + g.solution;
  return g;
}

(() => {
  const label = s => s.label || `Skúška ${s.code}`;
  const genT = skGenFixed;
  const letters = 'abcd';
  SKUSKY.forEach(s => {
    const id = 'sk-' + s.code.toLowerCase();
    const real = s.tasks.filter(t => t.id);
    EXAMS['skuska-' + s.code] = {
      zp: 3, real: true, skuska: true,
      name: label(s), desc: (s.kind === 'paper' ? '' : 'online, ') + s.year + ' · ' + real.map(t => t.id === 'fixed-q' ? t.opt.title : Tasks[t.id].title).join(' · '),
      time: 90, fixed: real.map(t => ({ ...t, _sk: true }))
    };
    const parts = s.tasks.map((t, i) => {
      if (!t.id) return `<h3>Úloha ${i + 1} (${t.pts} b)</h3><div class="statement">${t.statement}</div><p class="muted">${t.note}</p>`;
      const g = genT(t);
      return `<h3>Úloha ${i + 1} (${t.pts} b)</h3><div class="statement">${g.statement}</div>${Blocks.sol(g.solution)}`;
    }).join('');
    const theory = s.theory ? '<h3>Teória – zakrúžkujte správne možnosti (môže byť aj viac správnych)</h3><ol>' + s.theory.map(q =>
      `<li><p>${q.q}</p><ul>${q.o.map((o, i) => `<li>${letters[i]}) ${o}${q.c.includes(i) ? ' ✅' : ''}</li>`).join('')}</ul><p class="muted">${q.e}</p></li>`).join('') + '</ol>' : '';
    const open = s.open ? '<h3>Otvorené otázky</h3><ol>' + s.open.map(k => `<li>${SK_OPEN[k][0]}</li>`).join('') + '</ol><p class="muted">Osnovy odpovedí sú v kapitole „Teória na skúšku – otvorené otázky“.</p>' : '';
    THEORY.push({
      id, zp: 3, topic: 'skuska', title: `${label(s)} (${s.kind === 'paper' ? s.year : 'online, ' + s.year})`,
      practice: [...new Set(s.tasks.map(t => t.id || t.practice).filter(x => x && x !== 'fixed-q'))],
      html: `<p><b>${s.kind === 'paper' ? 'Papierová skúška' : 'Online skúška'}</b>, rok: <b>${s.year}</b>. ${s.kind === 'paper' ? 'Časť Príklady: 5 × 7 bodov, k tomu teória na zakrúžkovanie (4 × 2 b) a otvorené otázky (spolu 27 – 28 b).' : 'Čas 90 minút, 5 úloh po 8 bodov, všetky tvrdenia treba zdôvodniť.'}` +
        ` Ako test s hodnotením ho spustíš na úvodnej obrazovke v režime Skúška (body sú prepočítané na 5 za úlohu).</p>` + parts + theory + open
    });
  });

  THEORY.push({
    id: 'sk-otazky', zp: 3, topic: 'skteoria', title: 'Teória na skúšku – otvorené otázky', practice: [],
    html: '<p>Otázky, ktoré sa objavili v časti „Vypracujte odpovede“ na skúškach z roku 2018. Ku každej je osnova: definície, hlavné vety a čo nevynechať.</p>' +
      Object.entries(SK_OPEN).map(([k, [q, a]]) => `<h3>${k}. ${q}</h3>${a}`).join('')
  });
  THEORY.push({
    id: 'sk-info', zp: 3, topic: 'skteoria', title: 'Ako vyzerá skúška', practice: ['mst', 'dijkstra', 'floyd', 'rooted-trees', 'huffman', 'chromatic', 'acyclic', 'boolean4'],
    html: '<ul><li><b>Papierová skúška (2018):</b> 5 príkladov po 7 bodov, teória na zakrúžkovanie (4 otázky po 2 b, môže byť viac správnych odpovedí) a 4 otvorené otázky (6 – 7 b).</li>' +
      '<li><b>Online skúška (pravdepodobne 2020 – 2021):</b> 90 minút, 5 úloh po 8 bodov, riešenie odovzdané ako PDF, všetky tvrdenia treba zdôvodniť.</li></ul>' +
      '<p><b>Čo sa opakuje takmer v každom zadaní:</b></p><ol><li>Vlastnosti relácie (často na ℤ alebo ℕ) – definícia, áno/nie, dôkaz alebo kontrapríklad.</li><li>Boolovská funkcia – NDT, NKT, MDT, MKT (aj 4 premenné, Karnaughova mapa 4 × 4) alebo splniteľnosť / vyplývanie.</li>' +
      '<li>Grafy z matice susednosti – vzdialenosti, excentricity, priemer, polomer, stred; grafové postupnosti; planárne grafy (Eulerov vzorec n − m + f = 2).</li><li>Počet kostier (maticová veta), koreňové kostry digrafu, acyklickosť digrafu.</li>' +
      '<li>Algoritmy na ohodnotených grafoch – Prim, Kruskal, Dijkstra, Floyd; Huffmanov kód; farbenie grafu.</li></ol>' +
      '<p class="muted">Úlohy zo skúšok sú v aplikácii prepísané z fotiek. Pri rozmazaných obrázkoch (najmä z roku 2018) je to vyznačené – ak niečo nesedí s tvojím zadaním, ver zadaniu.</p>'
  });

  // náhodná skúška
  EXAMS.skuska = {
    zp: 3, name: 'Skúška – náhodné zadanie', desc: 'Relácie, boolovské funkcie, grafy a algoritmy na grafoch.', time: 90,
    slots: [['relation-inf', 'poset-div', 'supinf'], ['boolean4', 'entail', 'clauses-sat'], ['matrix-dist', 'havel', 'spanning', 'chromatic', 'rooted-trees', 'acyclic'], ['mst', 'dijkstra'], ['floyd', 'huffman', 'lattice']]
  };

  // otázky na zakrúžkovanie do ABC kvízu (iba s jednou správnou odpoveďou)
  let qid = 900;
  const add = (topic, q, opts, ci, e) => {
    QUESTIONS.push({ id: ++qid, topic, q, a: opts[0], b: opts[1], c: opts[2], correct: 'abc'[ci], e, zp: 3 });
  };
  add('rel', 'Nech (A; R) je ČUM a ∅ ≠ M ⊂ A. Suprémum množiny M', ['nie je prvkom M', 'musí byť prvkom M', 'môže a nemusí byť prvkom M'], 2, 'sup{2, 3} = 6 ∉ M v (ℕ; |), ale sup{2, 4} = 4 ∈ M.');
  add('rel', 'Ktorá rovnosť platí v každom distributívnom zväze?', ['x ∧ (y ∨ z) = (x ∧ y) ∨ z', 'x ∨ (y ∧ x) = x', 'x ∧ y = y ∨ x'], 1, 'Absorpcia platí v každom zväze. Distributívne pravidlo je x ∧ (y ∨ z) = (x ∧ y) ∨ (x ∧ z).');
  add('graph', 'Ktoré tvrdenie platí pre každý súvislý graf G?', ['každý jeho podgraf je súvislý', 'obsahuje most alebo artikuláciu', 'existuje jeho planárny podgraf'], 2, 'Napr. jeden vrchol alebo kostra je planárny podgraf. Cₙ nemá most ani artikuláciu.');
  add('graph', 'Eulerovský graf', ['neobsahuje artikuláciu', 'neobsahuje most', 'je vždy planárny'], 1, 'Každá hrana leží na uzavretom eulerovskom ťahu, nemôže byť mostom. K₅ je eulerovský a nie je planárny.');
  add('graph', 'Nech G je graf na n vrcholoch a G̅ jeho komplement. Potom G ∪ G̅ je', ['úplný graf Kₙ', 'graf G', 'graf bez hrán'], 0, 'Každá dvojica vrcholov je spojená buď v G, alebo v G̅.');
  add('rel', 'V komplementárnom zväze ku každému prvku', ['existuje práve jeden komplement', 'existuje aspoň jeden komplement', 'môže a nemusí existovať komplement'], 1, 'Jednoznačnosť komplementu zaručuje až distributívnosť.');
  add('graph', 'Ak graf neobsahuje kružnicu, tak', ['má práve jednu kostru', 'nemá kostru', 'môže aj nemusí mať kostru'], 2, 'Les má kostru, len ak je súvislý (je to strom).');
  add('rel', 'Relácia xRy ⇔ |x − y| < 5 na ℤ je', ['reflexívna a symetrická, nie tranzitívna', 'ekvivalencia', 'čiastočné usporiadanie'], 0, '(0, 4), (4, 8) ∈ R, ale (0, 8) ∉ R.');
  add('logic', 'Každá boolovská funkcia n premenných sa dá zapísať ako elementárna konjunkcia alebo elementárna disjunkcia.', ['áno', 'nie', 'iba pre n ≤ 2'], 1, 'Napr. x ⊕ y nie je ani elementárna konjunkcia, ani disjunkcia.');
  add('graph', 'Ktorú vlastnosť musí mať hamiltonovský graf (n ≥ 3)?', ['neobsahuje artikuláciu', 'je bipartitný s nepárnym počtom vrcholov', 'nie je eulerovský'], 0, 'Po odobratí vrchola z hamiltonovskej kružnice ostane cesta, graf je stále súvislý.');
  add('graph', 'Ak digraf obsahuje prameň (vrchol, z ktorého hrany iba vychádzajú), tak', ['neobsahuje cyklus', 'obsahuje určite aj ústie', 'obsahuje vrchol so vstupným stupňom väčším ako výstupný'], 2, 'Súčet vstupných stupňov = súčet výstupných.');
  add('rel', 'Zloženie dvoch injektívnych zobrazení', ['je injektívne', 'nie je injektívne', 'môže, ale nemusí byť injektívne'], 0, 'g(f(x)) = g(f(y)) ⇒ f(x) = f(y) ⇒ x = y.');
  add('rel', 'Ak má zväz sedem prvkov a je distributívny, tak', ['je aj komplementárny', 'nie je komplementárny', 'môže, ale nemusí byť komplementárny'], 1, 'Distributívny + komplementárny = boolovský, ten má 2ⁿ prvkov.');
  add('graph', 'Ak dva grafy majú rovnaké stupne vrcholov, tak', ['určite sú izomorfné', 'určite nie sú izomorfné', 'môžu, ale nemusia byť izomorfné'], 2, 'C₆ a 2C₃ majú všetky stupne 2.');
  add('graph', 'Ak digraf obsahuje dva silné komponenty, tak', ['je silne súvislý', 'nie je silne súvislý', 'môže, ale nemusí byť silne súvislý'], 1, 'Silne súvislý digraf má jediný silný komponent.');
  add('graph', 'Súvislý planárny graf má n vrcholov, m hrán a f oblastí. Platí', ['n − m + f = 2', 'n + m − f = 2', 'm − n + f = 2'], 0, 'Eulerov vzorec.');
  add('graph', 'Floydov algoritmus počíta', ['minimálnu kostru', 'dĺžky minimálnych spojení medzi všetkými dvojicami vrcholov', 'dĺžky minimálnych ciest iba z jedného vrchola'], 1, 'D⁽ᵏ⁾: dᵢⱼ = min(dᵢⱼ, dᵢₖ + dₖⱼ). Z jedného vrchola počíta Dijkstra.');
  add('graph', 'Primov algoritmus', ['v každom kroku pridá najlacnejšiu hranu, ktorá spája strom s vrcholom mimo stromu', 'usporiada všetky hrany a berie tie, ktoré nevytvoria kružnicu', 'hľadá najkratšiu cestu'], 0, 'Možnosť b) opisuje Kruskalov (pažravý) algoritmus.');
})();

// =======================
// NÁVODY
// =======================
Object.assign(GUIDES, {
  'mst': {
    steps: ['<b>Prim:</b> začni v zadanom vrchole. V každom kroku pozri všetky hrany, ktoré vedú zo stromu von, a pridaj najlacnejšiu. Pri rovnakej váhe vyber vrchol s menším číslom.',
      '<b>Kruskal (pažravý):</b> zoraď hrany podľa váhy a postupne ich ber; hranu, ktorá by vytvorila kružnicu, preskoč.',
      'Zapisuj tabuľku krokov (krok, hrana, váha), aby bol postup jasný.', 'Skonči, keď máš n − 1 hrán, a sčítaj váhy.'],
    traps: ['Prim pridáva hranu zo <b>stromu</b> von, nie najlacnejšiu hranu v celom grafe.', 'Kostra má presne n − 1 hrán a nesmie mať kružnicu.'],
    check: 'Prim aj Kruskal musia dať rovnakú váhu.'
  },
  'dijkstra': {
    steps: ['Zdroj má hodnotu 0, ostatné ∞.', 'Vyber neoznačený vrchol s najmenšou hodnotou a označ ho natrvalo.', 'Pre jeho susedov skús zlepšiť hodnotu: d(v) = min(d(v), d(u) + w(u, v)).', 'Opakuj, kým nie sú označené všetky vrcholy. Zapisuj riadok za každý krok.'],
    traps: ['Natrvalo označená hodnota sa už nemení.', 'Dijkstra nefunguje so zápornými váhami.'],
    check: 'Pre každý vrchol vieš ukázať cestu so súčtom rovným jeho hodnote.'
  },
  'floyd': {
    steps: ['D⁽⁰⁾: na diagonále 0, váha hrany (i, j) alebo ∞.', 'Pre k = 1, …, n: prepíš k-ty riadok a k-ty stĺpec (tie sa nemenia) a ostatné políčka porovnaj: dᵢⱼ = min(dᵢⱼ, dᵢₖ + dₖⱼ).', 'Posledná matica D⁽ⁿ⁾ je dištančná matica.'],
    traps: ['V digrafe záleží na smere: riadok = odkiaľ, stĺpec = kam.', 'Ak je dᵢₖ alebo dₖⱼ ∞, políčko sa nezmení.'],
    check: 'Diagonála ostane 0 a každé číslo zodpovedá nejakej ceste v grafe.'
  },
  'rooted-trees': {
    steps: ['Zostav maticu D⁻ − A: na diagonále vstupné stupne, na mieste (i, j) −1, ak vedie hrana z vᵢ do vⱼ.', 'Vynechaj riadok a stĺpec koreňa.', 'Vypočítaj determinant – to je počet koreňových kostier.', 'Jednu kostru nájdeš prehľadávaním do šírky z koreňa po smere hrán.'],
    traps: ['Diagonála sú <b>vstupné</b> stupne (kostra s koreňom – do každého iného vrchola vchádza práve jedna hrana).', 'Vynechávaš riadok aj stĺpec práve koreňa.'],
    check: 'Ak sa z koreňa nedá dostať do niektorého vrchola, výsledok musí byť 0.'
  },
  'huffman': {
    steps: ['Zoraď pravdepodobnosti.', 'Spoj dve najmenšie do nového vrchola so súčtom a vráť ho do zoznamu.', 'Opakuj, kým neostane jeden vrchol (koreň).', 'Ľavým hranám daj 0, pravým 1; kód listu = cesta od koreňa.', 'Vonkajšia w-dĺžka = Σ pᵢ · (dĺžka kódu i).'],
    traps: ['Spájaš vždy dve <b>najmenšie</b> hodnoty v aktuálnom zozname, aj novo vzniknuté.', 'Pri rovnakých pravdepodobnostiach môže vyjsť iný strom, w-dĺžka je však rovnaká.'],
    check: 'Súčet pravdepodobností je 1 a kódy sú bezprefixové (žiadny nie je začiatkom iného).'
  },
  'chromatic': {
    steps: ['<b>χ(G):</b> nájdi dolný odhad (trojuholník ⇒ aspoň 3, K₄ ⇒ aspoň 4, nepárna kružnica ⇒ aspoň 3) a ukáž farbenie s toľkými farbami.', '<b>χ\'(G):</b> Vizingova veta: Δ ≤ χ\' ≤ Δ + 1. Skús ofarbiť hrany Δ farbami.', 'Eulerovský: súvislý a všetky stupne párne. Hamiltonovský: hľadaj kružnicu cez všetky vrcholy; artikulácia ho vylučuje.'],
    traps: ['Bipartitný graf (bez nepárnych kružníc) má χ = 2 a χ\' = Δ.', 'Pri planárnosti pomáha m ≤ 3n − 6, resp. hľadanie K₅ / K₃,₃.'],
    check: 'Susedné vrcholy (hrany so spoločným vrcholom) nemajú rovnakú farbu.'
  },
  'acyclic': {
    steps: ['Nájdi vrcholy, do ktorých nevchádza žiadna hrana (vstupný stupeň 0) – prvá vrstva.', 'Odober ich aj s hranami a zopakuj.', 'Ak odoberieš všetky vrcholy, digraf je acyklický a poradie vrstiev je topologické usporiadanie.', 'Ak ostanú vrcholy a každý má vstupnú hranu, digraf obsahuje cyklus – ukáž ho.'],
    traps: ['Pozor na smer šípok – rozhoduje vstupný stupeň.', 'Nestačí nájsť jeden prameň, musíš pokračovať až do konca.'],
    check: 'V topologickom poradí vedie každá hrana „dopredu“.'
  },
  'poset-div': {
    steps: ['Nakresli Hasseho diagram (a | b ⇒ a nižšie).', 'Minimálne = nič pod nimi, maximálne = nič nad nimi.', 'Najmenší existuje iba ak je jediný minimálny a delí všetky; najväčší analogicky.', 'Zväz: každá dvojica musí mať spojenie (najmenší spoločný násobok v A) a priesek (najväčší spoločný deliteľ v A).'],
    traps: ['Spojenie aj priesek musia byť prvky množiny A.', 'Dva minimálne prvky ⇒ najmenší prvok neexistuje ⇒ nie je zväz.'],
    check: 'Každý prvok leží nad nejakým minimálnym a pod nejakým maximálnym.'
  },
  'boolean4': {
    steps: ['Vyplň pravdivostnú tabuľku (16 riadkov pre 4 premenné).', 'NDT: z riadkov s f = 1 elementárne konjunkcie; NKT: z riadkov s f = 0 elementárne disjunkcie (premennú s hodnotou 1 neguj).', 'Karnaughova mapa 4 × 4: riadky x y, stĺpce z w v poradí 00, 10, 11, 01.', 'Pokry jednotky (pre MKT nuly) čo najväčšími obdĺžnikmi 1, 2, 4, 8 – aj cez okraje a rohy mapy.'],
    traps: ['Mapa sa zatáča: ľavý a pravý stĺpec susedia, horný a dolný riadok tiež, aj štyri rohy tvoria skupinu.', 'Pri MKT sa skupina núl prepisuje s opačnými literálmi.'],
    check: 'Dosadením niekoľkých riadkov tabuľky over, že výsledok dáva rovnaké hodnoty.'
  }
});
