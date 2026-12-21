// Suit la progression d'un modèle à partir de ce que voit la caméra.
(function (root) {
  const node = typeof module !== 'undefined'; const E = node ? require('./engine.js') : root.Engine, V = node ? require('./vision.js') : root.Vision;
  function inflate(m) { if (m.ready) return m; m.states = m.states.map(s => s.map(([p, t]) => { const q = []; for (let i = 0; i < p.length; i += 2) q.push([p[i], p[i + 1]]); return { p: q, m: t }; })); m.ready = true; return m; }
  class Guide {
    constructor(model) { this.m = inflate(model); this.sil = this.m.states.map(s => V.raster(s.map(E.poly))); this.sim = this.m.steps.map(s => V.similar(this.sil[s.a], this.sil[s.t === 'mark' ? s.mid : s.b])); this.auto = this.m.steps.map((s, i) => s.t !== 'turn' && s.t !== 'flip' && this.sim[i] < .945); this.go(0); }
    go(i) { this.i = i; this.phase = 0; this.hit = 0; this.back = 0; }
    get step() { return this.m.steps[this.i]; }
    tick(tr, o) { // tr : Tracker, o : observation
      const s = this.step; if (!s) return {}; if (o.none || o.hands) { this.hit = 0; return { hands: o.hands, lost: o.lost }; } if (o.still < 2) { this.hit = 0; return {}; }
      const from = this.phase ? s.mid : s.a, to = s.t === 'mark' ? (this.phase ? s.a : s.mid) : s.b; const A = tr.fit(this.sil[from], o, false);
      if (!this.auto[this.i]) { if (A.s > .86) tr.pose = A.p; return { a: A.s, lost: o.lost }; }
      const B = tr.fit(this.sil[to], o, true); if (node && process.env.DBG) console.log(this.m.id, this.i + 1, 'ph', this.phase, 'A', A.s.toFixed(3), 'B', B.s.toFixed(3), 'sim', this.sim[this.i].toFixed(3), 'aire', (o.pts.length / 2 * (2 * 1.75 / 80) ** 2).toFixed(2), this.sil[from].area.toFixed(2), this.sil[to].area.toFixed(2), 'still', o.still); if (B.s > .79 && B.s - A.s > Math.max(.022, 0.35 * (1 - this.sim[this.i]))) { if (++this.hit >= 3) { tr.pose = B.p; this.hit = 0; tr.learn(); if (s.t === 'mark' && !this.phase) { this.phase = 1; return { event: 'mid' }; } return { event: 'next' }; } } else { this.hit = 0; if (A.s > .84) tr.pose = A.p; }
      return { a: A.s, b: B.s, lost: o.lost }; }
    settle(tr, o) { // après un appui sur le bouton
      const s = this.step; if (!s || !tr.locked || !o || o.none || o.hands) return; const A = tr.fit(this.sil[s.a], o, true); if (A.s > .86) { tr.pose = A.p; tr.learn(); } }
  }
  const X = { Guide, inflate, dbg: null }; if (node) module.exports = X; else Object.assign(root, X);
})(typeof self !== 'undefined' ? self : this);
