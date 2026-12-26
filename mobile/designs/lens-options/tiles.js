/* The week, and the plates that the foil tiles are printed from. A plate holds masks, not colours, so one plate serves every theme:
   red is ink, green is the handwriting, blue is foil. */
{
const E = (n, d, i, best) => ({n, d, i, best});
const REST = ['Walk a little', 'Protein at every meal', 'Three slow breaths'];
const WEEK = (K.WEEK = [
  {l: 'M', n: 21, day: 'Monday 21 December', t: 'Upper body A', sub: 'Monday, 44 minutes', big: '4,160', unit: 'kg lifted', note: 'Shoulders down. Lovely.', fig: 0, done: 1, k: 1, ex: [E('Bench press', '4 sets of 8, 40 kg', 'bar'), E('Seated cable row', '4 sets of 8, 35 kg', 'cable'), E('Overhead press', '4 sets of 8, 20 kg', 'db'), E('Lat pulldown', '4 sets of 8, 35 kg', 'pull'), E('Plank', '3 times 30 seconds', 'mat')], at: [[38, 218], [226, 218], [38, 258], [226, 258], null]},
  {l: 'T', n: 22, day: 'Tuesday 22 December', t: 'Lower body A', sub: 'Tuesday, 46 minutes', big: '3,616', unit: 'kg lifted', note: 'Three seconds down. Yes.', fig: 1, done: 1, k: 2, ex: [E('Back squat', '4 sets of 8, 50 kg', 'bar'), E('Romanian deadlift', '4 sets of 8, 45 kg', 'bar'), E('Walking lunge', '3 sets of 12, 16 kg', 'step'), E('Plank', '3 times 30 seconds', 'mat')], at: [[42, 112], null, [232, 112], [36, 152]]},
  {l: 'W', n: 23, day: 'Wednesday 23 December', t: 'Rest day', sub: 'Wednesday', big: '3', unit: 'slow breaths taken', note: 'Muscle was built here.', fig: -1, done: 1, ex: REST},
  {l: 'T', n: 24, day: 'Thursday 24 December', t: 'Upper body B', sub: 'Thursday, 45 minutes', big: '4,400', unit: 'kg lifted', note: 'New best on the row. Proud.', fig: 2, done: 1, k: 3, ex: [E('Overhead press', '4 sets of 8, 22.5 kg', 'db'), E('Lat pulldown', '4 sets of 8, 37.5 kg', 'pull'), E('Bench press', '4 sets of 8, 40 kg', 'bar'), E('Seated cable row', '4 sets of 8, 37.5 kg', 'cable', 1), E('Farmer’s carry', '3 times 40 metres', 'bag')], at: [[36, 116], [234, 112], null, [236, 156], [38, 160]]},
  {l: 'F', n: 25, day: 'Friday 25 December', t: 'Rest day', sub: 'Friday', big: '3', unit: 'slow breaths taken', note: 'Sleep is training too.', fig: -1, done: 1, ex: REST},
  {l: 'S', n: 26, day: 'Saturday 26 December', t: 'Lower body B', sub: 'Today, 4 exercises', big: '45', unit: 'minutes', note: 'Slow down. Feel all of it.', fig: 3, k: 4, ex: [E('Romanian deadlift', '4 sets of 8, 45 kg', 'bar'), E('Walking lunge', '3 sets of 12, 16 kg', 'step'), E('Farmer’s carry', '3 times 40 metres', 'bag'), E('Goblet squat', '3 sets of 8, 28 kg', 'kb')], at: [[36, 112], [234, 114], [34, 154], [238, 158]],
    after: {sub: 'Today, 43 minutes', big: '2,688', unit: 'kg lifted', note: 'You kept your word.'}},
  {l: 'S', n: 27, day: 'Sunday 27 December', t: 'Rest day', sub: 'Tomorrow', big: '3', unit: 'slow breaths to take', note: 'Nothing to do. On purpose.', fig: -1, ex: REST},
]);
K.TODAY = 5;
/* small pictures of the kit, drawn with one pen */
const PIC = {
  bar: g => { g.moveTo(-14, 0); g.lineTo(14, 0); for (const x of [-9, 9]) { g.moveTo(x, -8); g.lineTo(x, 8); } for (const x of [-12.5, 12.5]) { g.moveTo(x, -5); g.lineTo(x, 5); } },
  db: g => { g.moveTo(-5, 0); g.lineTo(5, 0); for (const x of [-7, 7]) { g.moveTo(x, -7.5); g.lineTo(x, 7.5); } for (const x of [-11, 11]) { g.moveTo(x, -4.5); g.lineTo(x, 4.5); } },
  kb: g => { g.moveTo(-5, -2.5); g.lineTo(-6.8, -9.5); g.quadraticCurveTo(-7.4, -12.5, -4.4, -12.5); g.lineTo(4.4, -12.5); g.quadraticCurveTo(7.4, -12.5, 6.8, -9.5); g.lineTo(5, -2.5); g.moveTo(-5.5, 12); g.arc(0, 4.6, 9, 2.2, 0.94 + 6.2832); g.closePath(); },
  cable: g => { g.moveTo(0, -12); g.lineTo(0, -4); g.lineTo(-9, 6); g.lineTo(9, 6); g.lineTo(0, -4); g.moveTo(-12, 6); g.lineTo(12, 6); },
  pull: g => { g.moveTo(-13, -1); g.lineTo(-8, -7); g.lineTo(8, -7); g.lineTo(13, -1); g.moveTo(0, -7); g.lineTo(0, -13); g.moveTo(0, 0); g.lineTo(0, 11); g.moveTo(-4.500, 6.500); g.lineTo(0, 11); g.lineTo(4.500, 6.500); },
  step: g => { g.moveTo(-12, 10); g.lineTo(-4, 10); g.lineTo(-4, 1); g.lineTo(4, 1); g.lineTo(4, -8); g.lineTo(12, -8); },
  bag: g => { g.moveTo(-13.5, 5); g.lineTo(13.5, 5); for (const x of [-10, 10]) { g.moveTo(x, -2); g.lineTo(x, 12); } g.moveTo(-5, 5); g.lineTo(-5, -5); g.quadraticCurveTo(-5, -8, -2, -8); g.lineTo(2, -8); g.quadraticCurveTo(5, -8, 5, -5); g.lineTo(5, 5); },
  mat: g => { g.moveTo(-13, 7); g.lineTo(13, 7); g.moveTo(-10, 2); g.lineTo(8, -3); g.moveTo(13.500, -5); g.arc(11, -5, 2.500, 0, 6.3); },
};
const W = 270, H = 365, CELL = 400, S = 2.2; K.TILE = {W, H, CELL, S};
const plate = draw => { const cv = document.createElement('canvas'); cv.width = Math.round(W * S) * 4; cv.height = Math.round(CELL * S) * 2; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'lighter';
  WEEK.forEach((d, i) => { g.save(); g.translate((i % 4) * Math.round(W * S), ((i / 4) | 0) * Math.round(CELL * S)); g.scale(S, S); g.beginPath(); g.rect(0, 0, W, CELL); g.clip(); draw(g, d, i); g.restore(); }); return cv; };
const text = (g, t, x, y, s, {ff = 'Onest', w = 500, c = '#f00', al = 'left', tr = 0, it = 0} = {}) => { g.font = `${it ? 'italic ' : ''}${w} ${s}px ${ff}`; g.fillStyle = c; g.textAlign = al; try { g.letterSpacing = s * tr + 'px'; } catch {} g.fillText(t, x, y); return g.measureText(t).width; };
const pic = (g, n, x, y, k = 1, w = 2.3, c = '#00f') => { g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); PIC[n](g); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); g.restore(); };
const MUTE = '#960000';
/* the front: what you did, in one look */
K.front2d = done => plate((g, d) => { const v = done && d.after ? {...d, ...d.after} : d;
  text(g, d.t, 22, 45, 26, {ff: 'Fraunces', w: 480, tr: -0.018}); text(g, v.sub, 22, 65, 12.5, {c: MUTE});
  d.at?.forEach((p, i) => p && pic(g, d.ex[i].i, p[0], p[1]));
  const w = text(g, v.big, 20, 321, 44, {ff: 'Fraunces', w: 480, tr: -0.03}); text(g, v.unit, 20 + w + 7, 320, 13, {c: MUTE});
  d.nw = text(g, v.note, 22, 347, 17.5, {ff: 'Hand', w: 400, c: '#0f0'}) + 6; g.strokeStyle = '#0f0'; g.lineWidth = 0.45; g.strokeText(v.note, 22, 347);
  if (d.k) { g.save(); g.translate(W - 15, 312); g.rotate(-Math.PI / 2); text(g, `Week 10, session ${d.k} of 4`, 0, 0, 11.5, {c: '#b00000'}); g.restore(); }
});
/* the inside: the whole workout. You read it through the glass, or on the back of the tile */
K.inside = done => plate((g, d, i) => { const did = d.done || (done && i === K.TODAY), rest = d.fig < 0;
  text(g, rest ? 'A quiet day' : d.t, 22, 45, 26, {ff: 'Fraunces', w: 480, tr: -0.018}); text(g, rest ? 'All you need to do' : `${d.ex.length} exercises`, 22, 65, 12.5, {c: MUTE}); const st = rest ? 54 : d.ex.length > 4 ? 52 : 62;
  d.ex.forEach((e, k) => { const y = 112 + k * st; if (rest) { text(g, e, 22, y, 17, {w: 600}); return; } pic(g, e.i, 36, y - 3, 0.92); text(g, e.n, 62, y - 5, 15.5, {w: 600, tr: -0.01}); text(g, e.best && did ? 'New best, 37.5 kg' : e.d, 62, y + 13, 12.5, {c: e.best && did ? '#0f0' : MUTE}); if (did) { g.beginPath(); g.moveTo(236, y - 4); g.lineTo(240.500, y + 1); g.lineTo(249, y - 9); g.strokeStyle = '#00f'; g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; g.stroke(); } });
});
K.PIC = n => { const p = []; const g = {moveTo: (x, y) => p.push(`M${x} ${y}`), lineTo: (x, y) => p.push(`L${x} ${y}`), quadraticCurveTo: (a, b, x, y) => p.push(`Q${a} ${b} ${x} ${y}`), closePath: () => p.push('Z'), arc: (x, y, r, a, b) => { const q = t => `${(x + r * Math.cos(t)).toFixed(2)} ${(y + r * Math.sin(t)).toFixed(2)}`, m = (a + b) / 2; p.push(`${p.length && n === 'kb' ? 'L' : 'M'}${q(a)}A${r} ${r} 0 0 1 ${q(m)}A${r} ${r} 0 0 1 ${q(b - 0.01)}`); }}; PIC[n](g); return `<svg class="pic" viewBox="-16 -16 32 32" aria-hidden="true"><path d="${p.join('')}"/></svg>`; };
/* today's session, as numbers that can change */
const X = (n, i, kg, reps, sets, o) => ({n, i, kg, reps, sets, step: 2, base: 4, pl: [5, 2, 1], max: 60, ...o});
const BAR = {step: 2.5, base: 20, pl: [20, 10, 5, 2.5, 1.25], max: 200};
const TODAYS = [
  X('Romanian deadlift', 'bar', 45, 8, 4, {...BAR, alt: [X('Hip thrust', 'bar', 60, 10, 4, BAR), X('Dumbbell deadlift', 'db', 36, 10, 4), X('Back extension', 'mat', 10, 12, 4)]}),
  X('Walking lunge', 'step', 16, 12, 3, {alt: [X('Step-up', 'step', 14, 10, 3), X('Split squat', 'db', 16, 10, 3), X('Leg press', 'cable', 80, 12, 3, BAR)]}),
  X('Farmer’s carry', 'bag', 24, 40, 3, {m: 1, alt: [X('Suitcase carry', 'bag', 20, 40, 3, {m: 1}), X('Kettlebell hold', 'kb', 24, 10, 3), X('Shrug', 'db', 24, 12, 3)]}),
  X('Goblet squat', 'kb', 28, 8, 3, {alt: [X('Back squat', 'bar', 50, 8, 3, BAR), X('Leg press', 'cable', 90, 10, 3, BAR), X('Dumbbell squat', 'db', 32, 10, 3)]}),
];
const fresh = e => ({...e, log: [], cur: {kg: e.kg, reps: e.reps}});
K.session = () => ({i: 0, ex: TODAYS.map(fresh), last: null});
K.swapFor = (ses, i, k) => { const old = ses.ex[i], a = old.alt[k], {alt, log, cur, ...self} = old; ses.ex[i] = fresh({...a, alt: old.alt.map((e, j) => (j === k ? self : e))}); };
K.low = n => (/^Romanian/.test(n) ? n : n[0].toLowerCase() + n.slice(1));
K.kg = v => String(+v.toFixed(2)); K.unit = e => (e.m ? 'metres' : 'times');
/* what the session added up to goes on today's tile */
K.tally = ses => { let kg = 0, n = 0; for (const e of ses.ex) for (const l of e.log) { n++; if (!e.m) kg += l.kg * l.reps; } const d = WEEK[K.TODAY]; if (n) d.after = {...d.after, sub: `Today, ${n} set${n === 1 ? '' : 's'}`, big: kg.toLocaleString('en-GB', {maximumFractionDigits: 0})}; };
}
