// Atelier hors-ligne : opérations complexes + preuve par SAT qu'un état plat existe sans que le papier se traverse.
const E = require('../assets/www/engine.js'); const { ap, mul, inv, refl, side, area, cen, cut, poly } = E;
const { spawnSync } = require('child_process');
const eq = (a, b, e = 1e-5) => Math.hypot(a[0] - b[0], a[1] - b[1]) < e;
const same = (m, n, e = 1e-4) => m.every((v, i) => Math.abs(v - n[i]) < e);
const inP = (P, q, tol = 1e-7) => { const s = Math.sign(area(P)); for (let i = 0; i < P.length; i++) if (side([P[i], P[(i + 1) % P.length]], q) * s < -tol) return false; return true; };
function clip(P, Q) { let R = P; const s = Math.sign(area(Q)); for (let i = 0; i < Q.length && R; i++) { const [n, p] = cut(R, [Q[i], Q[(i + 1) % Q.length]]); R = s > 0 ? p : n; } return R && Math.abs(area(R)) > 1e-5 ? R : null; }
// arêtes partagées (papier)
function shared(fs) {
  const out = []; for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) {
    const A = fs[i].p, B = fs[j].p; for (let a = 0; a < A.length; a++) { const s = [A[a], A[(a + 1) % A.length]]; for (let b = 0; b < B.length; b++) { const t = [B[b], B[(b + 1) % B.length]];
      if (Math.abs(side(s, t[0])) > 1e-5 || Math.abs(side(s, t[1])) > 1e-5) continue; const o = ovl(s, t); if (o) out.push({ i, j, s: o }); } } } return out;
}
function ovl(s, t) { const d = [s[1][0] - s[0][0], s[1][1] - s[0][1]], l = Math.hypot(...d); d[0] /= l; d[1] /= l; const k = q => (q[0] - s[0][0]) * d[0] + (q[1] - s[0][1]) * d[1]; let a = k(t[0]), b = k(t[1]); if (a > b) [a, b] = [b, a]; const lo = Math.max(0, a), hi = Math.min(l, b); return hi - lo > 1e-4 ? [[s[0][0] + d[0] * lo, s[0][1] + d[1] * lo], [s[0][0] + d[0] * hi, s[0][1] + d[1] * hi]] : null; }
function check(st, name) { for (const e of shared(st.f)) for (const q of e.s) if (!eq(ap(st.f[e.i].m, q), ap(st.f[e.j].m, q), 2e-4)) throw Error(name + ': papier déchiré'); const A = st.f.reduce((s, f) => s + Math.abs(area(f.p)), 0); if (Math.abs(A - 4) > 1e-3) throw Error(name + ': aire ' + A); }
// ordre des couches. pin(i,j) → 1 (i dessus) | -1 | 0
function solve(st, pin, name, soft) {
  const F = st.f, n = F.length, P = F.map(poly), id = new Map(), ov = new Map(); let nv = 0; const cl = [], key = (i, j) => i * 1000 + j;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const c = clip(P[i], P[j]); if (c) { id.set(key(i, j), ++nv); ov.set(key(i, j), c); } }
  const v = (i, j) => i < j ? id.get(key(i, j)) : (id.has(key(j, i)) ? -id.get(key(j, i)) : undefined);
  const nb = F.map((_, i) => F.map((_, j) => j).filter(j => j !== i && v(i, j)));
  for (const [k, c] of ov) { const i = Math.floor(k / 1000), j = k % 1000; for (const h of nb[j]) if (h > j && v(i, h) && clip(c, P[h])) { const a = v(i, j), b = v(j, h), d = v(i, h); cl.push([-a, -b, d], [a, b, -d]); } }
  const eqv = (a, b) => { if (a && b) cl.push([a, -b], [-a, b]); };
  const sh = shared(F).map(e => { const s = e.s.map(q => ap(F[e.i].m, q)); const fold = !same(F[e.i].m, F[e.j].m); return { ...e, s, fold, ci: side(s, cen(P[e.i])) > 0 ? 1 : -1 }; });
  for (const e of sh) if (e.fold) for (let c = 0; c < n; c++) { if (c === e.i || c === e.j) continue; // facette traversée par un pli
    const Q = P[c]; const L = e.s; const [x, y] = cut(Q, L); if (!x || !y) continue; const pts = 9; let hit = false; for (let k = 1; k < pts; k++) { const q = [L[0][0] + (L[1][0] - L[0][0]) * k / pts, L[0][1] + (L[1][1] - L[0][1]) * k / pts]; if (inP(Q, q, -1e-5)) { hit = true; break; } } if (hit) eqv(v(c, e.i), v(c, e.j)); }
  for (let a = 0; a < sh.length; a++) for (let b = a + 1; b < sh.length; b++) { const e = sh[a], g = sh[b]; if (Math.abs(side(e.s, g.s[0])) > 1e-5 || Math.abs(side(e.s, g.s[1])) > 1e-5 || !ovl(e.s, g.s)) continue;
    const gi = side(e.s, cen(P[g.i])) > 0 ? 1 : -1, ei = side(e.s, cen(P[e.i])) > 0 ? 1 : -1;
    if (e.fold && g.fold) { if (gi !== ei) continue; const A = e.i, B = e.j, C = g.i, D = g.j; const ac = v(A, C), bc = v(B, C), ad = v(A, D), bd = v(B, D); if ([A, B].includes(C) || [A, B].includes(D) || !ac || !bc || !ad || !bd) continue;
      // C entre A,B ⇔ D entre A,B
      for (let m = 0; m < 16; m++) { const w = [m & 1, m & 2, m & 4, m & 8].map(Boolean); if ((w[0] !== w[1]) !== (w[2] !== w[3])) cl.push([ac, bc, ad, bd].map((x, i) => w[i] ? -x : x)); } }
    else if (!e.fold && !g.fold) { const [C, D] = gi === ei ? [g.i, g.j] : [g.j, g.i]; if (e.i !== C && e.j !== D) eqv(v(e.i, C), v(e.j, D)); }
    else { const [t, u] = e.fold ? [e, g] : [g, e]; const ts = side(e.s, cen(P[t.i])) > 0 ? 1 : -1, us = side(e.s, cen(P[u.i])) > 0 ? 1 : -1; const c = us === ts ? u.i : u.j; if (c !== t.i && c !== t.j) eqv(v(c, t.i), v(c, t.j)); } }
  for (const [k] of ov) { const i = Math.floor(k / 1000), j = k % 1000, r = pin(i, j); if (r) cl.push([r * v(i, j)]); }
  const run = cls => { const o = spawnSync('python3', [__dirname + '/sat.py'], { input: nv + '|' + cls.map(c => c.join(' ')).join(';') + '|\n', maxBuffer: 1e9 }).stdout.toString().trim(); return o === 'UNSAT' || !o ? null : new Set(o.split(' ').map(Number)); };
  let M = nv ? run(cl) : new Set(); if (!M) throw Error(name + ': IMPOSSIBLE à plier à plat');
  if (soft) for (const s of soft) { const c = []; for (const [k] of ov) { const i = Math.floor(k / 1000), j = k % 1000, r = s(i, j); if (r) c.push([r * v(i, j)]); } const m2 = c.length ? run(cl.concat(c)) : null; if (m2) { M = m2; cl.push(...c); } }
  const above = (i, j) => { const x = v(i, j); return x ? M.has(x) : null; };
  // tri du dessous au dessus
  const left = new Set(F.map((_, i) => i)), ord = []; while (left.size) { let ok = -1; for (const i of left) { let f = true; for (const j of nb[i]) if (left.has(j) && above(i, j)) { f = false; break; } if (f) { ok = i; break; } } if (ok < 0) throw Error(name + ': ordre cyclique'); left.delete(ok); ord.push(ok); }
  return { ...st, f: ord.map(i => F[i]) };
}
const idx = (st, q) => st.f.findIndex(f => inP(f.p, q, 1e-9));
// relation d'ordre de l'état précédent (indices = profondeur)
function parents(old, st) { return st.f.map(f => idx(old, cen(f.p))); }
function clean(st) {
  const M = clean0(st); if (M.f.length === st.f.length) return st; const n = M.f.length, g = st.f.map(f => M.f.findIndex(h => inP(h.p, cen(f.p), 1e-6))), up = M.f.map(() => new Set()), P = st.f.map(poly);
  for (let i = 0; i < g.length; i++) for (let j = 0; j < i; j++) if (g[i] !== g[j] && clip(P[i], P[j])) up[g[j]].add(g[i]); // i au-dessus de j
  const left = new Set(M.f.map((_, i) => i)), ord = []; while (left.size) { let k = -1; for (const i of left) if (![...left].some(j => j !== i && up[j].has(i))) { k = i; break; } if (k < 0) return st; left.delete(k); ord.push(k); }
  return { ...st, f: ord.map(i => M.f[i]) }; }
function clean0(st) { // fusionne les facettes coplanaires qui redeviennent convexes
  let F = st.f.map(f => ({ ...f })); let again = true; while (again) { again = false; outer: for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) if (same(F[i].m, F[j].m)) { const A = F[i].p, B = F[j].p; for (let a = 0; a < A.length; a++) for (let b = 0; b < B.length; b++) if (eq(A[a], B[(b + 1) % B.length]) && eq(A[(a + 1) % A.length], B[b])) { let P = []; for (let k = 1; k <= A.length; k++) P.push(A[(a + k) % A.length]); for (let k = 2; k < B.length; k++) P.push(B[(b + k) % B.length]);
    P = P.filter((q, k) => Math.abs(side([P[(k + P.length - 1) % P.length], P[(k + 1) % P.length]], q)) > 1e-6); const s = Math.sign(area(P)); if (P.every((q, k) => side([q, P[(k + 1) % P.length]], P[(k + 2) % P.length]) * s > -1e-6)) { F[i] = { p: P, m: F[i].m }; F.splice(j, 1); again = true; break outer; } } } } return { ...st, f: F }; }
// pli local : tips = points papier qui bougent ; place top|bottom|in|out
function fold(st, L, tips, place, name, pins) {
  const pred = typeof tips === 'function' ? tips : null; const all = tips === 'all' || typeof tips === 'number' || pred; const parts = []; let sg = all ? (tips === 'all' ? 1 : pred ? pred.sg : tips) : 0;
  if (!all) for (const t of tips) { const f = st.f[idx(st, t)]; const s = Math.sign(side(L, ap(f.m, t))); if (sg && s !== sg) throw Error(name + ': pointes de côtés opposés'); sg = s; }
  st.f.forEach((f, i) => { const T = L.map(q => ap(inv(f.m), q)); const fl = f.m[0] * f.m[3] - f.m[1] * f.m[2] < 0; let [n, p] = cut(f.p, T); if (fl) [n, p] = [p, n]; if (sg < 0) [n, p] = [p, n]; parts.push({ i, n, p }); });
  const pos = parts.filter(x => x.p); let sel;
  if (all) sel = new Set(pos.filter(x => !pred || pred(cen(x.p))).map(x => x.i)); else { const adj = shared(pos.map(x => ({ p: x.p }))).filter(e => e.s.some(q => Math.abs(side(L, ap(st.f[pos[e.i].i].m, q))) > 1e-5)); sel = new Set(); const q = tips.map(t => pos.findIndex(x => inP(x.p, t, 1e-9))); if (q.includes(-1)) throw Error(name + ': pointe hors pli'); const seen = new Set(q); while (q.length) { const c = q.pop(); sel.add(pos[c].i); for (const e of adj) { const o = e.i === c ? e.j : e.j === c ? e.i : -1; if (o >= 0 && !seen.has(o)) { seen.add(o); q.push(o); } } } }
  const R = refl(L[0], L[1]), F = [], mv = [], par = []; parts.forEach((x, i) => { const f = st.f[i]; if (!sel.has(i)) { F.push(f); mv.push(0); par.push(i); return; } if (x.n) { F.push({ p: x.n, m: f.m }); mv.push(0); par.push(i); } F.push({ p: x.p, m: mul(R, f.m) }); mv.push(1); par.push(i); });
  const ns = { ...st, f: F }; check(ns, name);
  const oldAbove = ovAbove(st);
  const pin = (i, j) => { const u = pinned(ns, pins, i, j); if (u) return u; const a = par[i], b = par[j]; if (!mv[i] && !mv[j]) return a === b ? 0 : (oldAbove(a, b) ? (a > b ? 1 : -1) : 0);
    if (mv[i] && mv[j]) return (place === 'top' || place === 'bottom') && a !== b && oldAbove(a, b) ? (a > b ? -1 : 1) : 0;
    if (place === 'top') return mv[i] ? 1 : -1; if (place === 'bottom') return mv[i] ? -1 : 1; return 0; };
  const s = solve(ns, pin, name); s.info = { L, R, sel, parts, sg, place }; return s;
}
function ovAbove(st) { const P = st.f.map(poly); return (a, b) => !!clip(P[a], P[b]); }
function pinned(ns, pins, i, j) { for (const [u, d] of pins || []) { const a = idx(ns, u), b = idx(ns, d); if (i === a && j === b) return 1; if (i === b && j === a) return -1; } return 0; }
// faces d'un dessin de plis
function faces(segs) {
  segs = segs.concat([[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]); const V = [], vi = q => { let k = V.findIndex(w => eq(w, q, 1e-5)); if (k < 0) { k = V.length; V.push(q); } return k; };
  const Ed = new Set(); for (const s of segs) { const d = [s[1][0] - s[0][0], s[1][1] - s[0][1]], ts = [0, 1]; for (const t of segs) { if (t === s) continue; for (const q of t) if (Math.abs(side(s, q)) < 1e-6) { const k = ((q[0] - s[0][0]) * d[0] + (q[1] - s[0][1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); if (k > 1e-6 && k < 1 - 1e-6) ts.push(k); } const a = side(s, t[0]), b = side(s, t[1]); if (a * b < -1e-12) { const u = a / (a - b), q = [t[0][0] + u * (t[1][0] - t[0][0]), t[0][1] + u * (t[1][1] - t[0][1])]; const k = ((q[0] - s[0][0]) * d[0] + (q[1] - s[0][1]) * d[1]) / (d[0] ** 2 + d[1] ** 2); if (k > 1e-6 && k < 1 - 1e-6) ts.push(k); } }
    ts.sort((a, b) => a - b); let pv = -1; for (const t of ts) { const k = vi([s[0][0] + d[0] * t, s[0][1] + d[1] * t]); if (pv >= 0 && pv !== k) { Ed.add(pv + ',' + k); Ed.add(k + ',' + pv); } pv = k; } }
  const nb = V.map(() => []); for (const e of Ed) { const [a, b] = e.split(',').map(Number); nb[a].push(b); } nb.forEach((l, a) => l.sort((x, y) => Math.atan2(V[x][1] - V[a][1], V[x][0] - V[a][0]) - Math.atan2(V[y][1] - V[a][1], V[y][0] - V[a][0])));
  const seen = new Set(), out = []; for (const e of Ed) { if (seen.has(e)) continue; let [a, b] = e.split(',').map(Number); const P = []; let k = a + ',' + b; while (!seen.has(k)) { seen.add(k); P.push(V[a]); const l = nb[b], c = l[(l.indexOf(a) + l.length - 1) % l.length]; a = b; b = c; k = a + ',' + b; } if (area(P) > 1e-6) out.push(P); }
  return out.map(P => P.filter((q, k) => Math.abs(side([P[(k + P.length - 1) % P.length], P[(k + 1) % P.length]], q)) > 1e-6));
}
function folded(st) { return shared(st.f).filter(e => !same(st.f[e.i].m, st.f[e.j].m)).map(e => e.s); }
function splitAt(s, nodes) { const d = [s[1][0] - s[0][0], s[1][1] - s[0][1]], l2 = d[0] ** 2 + d[1] ** 2, t = [0, 1]; for (const q of nodes) if (Math.abs(side(s, q)) < 1e-6) { const k = ((q[0] - s[0][0]) * d[0] + (q[1] - s[0][1]) * d[1]) / l2; if (k > 1e-5 && k < 1 - 1e-5) t.push(k); } t.sort((a, b) => a - b); const at = k => [s[0][0] + d[0] * k, s[0][1] + d[1] * k]; const o = []; for (let i = 0; i + 1 < t.length; i++) if (t[i + 1] - t[i] > 1e-6) o.push([at(t[i]), at(t[i + 1])]); return o; }
// remplace les plis dans une région papier (polygone) ; le reste ne bouge pas
function recrease(st, region, add, toggles, name, opt = {}) {
  const nodes = [...add, ...(toggles || [])].flat(); const keep = folded(st).flatMap(s => splitAt(s, nodes)).filter(s => { const c = [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2]; if ((toggles || []).some(t => Math.abs(side(t, s[0])) < 1e-5 && Math.abs(side(t, s[1])) < 1e-5 && ovl(t, s))) return false; return !region || !inP(region, c, 1e-6); });
  const T = toggles || []; const sols = [];
  for (let m = 0; m < 1 << T.length; m++) { const fs = faces(keep.concat(add, T.filter((_, i) => m >> i & 1))).map(p => ({ p, m: null })); const segs = keep.concat(add, T.filter((_, i) => m >> i & 1));
    const sh = shared(fs); const r = fs.findIndex(f => inP(f.p, opt.root || (() => { throw Error('root'); })(), 1e-9)); fs[r].m = st.f[idx(st, opt.root)].m; const q = [r]; while (q.length) { const c = q.pop(); for (const e of sh) { const o = e.i === c ? e.j : e.j === c ? e.i : -1; if (o < 0 || fs[o].m) continue; const mid = [(e.s[0][0] + e.s[1][0]) / 2, (e.s[0][1] + e.s[1][1]) / 2]; const isF = segs.some(s => Math.abs(side(s, mid)) < 1e-5 && ovl(s, e.s)); fs[o].m = isF ? mul(fs[c].m, refl(e.s[0], e.s[1])) : fs[c].m; q.push(o); } }
    const ns = { ...st, f: fs }; try { check(ns, name); } catch (e) { continue; } if (region && !fs.every(f => inP(region, cen(f.p), 1e-6) || same(f.m, st.f[idx(st, cen(f.p))].m))) continue; sols.push(ns); }
  if (!sols.length) throw Error(name + ': plis incohérents'); let last;
  for (const ns of sols) { const par = parents(st, ns), old = ovAbove(st), un = ns.f.map((f, i) => same(f.m, st.f[par[i]].m)); const mvTop = (i, j) => un[i] === un[j] ? 0 : un[i] ? -1 : 1;
    const pin = (i, j) => pinned(ns, opt.pins, i, j) || (un[i] && un[j] && par[i] !== par[j] && old(par[i], par[j]) ? (par[i] > par[j] ? 1 : -1) : 0);
    try { const r = solve(ns, opt.top ? (i, j) => pin(i, j) || mvTop(i, j) : pin, name, opt.soft && [opt.soft(ns)]); r.info = { recrease: true }; return r; } catch (e) { last = e; } }
  throw last;
}
module.exports = { E, fold, recrease, solve, check, clean, folded, shared, idx, inP, clip, same, faces, eq };
