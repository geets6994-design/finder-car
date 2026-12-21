// Moteur de pliage : le papier est un ensemble de facettes convexes.
// facette = {p:[[x,y]..] (coord. papier, carré [-1,1]²), m:[a,b,c,d,e,f] (isométrie papier→table)}
// y vers le bas. Côté couleur visible si facette retournée selon `up`.
(function (root) {
  const EPS = 1e-7;
  const ap = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];
  const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  const inv = m => { const d = m[0] * m[3] - m[1] * m[2], a = m[3] / d, b = -m[1] / d, c = -m[2] / d, e = m[0] / d; return [a, b, c, e, -(a * m[4] + c * m[5]), -(b * m[4] + e * m[5])]; };
  const refl = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = dx * dx + dy * dy, a = (dx * dx - dy * dy) / l, b = 2 * dx * dy / l; return [a, b, b, -a, p[0] - a * p[0] - b * p[1], p[1] - b * p[0] + a * p[1]]; };
  const rot = (t, c) => { c = c || [0, 0]; const k = Math.cos(t), s = Math.sin(t); return [k, s, -s, k, c[0] - k * c[0] + s * c[1], c[1] - s * c[0] - k * c[1]]; };
  const side = (L, p) => ((L[1][0] - L[0][0]) * (p[1] - L[0][1]) - (L[1][1] - L[0][1]) * (p[0] - L[0][0])) / Math.hypot(L[1][0] - L[0][0], L[1][1] - L[0][1]);
  const area = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - a[1] * b[0]; } return s / 2; };
  const cen = P => { let x = 0, y = 0; for (const a of P) { x += a[0]; y += a[1]; } return [x / P.length, y / P.length]; };
  // coupe un polygone convexe ; renvoie [négatif, positif]
  function cut(P, L) {
    const n = [], q = []; const s = P.map(p => side(L, p));
    for (let i = 0; i < P.length; i++) {
      const j = (i + 1) % P.length, a = s[i], b = s[j];
      if (a <= EPS) n.push(P[i]); if (a >= -EPS) q.push(P[i]);
      if ((a > EPS && b < -EPS) || (a < -EPS && b > EPS)) { const t = a / (a - b), x = [P[i][0] + t * (P[j][0] - P[i][0]), P[i][1] + t * (P[j][1] - P[i][1])]; n.push(x); q.push(x); }
    }
    return [n.length > 2 && Math.abs(area(n)) > 1e-6 ? n : null, q.length > 2 && Math.abs(area(q)) > 1e-6 ? q : null];
  }
  const start = (ang, up) => ({ f: [{ p: [[-1, -1], [1, -1], [1, 1], [-1, 1]], m: rot((ang || 0) * Math.PI / 180) }], up: up ? 1 : 0, marks: [] });
  // couleur visible ? up=1 : la feuille est posée couleur dessus
  const colored = (st, f) => ((f.m[0] * f.m[3] - f.m[1] * f.m[2]) > 0) === !!st.up;
  const poly = f => f.p.map(p => ap(f.m, p));
  // pli simple de TOUTES les couches (toujours faisable) ; f trié du dessous au dessus
  function foldAll(st, L, sgn, behind) {
    const R = refl(L[0], L[1]), stay = [], mv = [];
    for (const f of st.f) {
      const T = [L[0], L[1]].map(q => ap(inv(f.m), q)); const flip = (f.m[0] * f.m[3] - f.m[1] * f.m[2]) < 0;
      let [n, p] = cut(f.p, T); if (flip) [n, p] = [p, n]; if (sgn < 0) [n, p] = [p, n];
      if (n) stay.push({ p: n, m: f.m }); if (p) mv.push({ p, m: mul(R, f.m) });
    }
    mv.reverse();
    return { f: behind ? mv.concat(stay) : stay.concat(mv), up: st.up, marks: st.marks, moved: mv.length, stay: stay.length };
  }
  function flip(st) { const M = [-1, 0, 0, 1, 0, 0]; return { f: st.f.map(f => ({ p: f.p, m: mul(M, f.m) })).reverse(), up: st.up, marks: st.marks }; }
  function xform(st, M) { return { f: st.f.map(f => ({ p: f.p, m: mul(M, f.m) })), up: st.up, marks: st.marks }; }
  function bbox(st) { let a = [9, 9, -9, -9]; for (const f of st.f) for (const q of poly(f)) { a[0] = Math.min(a[0], q[0]); a[1] = Math.min(a[1], q[1]); a[2] = Math.max(a[2], q[0]); a[3] = Math.max(a[3], q[1]); } return a; }
  // portion de la droite L couvrant réellement le papier
  function chord(st, L, only) {
    const d = [L[1][0] - L[0][0], L[1][1] - L[0][1]], l = Math.hypot(d[0], d[1]); d[0] /= l; d[1] /= l; let lo = 9, hi = -9;
    (only || st.f).forEach(f => { const P = poly(f); const s = P.map(p => side(L, p)); for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; const add = q => { const t = (q[0] - L[0][0]) * d[0] + (q[1] - L[0][1]) * d[1]; lo = Math.min(lo, t); hi = Math.max(hi, t); }; if (Math.abs(s[i]) < 1e-6) add(P[i]); else if (s[i] * s[j] < 0 && Math.abs(s[j]) > 1e-6) { const t = s[i] / (s[i] - s[j]); add([P[i][0] + t * (P[j][0] - P[i][0]), P[i][1] + t * (P[j][1] - P[i][1])]); } } });
    if (hi < lo) return null; return [[L[0][0] + d[0] * lo, L[0][1] + d[1] * lo], [L[0][0] + d[0] * hi, L[0][1] + d[1] * hi]];
  }
  const E = { EPS, ap, mul, inv, refl, rot, side, area, cen, cut, start, colored, poly, foldAll, flip, xform, bbox, chord };
  if (typeof module !== 'undefined') module.exports = E; else root.Engine = E;
})(typeof self !== 'undefined' ? self : this);
