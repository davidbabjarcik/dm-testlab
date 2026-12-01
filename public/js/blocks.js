'use strict';

// =======================
// STAVEBNÉ BLOKY pre teóriu a riešenia
// (diagramy s pevnými polohami, matice, tabuľky, Havlov postup)
// =======================
const Blocks = (() => {
  // ---------- množiny a ČUM ----------
  const div = a => Poset.make(a.map(String), (i, j) => a[j] % a[i] === 0);
  const fam = a => Poset.make(a.map(s => s ? '{' + [...s].join(',') + '}' : '∅'), (i, j) => [...a[i]].every(x => a[j].includes(x)));
  const set = a => a.length ? '{' + a.join(', ') + '}' : '∅';

  // ---------- rozloženie ----------
  const table = (head, rows) => `<div class="bl-scroll"><table class="bl-t"><tr>${head.map(x => `<th>${x}</th>`).join('')}</tr>` +
    rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('') + '</table></div>';
  const row = (...x) => `<div class="bl-figs">${x.join('')}</div>`;
  const sol = h => `<details class="bl-sol"><summary>Ukázať riešenie</summary><div class="bl-work">${h}</div></details>`;
  const caption = c => c ? `<figcaption>${c}</figcaption>` : '';

  const mx = (M, name, lab, cls) => `<figure class="bl-mxf">${caption(name)}<div class="bl-scroll"><table class="bl-mx">` +
    (lab ? `<tr><td class="l"></td>${lab.map(l => `<td class="l">${l}</td>`).join('')}</tr>` : '') +
    M.map((r, i) => `<tr>${lab ? `<td class="l">${lab[i]}</td>` : ''}` +
      r.map((x, j) => `<td class="${j === 0 ? 'first ' : ''}${j === r.length - 1 ? 'last ' : ''}${cls ? cls(i, j) : ''}">${String(x).replace('-', '−')}</td>`).join('') +
      '</tr>').join('') + '</table></div></figure>';

  // ---------- diagramy ----------
  // pos = [[x, úroveň], ...]
  function hasse(P, pos, cap = '') {
    const top = Math.max(...pos.map(p => p[1]));
    const W = Math.max(...pos.map(p => p[0])) + 60, H = top * 62 + 50;
    const xy = pos.map(([x, y]) => [x, H - 25 - y * 62]);
    return `<figure><svg class="bl-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Hasseho diagram">` +
      P.covers.map(([a, b]) => `<line class="e" x1="${xy[a][0]}" y1="${xy[a][1]}" x2="${xy[b][0]}" y2="${xy[b][1]}"/>`).join('') +
      xy.map(([x, y], i) => {
        const w = Math.max(28, P.labels[i].length * 7.5 + 12);
        return `<rect class="n" x="${x - w / 2}" y="${y - 13}" width="${w}" height="26" rx="13"/><text x="${x}" y="${y}">${P.labels[i]}</text>`;
      }).join('') + `</svg>${caption(cap)}</figure>`;
  }

  function graph(n, edges, lab, o = {}) {
    const W = o.w || 210, H = o.h || W, c = W / 2, R = c - 22;
    const pos = o.pos || U.range(n).map(i => {
      const a = -Math.PI / 2 + 2 * Math.PI * i / n;
      return [+(c + R * Math.cos(a)).toFixed(1), +(c + R * Math.sin(a)).toFixed(1)];
    });
    const hot = i => o.hl && o.hl.includes(i) ? 'hot' : '';
    return `<figure><svg class="bl-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Diagram grafu">` +
      edges.map(([a, b], k) => `<line class="e ${o.cls ? o.cls(k) : ''}" x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}"/>`).join('') +
      pos.map(([x, y], i) => `<circle class="n ${hot(i)}" cx="${x}" cy="${y}" r="15"/><text class="${hot(i)}" x="${x}" y="${y}">${lab[i]}</text>`).join('') +
      `</svg>${caption(o.cap)}</figure>`;
  }

  // ---------- význačné prvky, sup, inf ----------
  // M = indexy prvkov; výsledky sú tiež indexy (least, great, sup, inf: -1 = neexistuje)
  function bounds(P, M) {
    const L = P.L, R = U.range(P.n);
    const first = a => a.length ? a[0] : -1;
    const h = R.filter(x => M.every(a => L[a][x])), d = R.filter(x => M.every(a => L[x][a]));
    return {
      min: M.filter(i => !M.some(j => j !== i && L[j][i])),
      max: M.filter(i => !M.some(j => j !== i && L[i][j])),
      least: first(M.filter(i => M.every(j => L[i][j]))),
      great: first(M.filter(i => M.every(j => L[j][i]))),
      h, d,
      sup: first(h.filter(x => h.every(y => L[x][y]))),
      inf: first(d.filter(x => d.every(y => L[y][x])))
    };
  }

  function infoTable(P, Ms) {
    const nm = a => a.map(i => P.labels[i]);
    const one = i => i < 0 ? 'neexistuje' : P.labels[i];
    return table(['M', 'minimálne', 'maximálne', 'najmenší', 'najväčší', 'h(M)', 'sup M', 'd(M)', 'inf M'], Ms.map(M => {
      const r = bounds(P, M.map(x => P.labels.indexOf(x)));
      return [set(M), nm(r.min).join('; '), nm(r.max).join('; '), one(r.least), one(r.great),
        set(nm(r.h)), `<b>${one(r.sup)}</b>`, set(nm(r.d)), `<b>${one(r.inf)}</b>`];
    }));
  }

  function pairs(P) {
    const out = [], nm = i => i < 0 ? 'neexistuje' : P.labels[i];
    for (let i = 0; i < P.n; i++) for (let j = i + 1; j < P.n; j++) {
      if (!P.L[i][j] && !P.L[j][i]) out.push([`${P.labels[i]} a ${P.labels[j]}`, nm(P.sup(i, j)), nm(P.inf(i, j))]);
    }
    return table(['neporovnateľná dvojica', 'spojenie (sup)', 'priesek (inf)'], out);
  }

  const compl = P => table(['prvok', 'komplementy'],
    P.labels.map((l, i) => [l, P.compl(i).map(j => P.labels[j]).join('; ') || '<span class="badtxt">nemá</span>']));

  // ---------- Havlova veta ----------
  // Vrcholy si držia písmeno aj po preusporiadaní, takže z postupu hneď vidno hrany.
  function havel(seq, names = true) {
    const s = [...seq].sort((a, b) => b - a), L = 'ABCDEFGHIJ', rounds = [], edges = [];
    let cur = s.map((d, v) => ({ v, d })), reason = '';
    while (true) {
      cur.sort((a, b) => b.d - a.d || a.v - b.v);
      if (cur.some(x => x.d < 0)) { reason = 'záporné číslo'; break; }
      if (cur.every(x => x.d === 0)) break;
      if (cur[0].d >= cur.length) { reason = 'nie je dosť čísel na odčítanie'; break; }
      const [f, ...r] = cur, to = r.slice(0, f.d);
      rounds.push({ row: cur, f: f.v, d: f.d, to: to.map(x => x.v) });
      to.forEach(x => edges.push([f.v, x.v, rounds.length - 1]));
      cur = r.map((x, i) => ({ v: x.v, d: i < f.d ? x.d - 1 : x.d }));
    }
    const ok = !reason, E = edges.map(e => [e[0], e[1]]);
    const num = x => String(x.d).replace('-', '−') + (names ? `<sub>${L[x.v]}</sub>` : '');
    const html = '<div class="bl-hv">' +
      rounds.map(r => `<div>${r.row.map((x, i) => `<span class="${i === 0 ? 'take' : i <= r.d ? 'dec' : ''}">${num(x)}</span>`).join('')}</div>`).join('') +
      `<div>${cur.map(x => `<span>${num(x)}</span>`).join('')}<em class="${ok ? 'oktxt' : 'badtxt'}">${ok ? 'samé nuly, je grafová' : reason + ', nie je grafová'}</em></div></div>`;
    return {
      ok, html, E, degrees: s,
      steps: rounds.map((r, k) => graph(s.length, E.filter((_, i) => edges[i][2] <= k), [...L], {
        w: 200, cls: i => edges[i][2] === k ? 'new' : '',
        cap: `${k + 1}. krok: ${L[r.f]} spojíme s ${r.to.map(v => L[v]).join(', ')}`
      })),
      final: cap => graph(s.length, E, s.map((d, i) => L[i] + d), { w: 230, cap })
    };
  }

  // ---------- matice B(k) ----------
  const powers = (B, lab) => {
    const pw = Graph.boolPowers(B);
    return row(...pw.map((M, k) => mx(M, `B<sup>(${k + 1})</sup>`, lab, (i, j) => k && M[i][j] && !pw[k - 1][i][j] ? 'new' : '')));
  };

  function dist(n, edges) {
    const lab = U.range(n).map(i => 'v' + (i + 1)), B = Graph.adj(n, edges), D = Graph.dist(n, edges);
    const pr = f => {
      const o = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (f(D[i][j])) o.push(`{${lab[i]}, ${lab[j]}}`);
      return o.length ? o.join(', ') : 'žiadna dvojica';
    };
    const ecc = D.map(r => Math.max(...r)), r = Math.min(...ecc), P = Math.max(...ecc), cen = U.range(n).filter(i => ecc[i] === r);
    const eccT = table(['vrchol', ...lab], [['excentricita', ...ecc.map((e, i) => cen.includes(i) ? `<b class="oktxt">${e}</b>` : e)]]) +
      `<p><b>r(G) = ${r}, P(G) = ${P}, stred = {${cen.map(i => lab[i]).join(', ')}}.</b> Kontrola: r ≤ P ≤ 2r, teda ${r} ≤ ${P} ≤ ${2 * r}.</p>`;
    return {
      lab, B, D, ecc, r, P, cen, pr, eccT,
      mats: powers(B, lab),
      res: `<ul><li>Vzdialenosť presne 3: ${pr(x => x === 3)}</li><li>Vzdialenosť väčšia ako 3: ${pr(x => x > 3)}</li></ul>` + eccT
    };
  }

  // ---------- D − B a počet kostier ----------
  function lap(n, edges) {
    const B = Graph.adj(n, edges), d = Graph.degrees(n, edges);
    const Q = B.map((r, i) => r.map((x, j) => i === j ? d[i] : x ? -1 : 0));
    const D = d.map((x, i) => d.map((_, j) => i === j ? x : 0));
    const del = k => {
      const K = U.range(n).filter(x => x !== k);
      return K.map(i => K.map(j => Q[i][j]));
    };
    return { B, D, Q, del, count: Graph.det(del(0)) };
  }

  // matica incidencie (vrcholy × hrany)
  const incidence = (n, edges) => U.range(n).map(v => edges.map(e => e.includes(v) ? 1 : 0));

  // ---------- rezolučná tabuľka (zápis z prednášky a cvičení) ----------
  // order = poradie premenných; bez neho sa vyberá tá, pri ktorej vznikne najmenej klauzúl
  function resRun(K, order) {
    const varOf = l => l.replace('¬', ''), has = (c, l) => c.includes(l);
    const all = Logic.dedupe(K.map(Logic.normClause));
    const cols = all.map(c => ({ c, born: -1, used: c.some(l => has(c, Logic.neg(l))) ? -1 : null }));
    const left = new Set(all.flat().map(varOf)), rows = [];
    let empty = false;
    while (left.size && !empty) {
      const live = () => cols.filter(x => x.used === null);
      const load = p => live().filter(x => has(x.c, p)).length * live().filter(x => has(x.c, '¬' + p)).length;
      const p = (order || []).find(x => left.has(x)) || [...left].sort((x, y) => load(x) - load(y) || x.localeCompare(y))[0];
      left.delete(p);
      const k = rows.length, act = live(), marks = new Map();
      const pos = act.filter(x => has(x.c, p)), neg = act.filter(x => has(x.c, '¬' + p));
      if (!pos.length && !neg.length) { rows.push({ p, marks, pos: [], neg: [] }); continue; }
      pos.forEach(x => marks.set(x, '1'));
      neg.forEach(x => marks.set(x, '0'));
      [...pos, ...neg].forEach(x => { x.used = k; });
      rows.push({ p, marks, pos: pos.map(x => x.c), neg: neg.map(x => x.c) });
      for (const x of pos) for (const y of neg) {
        if (empty) break;
        const c = Logic.normClause([...x.c.filter(l => l !== p), ...y.c.filter(l => l !== '¬' + p)]);
        const taut = c.some(l => has(c, Logic.neg(l)));
        if (cols.some(q => (q.used === null || q.born === k) && q.c.join() === c.join())) continue;
        cols.push({ c, born: k, used: taut ? k : null, taut });
        if (!c.length) empty = true;
      }
    }
    // ohodnotenie odzadu: p = 1, ak niektorá klauzula s p nie je splnená inak
    const model = {}, back = [];
    if (!empty) {
      [...rows].reverse().forEach(({ p, pos, neg }) => {
        const open = (list, lit) => list.find(c => !c.some(l => l !== lit && (l[0] === '¬' ? model[varOf(l)] === false : model[l] === true)));
        const need1 = open(pos, p), need0 = open(neg, '¬' + p);
        model[p] = !!need1;
        back.push({ p, v: +model[p], c: need1 || need0 || null });
      });
    }
    return { rows, cols, sat: !empty, model, back };
  }

  function resTable(K, order) {
    const r = resRun(K, order);
    const head = r.cols.map(x => x.born < 0 ? `<th>${Logic.clauseStr(x.c)}</th>` : '<td class="off"></td>').join('');
    const body = r.rows.map(({ p, marks }, k) => `<tr><th>${p}</th>` + r.cols.map(x => {
      if (x.born > k) return '<td class="off"></td>';
      if (x.born === k) return `<th class="${x.c.length ? '' : 'f'}">${Logic.clauseStr(x.c)}${x.taut ? ' = T' : ''}</th>`;
      const m = marks.get(x);
      return m ? `<td class="m${m}">${m}</td>` : `<td>${x.used !== null && x.used < k || x.taut ? '×' : ''}</td>`;
    }).join('') + '</tr>').join('');
    let h = `<div class="bl-scroll"><table class="bl-res"><tr><td class="off"></td>${head}</tr>${body}</table></div>` +
      `<p class="muted">1 = klauzula obsahuje premennú, 0 = obsahuje jej negáciu, × = klauzula sa už nepoužíva. Nové klauzuly sú vpravo v riadku, v ktorom vznikli.</p>`;
    if (!r.sat) return h + '<p>Vyšla prázdna klauzula <b>F</b>, systém je <b>nesplniteľný</b>.</p>';
    return h + '<p>Prázdna klauzula F nevyšla, systém je <b>splniteľný</b>. Ohodnotenie dopočítame odzadu:</p><ol>' +
      r.back.map(({ p, v, c }) => `<li>v(${p}) = <b>${v}</b>${c ? ` (z klauzuly ${Logic.clauseStr(c)})` : ' (môže byť aj iné, zvolíme 0)'}</li>`).join('') + '</ol>';
  }

  // ---------- Karnaughova mapa pre x, y, z ----------
  // bits = hodnoty f pre 000, 001, ..., 111
  function kmap(bits) {
    const cols = ['00', '10', '11', '01'];
    return `<div class="bl-scroll"><table class="bl-km"><tr><td></td><td></td><td colspan="2" class="bar">y = 1</td><td></td></tr>` +
      `<tr><td></td><td></td><td></td><td colspan="2" class="bar">z = 1</td></tr>` +
      [0, 1].map(x => `<tr><td class="${x ? 'side' : ''}">${x ? 'x = 1' : ''}</td>` + cols.map(c => {
        const v = bits[parseInt(x + c, 2)];
        return `<td class="cell ${v === '1' ? 'one' : ''}"><small>${x}${c}</small>${v}</td>`;
      }).join('') + '</tr>').join('') + '</table></div>';
  }

  return { resRun, resTable, kmap, div, fam, set, table, row, sol, mx, hasse, graph, bounds, infoTable, pairs, compl, havel, powers, dist, lap, incidence };
})();
