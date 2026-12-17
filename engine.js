// Tavla kural motoru. Beyaz 24→1 yönünde oynar, evi 1–6; Siyah 1→24 yönünde, evi 19–24.
// p[i] > 0 beyaz pul sayısı, p[i] < 0 siyah pul sayısı. Beyazın barı 25, çıkışı 0; siyahın barı 0, çıkışı 25.
(function (root) {
  function start() {
    const p = Array(26).fill(0);
    p[24] = 2; p[13] = 5; p[8] = 3; p[6] = 5;
    p[1] = -2; p[12] = -5; p[17] = -3; p[19] = -5;
    return { p, bar: { w: 0, b: 0 }, off: { w: 0, b: 0 } };
  }
  function clone(s) { return { p: s.p.slice(), bar: { ...s.bar }, off: { ...s.off } }; }

  // Oynayan rengin gözünden: kendi pulları pozitif, 25→0 yönünde.
  function view(s, c) {
    const o = c === 'w' ? 'b' : 'w';
    let p;
    if (c === 'w') p = s.p.slice();
    else { p = Array(26).fill(0); for (let i = 1; i <= 24; i++) p[i] = -s.p[25 - i]; }
    return { p, bar: s.bar[c], obar: s.bar[o], off: s.off[c], ooff: s.off[o] };
  }
  function unview(v, c) {
    const o = c === 'w' ? 'b' : 'w';
    let p;
    if (c === 'w') p = v.p.slice();
    else { p = Array(26).fill(0); for (let i = 1; i <= 24; i++) p[25 - i] = -v.p[i]; }
    return { p, bar: { [c]: v.bar, [o]: v.obar }, off: { [c]: v.off, [o]: v.ooff } };
  }
  const real = (c, i) => (c === 'w' ? i : 25 - i);

  function single(v, d) {
    const r = [];
    if (v.bar > 0) { const t = 25 - d; if (v.p[t] >= -1) r.push({ from: 25, to: t }); return r; }
    let home = true; for (let i = 7; i <= 24; i++) if (v.p[i] > 0) { home = false; break; }
    let hi = 0; for (let i = 24; i >= 1; i--) if (v.p[i] > 0) { hi = i; break; }
    for (let i = 1; i <= 24; i++) {
      if (v.p[i] <= 0) continue;
      const t = i - d;
      if (t >= 1) { if (v.p[t] >= -1) r.push({ from: i, to: t }); }
      else if (home && (t === 0 || i === hi)) r.push({ from: i, to: 0 });
    }
    return r;
  }
  function applyV(v, m) {
    const n = { p: v.p.slice(), bar: v.bar, obar: v.obar, off: v.off, ooff: v.ooff };
    if (m.from === 25) n.bar--; else n.p[m.from]--;
    if (m.to === 0) n.off++;
    else { if (n.p[m.to] === -1) { n.p[m.to] = 0; n.obar++; } n.p[m.to]++; }
    return n;
  }

  // Şu an oynanabilecek hamleler (gerçek koordinatlarda), kurallara göre:
  // mümkün olan en çok zar kullanılmalı; yalnız biri kullanılabiliyorsa büyük zar.
  function legal(s, c, dice) {
    if (!dice.length) return [];
    const v0 = view(s, c);
    let best = 0; const firsts = new Map(); const seen = new Set();
    (function rec(v, ds, depth, first) {
      if (depth > best) { best = depth; firsts.clear(); }
      if (depth === best && first) firsts.set(first.from + ':' + first.to + ':' + first.die, first);
      if (!ds.length) return;
      const key = v.p.join(',') + '|' + v.bar + '|' + v.off + '|' + ds.join('') + '|' + (first ? first.from + ':' + first.to + ':' + first.die : '');
      if (seen.has(key)) return; seen.add(key);
      const tried = new Set();
      for (let k = 0; k < ds.length; k++) {
        const d = ds[k]; if (tried.has(d)) continue; tried.add(d);
        const rest = ds.slice(0, k).concat(ds.slice(k + 1));
        for (const m of single(v, d)) rec(applyV(v, m), rest, depth + 1, first || { from: m.from, to: m.to, die: d });
      }
    })(v0, dice, 0, null);
    let list = [...firsts.values()];
    if (best === 1 && dice.length === 2 && dice[0] !== dice[1]) {
      const big = Math.max(...dice);
      if (list.some(m => m.die === big)) list = list.filter(m => m.die === big);
    }
    return list.map(m => {
      const hit = m.to !== 0 && v0.p[m.to] === -1;
      return { from: real(c, m.from), to: real(c, m.to), die: m.die, hit };
    });
  }

  function apply(s, c, m) {
    const v = view(s, c);
    const pm = { from: real(c, m.from), to: real(c, m.to) }; // real() kendi tersidir
    return unview(applyV(v, pm), c);
  }

  function pips(s, c) {
    let n = 0;
    for (let i = 1; i <= 24; i++) {
      if (c === 'w' && s.p[i] > 0) n += s.p[i] * i;
      if (c === 'b' && s.p[i] < 0) n += -s.p[i] * (25 - i);
    }
    return n + s.bar[c] * 25;
  }

  // Oyun bitti mi? 1 = normal, 2 = mars (rakip hiç pul toplayamadı).
  function result(s, c) {
    if (s.off[c] < 15) return 0;
    const o = c === 'w' ? 'b' : 'w';
    return s.off[o] === 0 ? 2 : 1;
  }

  // ---- Bilgisayar rakip ----
  // Zarla oynanabilecek tüm tam hamle dizileri (kurallara uygun), bitiş durumuna göre tekilleştirilmiş.
  function sequences(s, c, dice) {
    const out = new Map(); let best = 0;
    (function rec(v, ds, moves) {
      if (moves.length > best) { best = moves.length; out.clear(); }
      if (moves.length === best) {
        const k = v.p.join(',') + '|' + v.bar + '|' + v.off + '|' + v.obar + '|' + (moves[0] ? moves[0].die : '');
        if (!out.has(k)) out.set(k, { v, moves });
      }
      if (!ds.length) return;
      const tried = new Set();
      for (let k = 0; k < ds.length; k++) {
        const d = ds[k]; if (tried.has(d)) continue; tried.add(d);
        const rest = ds.slice(0, k).concat(ds.slice(k + 1));
        for (const m of single(v, d)) rec(applyV(v, m), rest, moves.concat([{ from: m.from, to: m.to, die: d }]));
      }
    })(view(s, c), dice, []);
    let list = [...out.values()];
    if (best === 1 && dice.length === 2 && dice[0] !== dice[1]) {
      const big = Math.max(...dice);
      if (list.some(x => x.moves[0].die === big)) list = list.filter(x => x.moves[0].die === big);
    }
    return list;
  }

  // Oynayanın gözünden pozisyon puanı (büyük = iyi).
  function evaluate(v) {
    let my = v.bar * 25, op = v.obar * 25;
    for (let i = 1; i <= 24; i++) { if (v.p[i] > 0) my += v.p[i] * i; else if (v.p[i] < 0) op += -v.p[i] * (25 - i); }
    let maxMine = v.bar ? 25 : 0; for (let i = 24; i >= 1; i--) if (v.p[i] > 0) { maxMine = Math.max(maxMine, i); break; }
    let minOpp = v.obar ? 0 : 25; for (let i = 1; i <= 24; i++) if (v.p[i] < 0) { minOpp = i; break; }
    if (minOpp >= maxMine) return -my + v.off * 3; // temas yok: yarış
    let sc = (op - my) + v.off * 3 + v.obar * 8 - v.bar * 5;
    let run = 0;
    for (let i = 1; i <= 24; i++) {
      const n = v.p[i];
      if (n >= 2) {
        sc += i <= 6 ? 4 : i <= 9 ? 3 : i >= 19 ? 2.5 : 1.5;
        run++; if (run >= 3) sc += run * 1.5;
      } else run = 0;
      if (n === 1) {
        let shots = 0;
        for (let j = Math.max(0, i - 12); j < i; j++) {
          const has = j === 0 ? v.obar > 0 : v.p[j] < 0;
          if (has) shots += (i - j) <= 6 ? 2 : 1;
        }
        if (shots) sc -= (2 + Math.min(shots, 8) * 1.5) * (i <= 12 ? 1.3 : 1);
      }
    }
    return sc;
  }

  // En iyi hamle dizisi (gerçek koordinatlarda).
  function bestMoves(s, c, dice) {
    const list = sequences(s, c, dice);
    if (!list.length || !list[0].moves.length) return [];
    let top = null, topScore = -Infinity;
    for (const x of list) { const sc = evaluate(x.v) + Math.random() * 0.3; if (sc > topScore) { topScore = sc; top = x; } }
    return top.moves.map(m => ({ from: real(c, m.from), to: real(c, m.to), die: m.die }));
  }

  root.Tavla = { start, clone, legal, apply, pips, result, bestMoves };
})(typeof window !== 'undefined' ? window : globalThis);
