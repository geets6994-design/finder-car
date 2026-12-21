const { out, E, L } = require('./models.js'); const fs = require('fs'); const r = v => Math.round(v * 1e4) / 1e4;
const pk = st => st.f.map(f => [f.p.flat().map(r), f.m.map(v => Math.round(v * 1e6) / 1e6)]);
const data = out.map(m => { const states = [], id = new Map(), add = st => { if (!id.has(st.f)) { id.set(st.f, states.length); states.push(pk(st)); } return id.get(st.f); };
  if (!m.steps.length) throw Error(m.id); const steps = m.steps.map(s => { const o = { t: s.type, a: add(s.before), b: add(s.after), say: s.say }; if (s.mid) o.mid = add(s.mid); if (s.type === 'mark') o.b = o.a;
    let l = s.L; if (l && s.info && s.info.sel) l = E.chord(s.before, l, s.before.f.filter((_, i) => s.info.sel.has(i))); else if (l) l = E.chord(s.before, l); if (l) o.l = l.flat().map(r); if (s.place) o.pl = s.place; if (s.deg) o.deg = s.deg;
    if (s.after.marks.length) o.mk = s.after.marks.map(q => q.flat().map(r)); return o; });
  return { id: m.id, name: m.name, sub: m.sub, level: m.level, up: m.up ? 1 : 0, ang: m.ang || 0, words: m.words, paper: m.paper, face: m.face, end: m.end, show: m.show, states, steps }; });
fs.writeFileSync(__dirname + '/../assets/www/models.js', 'window.MODELS=' + JSON.stringify(data) + ';');
for (const m of data) console.log(m.id, m.level, m.steps.length + ' étapes', m.states.length, Math.max(...m.states.map(s => s.length)) + ' facettes max');
