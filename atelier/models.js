const L = require('./lab.js'), E = L.E, { ap, inv, refl, poly } = E, R2 = Math.SQRT2;
const mirror = p => [-p[0], p[1]];
const bis = (a, b) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [b[0] - a[0], b[1] - a[1]]; return [m, [m[0] - d[1], m[1] + d[0]]]; };
class B {
  constructor(o) { Object.assign(this, o); this.st = E.start(o.ang || 0, o.up); this.steps = []; this.t0 = this.st; }
  push(type, after, o) { const before = this.st; this.steps.push({ type, before, after, ...o }); this.st = after; return this; }
  nm() { return this.id + '#' + (this.steps.length + 1); }
  // toutes les couches, côté contenant le point table `at`
  all(line, at, place, say, o = {}) { const sg = Math.sign(E.side(line, at)); const s = L.fold(this.st, line, sg, place, this.nm(), o.pins); return this.push('fold', L.clean(s), { L: line, place, say, info: s.info, ...o }); }
  tip(line, tips, place, say, o = {}) { const s = L.fold(this.st, line, tips, place, this.nm(), o.pins); return this.push('fold', L.clean(s), { L: line, place, say, info: s.info, ...o }); }
  // plier puis déplier
  mark(line, at, say, o = {}) { const sg = Math.sign(E.side(line, at)); const s = o.tips ? L.fold(this.st, line, o.tips, 'top', this.nm()) : L.fold(this.st, line, sg, o.place || 'top', this.nm()); const segs = []; this.st.f.forEach((f, i) => { if (o.tips && !s.info.sel.has(i)) return; const c = E.chord({ f: [f] }, line); if (c && Math.hypot(c[0][0] - c[1][0], c[0][1] - c[1][1]) > 1e-3) segs.push(c.map(q => ap(inv(f.m), q))); });
    const before = this.st, after = { ...before, marks: before.marks.concat(segs) }; this.steps.push({ type: 'mark', before, after, mid: L.clean(s), L: line, say, info: s.info, ...o }); this.st = after; return this; }
  flip(say, o) { return this.push('flip', E.flip(this.st), { say, ...o }); }
  turn(deg, say, o) { return this.push('turn', E.xform(this.st, E.rot(deg * Math.PI / 180)), { deg, say, ...o }); }
  move(region, add, tog, say, o) { const s = L.recrease(this.st, region, add, tog, this.nm(), o); return this.push('morph', o.noclean ? s : L.clean(s), { say, L: o.L, ...o }); }
}
const out = [];
const model = (o, f) => { const b = new B(o); try { f(b); } catch (e) { console.log('!!', b.id, e.message); } out.push(b); };
const TL = [-.98, -.98], TR = [.98, -.98], BR = [.98, .98], BL = [-.98, .98];

model({ id: 'chien', name: 'Chien', level: 1, ang: 45, words: 'chien chiot toutou dog puppy', paper: 'kaki', face: [['eye', -.36, .42], ['eye', .36, .42]] }, m => {
  m.all([[-2, 0], [2, 0]], [0, -1], 'top', 'Rabats la pointe du haut sur celle du bas.');
  m.all([[.5, 0], [.9, .514]], [1.3, 0], 'top', 'Plie le coin droit vers le bas : une oreille.');
  m.all([[-.5, 0], [-.9, .514]], [-1.3, 0], 'top', 'Pareil à gauche : la deuxième oreille.');
  m.tip([[-1, .98], [1, .98]], [TL], 'top', 'Remonte la petite pointe du dessus : le museau.');
  m.all([[-1, 1.12], [1, 1.12]], [0, 1.4], 'bottom', 'Plie la pointe restante vers l’arrière.');
});
model({ id: 'chat', name: 'Chat', level: 1, ang: 45, words: 'chat chaton minou cat kitty', paper: 'sakura', face: [['eye', -.34, -.5], ['eye', .34, -.5], ['nose', 0, -.3]] }, m => {
  m.all([[-2, 0], [2, 0]], [0, 1], 'top', 'Remonte la pointe du bas sur celle du haut.');
  m.all([[-1, -.92], [1, -.92]], [0, -1.3], 'top', 'Rabats la pointe du haut vers le bas.');
  m.all(bis([R2, 0], [.78, -1.42]), [R2, 0], 'top', 'Relève le coin droit vers le haut : une oreille.');
  m.all(bis([-R2, 0], [-.78, -1.42]), [-R2, 0], 'top', 'Relève le coin gauche : la deuxième oreille.');
  m.flip('Retourne ta feuille : voilà le chat !');
});
model({ id: 'grenouille-simple', name: 'Grenouille', sub: 'La tête', level: 1, ang: 45, words: 'grenouille frog rainette crapaud', paper: 'matcha', face: [['eye', -.6, -.2], ['eye', .6, -.2], ['smile', 0, .34]] }, m => {
  m.all([[-2, 0], [2, 0]], [0, -1], 'top', 'Rabats la pointe du haut sur celle du bas.');
  m.all([[-1, .74], [1, .74]], [0, 1.2], 'top', 'Remonte la pointe du bas : le menton.');
  m.all(bis([R2, 0], [.62, -.62]), [R2, 0], 'top', 'Relève le coin droit : un œil.');
  m.all(bis([-R2, 0], [-.62, -.62]), [-R2, 0], 'top', 'Relève le coin gauche : l’autre œil.');
  m.all([[-1, -.4], [1, -.4]], [0, -.7], 'top', 'Rabats le bout des deux yeux.');
  m.flip('Retourne : la grenouille te regarde !');
});
model({ id: 'coeur', name: 'Cœur', level: 2, ang: 45, up: 0, words: 'coeur cœur amour love heart saint valentin', paper: 'beni' }, m => {
  m.mark([[-2, 0], [2, 0]], [0, 1], 'Plie en deux, marque bien le pli, puis déplie.');
  m.mark([[0, -2], [0, 2]], [1, 0], 'Plie en deux dans l’autre sens, puis déplie.');
  m.all(bis([0, -R2], [0, 0]), [0, -1.3], 'top', 'Descends la pointe du haut jusqu’au centre.');
  m.all(bis([0, R2], [0, -R2 / 2]), [0, 1.3], 'top', 'Monte la pointe du bas jusqu’au bord du haut.');
  m.all([[0, R2 / 4], [1, R2 / 4 - 1]], [1.2, 0], 'top', 'Relève le côté droit le long de la ligne du milieu.');
  m.all([[0, R2 / 4], [-1, R2 / 4 - 1]], [-1.2, 0], 'top', 'Relève le côté gauche, pareil.');
  m.all([[0, -.93], [.9, -.93]], [.354, -1.06], 'bottom', 'Plie les deux pointes du haut vers l’arrière.');
  m.all([[.76, -1], [.76, 0]], [.88, -.53], 'bottom', 'Arrondis le côté droit : plie la pointe vers l’arrière.');
  m.all([[-.76, -1], [-.76, 0]], [-.88, -.53], 'bottom', 'Pareil à gauche. Ton cœur est prêt !');
});
model({ id: 'avion', name: 'Avion', level: 2, ang: 0, words: 'avion plane jet fusee fusée vol', paper: 'sora', show: 5, end: 'Ouvre les deux ailes à plat et lance-le tout droit.' }, m => {
  m.mark([[0, -1], [0, 1]], [1, 0], 'Plie en deux, marque le pli, puis déplie.');
  m.all([[0, -1], [1, 0]], [1, -1], 'top', 'Plie le coin haut droit jusqu’à la ligne du milieu.');
  m.all([[0, -1], [-1, 0]], [-1, -1], 'top', 'Plie le coin haut gauche jusqu’à la ligne du milieu.');
  const t = Math.tan(Math.PI / 8);
  m.all([[0, -1], [t, 0]], [1, 0], 'top', 'Ramène encore le côté droit sur la ligne du milieu.');
  m.all([[0, -1], [-t, 0]], [-1, 0], 'top', 'Et le côté gauche, pareil.');
  m.all([[0, -1], [0, 1]], [-.4, 0], 'bottom', 'Plie tout en deux vers l’arrière.');
  m.tip([[.13, -1], [.13, 1]], Object.assign(c => c[0] > 0, { sg: -1 }), 'top', 'Rabats la première aile sur le côté.');
  m.flip('Retourne l’avion.');
  m.tip([[-.13, -1], [-.13, 1]], Object.assign(c => c[0] < 0, { sg: 1 }), 'top', 'Rabats la deuxième aile. Ouvre-les et lance !');
});
model({ id: 'baleine', name: 'Baleine', level: 2, ang: 45, words: 'baleine whale cachalot orque poisson mer', paper: 'ai', face: [['eye', .3, -.24]] }, m => {
  const t = Math.tan(Math.PI / 8), P = [-R2, 0];
  m.mark([[-2, 0], [2, 0]], [0, 1], 'Plie en deux, marque le pli, puis déplie.');
  m.all([P, [0, -R2 * t]], [0, -1.3], 'top', 'Ramène le bord du haut sur la ligne du milieu.');
  m.all([P, [0, R2 * t]], [0, 1.3], 'top', 'Ramène le bord du bas sur la ligne du milieu.');
  const x = 2 - R2; m.all([[x, -1], [x, 1]], [1.3, 0], 'top', 'Rabats la pointe de droite vers l’intérieur.');
  m.all([[-2, 0], [2, 0]], [0, .4], 'bottom', 'Plie en deux : le bas passe derrière.');
  m.all([[-.7, 0], [-.7 - 1.35, -.94]], [-1.35, -.01], 'top', 'Relève la pointe de gauche : la queue.');
});
module.exports = { out, model, B, L, E, R2, bis, TL, TR, BR, BL };
require('./hard.js');
