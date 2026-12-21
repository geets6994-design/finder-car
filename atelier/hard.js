const { model, E, L, R2, bis } = require('./models.js'); const chain = (...c) => c.slice(1).map((q, i) => [c[i], q]); const t8 = Math.tan(Math.PI / 8);
const nrm = v => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l]; };
const bendL = (p, u, d) => { u = nrm(u); d = nrm(d); const v = nrm([u[0] + d[0], u[1] + d[1]]); return [[p[0] - v[0], p[1] - v[1]], [p[0] + v[0], p[1] + v[1]]]; };
model({ id: 'grenouille-sauteuse', name: 'Grenouille sauteuse', level: 3, ang: 0, up: 1, words: 'grenouille frog rainette crapaud sauteuse', paper: 'matcha', face: [['eye', -.1, -.05, .032], ['eye', .1, -.05, .032]], end: 'Appuie sur l’arrière de son dos et relâche : elle saute !' }, m => {
  m.all([[0, -1], [0, 1]], [1, 0], 'bottom', 'Plie en deux dans la longueur, vers l’arrière.', { shift: 1 });
  m.st = E.xform(m.st, [1, 0, 0, 1, .5, .2]); m.steps[0].after = m.st;
  // haut : carré table [-.5,.5]x[-.8,.2]
  m.mark([[-.5, .2], [.5, -.8]], [-.4, -.7], 'Plie le coin du haut en diagonale, puis déplie.');
  m.mark([[.5, .2], [-.5, -.8]], [.4, -.7], 'Fais l’autre diagonale, puis déplie.');
  m.mark([[-.5, -.3], [.5, -.3]], [0, -.7], 'Plie vers l’arrière au croisement, puis déplie.', { place: 'bottom' });
  const s = m.st, col = []; // plis papier (deux couches : x et -x)
  for (const k of [1, -1]) { const C = [-.5 * k, -.5]; col.push([C, [-1 * k, -1]], [C, [0, -1]], [C, [-1 * k, 0]], [C, [0, 0]], [C, [-1 * k, -.5]], [C, [0, -.5]]); }
  m.move([[-1, -1], [1, -1], [1, 0], [-1, 0]], col.concat([[[0, -1], [0, 1]]]), [], 'Pousse les deux côtés vers l’intérieur et aplatis : un triangle.', { root: [-.5, .5], top: true, pins: [...chain([.5, -.9], [-.5, -.9], [-.9, -.7], [.9, -.7], [.9, -.3], [-.9, -.3], [-.5, .5]), ...chain([-.5, -.9], [-.1, -.7], [.1, -.7], [.1, -.3], [-.1, -.3])] });
  m.L = null;
  m.tip([[0, .2], [Math.cos(.5), .2 - Math.sin(.5)]], [[-.02, -.98]], 'top', 'Relève la pointe droite du triangle : une patte.');
  m.tip([[0, .2], [-Math.cos(.5), .2 - Math.sin(.5)]], [[-.98, -.98], [.98, -.98]], 'top', 'Relève la pointe gauche : l’autre patte.');
  m.tip([[.25, -1], [.25, 2]], [[-.02, .98], [.02, .98]], 'in', 'Ramène le bord droit au milieu.');
  m.tip([[-.25, -1], [-.25, 2]], [[-.98, .98], [.98, .98]], 'in', 'Ramène le bord gauche au milieu.');
  m.all([[-1, .68], [1, .68]], [0, 1], 'top', 'Remonte le bas jusqu’au triangle.');
  m.all([[-1, .44], [1, .44]], [0, .6], 'bottom', 'Replie cette moitié vers l’arrière : le ressort.', { late: 1 });
  m.flip('Retourne et appuie sur son dos : elle saute !'); m.steps.pop(); m.st = m.steps[m.steps.length - 1].after;
});
const k = 2 - R2, A = [1, 1], Bb = [1, -1], C = [-1, -1], D = [-1, 1], O = [0, 0], K1 = [0, k], K2 = [k, 0], K3 = [-k, 0], K4 = [0, -k];
const base = m => {
  m.mark([[-2, 0], [2, 0]], [0, 1], 'Plie en deux, pointe sur pointe, puis déplie.');
  m.mark([[0, -2], [0, 2]], [1, 0], 'Plie en deux dans l’autre sens, puis déplie.');
  m.mark([[-1, -1], [1, 1]], [1, -1], 'Plie en rectangle vers l’arrière, puis déplie.', { place: 'bottom' });
  m.mark([[1, -1], [-1, 1]], [1, 1], 'Fais l’autre rectangle vers l’arrière, puis déplie.', { place: 'bottom' });
  m.move(null, [[[0, -1], [0, 1]], [[-1, 0], [1, 0]], [[-1, 1], [1, -1]]], [], 'Rassemble les quatre pointes en bas et aplatis en losange.', { root: [.6, .5], pins: [...chain([.6, .5], [.67, -.33], [.33, -.67], [-.5, -.51]), ...chain([.6, .5], [-.33, .67], [-.67, .33], [-.5, -.51])] });
};
model({ id: 'cygne', name: 'Cygne', level: 3, ang: 45, up: 0, words: 'cygne swan canard oie oiseau duck', paper: 'fuji', end: 'Ouvre un peu le bas pour qu’il tienne debout.' }, m => {
  const P = [-R2, 0], Q = [R2, 0], T = [-.995, .995], a = Math.tan(Math.PI / 16);
  m.mark([[-2, 0], [2, 0]], [0, 1], 'Plie en deux, marque le pli, puis déplie.');
  m.all([P, [0, -R2 * t8]], [0, -1.3], 'top', 'Ramène le bord du haut sur la ligne du milieu.');
  m.all([P, [0, R2 * t8]], [0, 1.3], 'top', 'Ramène le bord du bas sur la ligne du milieu.');
  m.flip('Retourne ta feuille.');
  m.all([Q, [0, -R2 * a]], [-.55, -.8], 'top', 'Ramène encore le bord du haut au milieu.');
  m.all([Q, [0, R2 * a]], [-.55, .8], 'top', 'Et le bord du bas, pareil.');
  m.all([[-2, 0], [2, 0]], [-.5, .2], 'bottom', 'Plie en deux : le bas passe derrière.');
  m.tip(bendL([.12, -.06], [1, 0], [.12, -1]), [T], 'in', 'Relève la pointe entre les deux couches : le cou.');
  m.tip(bendL([.235, -.98], [.12, -1], [1, .3]), [T], 'in', 'Plie le bout du cou vers l’avant : la tête.');
});
model({ id: 'grue', name: 'Grue', level: 4, ang: 45, up: 1, words: 'grue oiseau crane bird cigogne cocotte', paper: 'yamabuki', end: 'Écarte doucement les deux ailes : elle s’envole.' }, m => {
  base(m);
  const q = R2 / 2, bot = [0, R2];
  const kl = s => [bot, [s * t8 * 1.0, R2 - 1]];
  const petal = (cor, a, b, say) => m.move(null, [[cor, a], [cor, b], [a, b], [D, cor[0] > 0 ? K1 : K3], [Bb, cor[0] > 0 ? K2 : K4]], cor[0] > 0 ? [[[0, k], [0, 1]], [[k, 0], [1, 0]]] : [[[-k, 0], [-1, 0]], [[0, -k], [0, -1]]], say, { root: cor[0] > 0 ? [-.3, -.35] : [.3, .35], top: true, L: [[-.414, R2 - 1], [.414, R2 - 1]] });
  m.mark(kl(1), [.7, .7], 'Plie le bord droit du dessus vers le milieu, puis déplie.', { tips: [[.9, .1]] });
  m.mark(kl(-1), [-.7, .7], 'Fais pareil à gauche, puis déplie.', { tips: [[.1, .9]] });
  petal(A, K1, K2, 'Soulève la pointe du dessus vers le haut et aplatis les côtés.');
  m.flip('Retourne ta feuille.');
  m.mark(kl(1), [.7, .7], 'Plie le bord droit du dessus vers le milieu, puis déplie.', { tips: [[-.9, -.1]] });
  m.mark(kl(-1), [-.7, .7], 'Fais pareil à gauche, puis déplie.', { tips: [[-.1, -.9]] });
  petal(C, K3, K4, 'Soulève la pointe du dessus vers le haut et aplatis les côtés.');
  const n = Math.tan(Math.PI / 16), nl = s => [bot, [s * n, R2 - 1]];
  const e = .03;
  m.tip(nl(1), [[-k - e, e]], 'top', 'Ramène le bord droit au milieu : la patte s’affine.');
  m.tip(nl(-1), [[e, -k - e]], 'top', 'Ramène le bord gauche au milieu.');
  m.flip('Retourne ta feuille.');
  m.tip(nl(1), [[k + e, -e]], 'top', 'Ramène le bord droit au milieu.');
  m.tip(nl(-1), [[-e, k + e]], 'top', 'Ramène le bord gauche au milieu.');
  m.tip([[0, .44], [.55, .63]], [[.98, -.98]], 'in', 'Glisse la patte droite entre les couches, pointe vers le haut : la queue.');
  m.tip([[0, .44], [-.55, .63]], [[-.98, .98]], 'in', 'Pareil à gauche : le cou.');
  m.tip([[-.62, -.05], [-.42, -.36]], [[-.98, .98]], 'in', 'Plie le bout du cou vers l’intérieur : la tête.');
});
const RT = n => q => { for (let i = 0; i < n; i++) q = [-q[1], q[0]]; return q; };
const frogBase = m => {
  base(m);
  const P = [Math.SQRT1_2, 1 - Math.SQRT1_2], P_ = [P[0], -P[1]], N = [1, t8], N_ = [1, -t8], M = [1, 0];
  const reg = n => [O, Bb, A].map(RT(n)), S = (n, l) => l.map(s => s.map(RT(n)));
  const other = n => RT(n)([-.4, .03]);
  const squash = (n, say) => m.move(reg(n), S(n, [[O, N], [O, N_]]), S(n, [[O, A], [O, Bb]]), say || 'Redresse le volet de droite, ouvre-le et aplatis-le en cerf-volant.', { root: other(n), top: true, noclean: false });
  const petal = n => m.move(reg(n), S(n, [[O, P], [O, P_], [P, P_], [P, A], [P_, Bb], [P, M], [P_, M], [O, A], [O, Bb]]), [], 'Tire le bord du dessus vers le haut et aplatis : un pétale.', { root: other(n), top: true });
  const page = (q, dir) => m.tip([[0, -3], [0, 3]], [q], 'top', dir > 0 ? 'Tourne une page de gauche à droite.' : 'Tourne une page de droite à gauche.');
  squash(0); m.flip('Retourne ta feuille.'); squash(2);
  // après squash(n) sur la face avant : tourner la moitié gauche du cerf-volant pour voir le volet suivant
  const pg = (n, s) => RT(n)([.8, .1 * s]);
  page(pg(2, 1), 1); squash(3, 'Redresse le volet de gauche, ouvre-le et aplatis-le.');
  m.flip('Retourne ta feuille.'); page(pg(0, 1), 1); squash(1, 'Redresse le volet de gauche, ouvre-le et aplatis-le.');
  petal(1); m.flip('Retourne ta feuille.'); petal(3);
  // amener les deux autres cerfs-volants devant
  const left = () => { for (let i = m.st.f.length - 1; i >= 0; i--) { const f = m.st.f[i], c = E.cen(E.poly(f)); if (c[0] < -.02) return E.cen(f.p); } };
  const next = () => { // point papier de la moitié gauche du dessus
    for (let i = m.st.f.length - 1; i >= 0; i--) { const f = m.st.f[i]; for (const q of f.p.map(p => { const c = E.cen(f.p); return [p[0] * .7 + c[0] * .3, p[1] * .7 + c[1] * .3]; })) if (E.ap(f.m, q)[0] < -.05) return q; } };
  const turn = () => page(next(), 1);
  turn(); turn(); petal(0); m.flip('Retourne ta feuille.'); turn(); turn(); petal(2);
  turn(); m.flip('Retourne ta feuille.'); turn();
  const bot = [0, R2], w = Math.tan(Math.PI / 16), h = Math.SQRT1_2;
  const topAt = q => { for (let i = m.st.f.length - 1; i >= 0; i--) { const f = m.st.f[i]; if (L.inP(E.poly(f), q, -1e-4)) return E.ap(E.inv(f.m), q); } };
  const narrow = (r, l) => { m.tip([bot, [w * h, h]], [topAt([.27, .7])], 'top', r || 'Plie le bord droit du dessus jusqu’au milieu.'); m.tip([bot, [-w * h, h]], [topAt([-.27, .7])], 'top', l || 'Plie le bord gauche jusqu’au milieu.'); };
  narrow(); m.flip('Retourne ta feuille.'); narrow();
  turn(); turn(); m.flip('Retourne ta feuille.'); turn(); turn(); narrow(); m.flip('Retourne ta feuille.'); narrow();
  return { turn, topAt };
};
model({ id: 'grenouille-hardcore', name: 'Grenouille traditionnelle', level: 5, ang: 45, up: 1, words: 'grenouille frog rainette crapaud traditionnelle', paper: 'matcha', end: 'Souffle par le petit trou du bas : son ventre se gonfle.' }, m => {
  const { turn } = frogBase(m);
  turn(); m.flip('Retourne ta feuille.'); turn();
  const bend = (tip, p, u, d, say) => m.tip(bendL(p, u, d), [tip], 'in', say);
  const corners = [A, Bb, C, D].map(c => c.map(v => v * .995));
  const depth = c => m.st.f.findIndex(f => L.inP(f.p, c));
  const pos = corners.map(c => { const f = m.st.f[depth(c)], q = E.cen(E.poly(f)); return { c, z: depth(c), x: q[0] }; }).sort((a, b) => b.z - a.z);
  const [fr, br] = pos.filter(p => p.x > 0), [fl, bl] = pos.filter(p => p.x < 0);
  const legs = [[fr, 1, .74, [.8, -.75], .3, [1, .35], 'avant droite'], [fl, -1, .74, [.8, -.75], .3, [1, .35], 'avant gauche'], [br, 1, .92, [1, -.12], .26, [.3, 1], 'arrière droite'], [bl, -1, .92, [1, -.12], .26, [.3, 1], 'arrière gauche']];
  for (const [l, s, y, d, k, e, nm] of legs) bend(l.c, [0, y], [0, 1], [d[0] * s, d[1]], 'Glisse la patte ' + nm + ' vers l’extérieur, pli inversé.');
  for (const [l, s, y, d, k, e, nm] of legs) { const u = nrm([d[0] * s, d[1]]); bend(l.c, [u[0] * k, y + u[1] * k], u, [e[0] * s, e[1]], 'Plie la patte ' + nm + ' pour faire le genou.'); }
});

