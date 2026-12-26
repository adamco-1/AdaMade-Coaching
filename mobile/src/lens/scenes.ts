import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {LightId} from '../theme';
import {front, inside} from './plates';
import {Stage, T, clamp, mix, ss, stage} from './stage';
import type {RestGeo, WeeksGeo} from './types';
import {DayTile, Geo, TILE, speak} from './week';

/* The five places where the app uses the lens: the week, the rest clock, the finish, the weeks of the program, and your strength. */
type Opt = {calm: boolean; light: LightId; lost: () => void};
const PI = Math.PI, arrows: Record<string, [number, number]> = {ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1]};

/* ---------- ways to put a tile away. f: how far the day is from the middle, away: 0 in the middle, 1 at the side, flex: how much the sheet bows because it moves ---------- */
type Put = {x: number; y: number; s: number; ry: number; rz: number; fold: number; soft: number; axis?: number};
type Way = (f: number, af: number, away: number, flex: number, g: Geo) => Put;
const put = (g: Geo, f: number, away: number, end: number, small: number) => ({x: g.w / 2 + f * g.gap - Math.sign(f) * away * (g.gap - end), y: g.cy + away * 6 * g.k, s: g.k * (1 - small * away)});
export const WAYS: (Way | null)[] = [null,
  /* lantern: it wraps round itself, turns a little as it goes, and glows when it is closed */
  (f, af, away, flex, g) => ({...put(g, f, away, g.w / 2 - 12, 0.26), ry: -Math.sign(f) * away * 0.45, rz: Math.sign(f) * away * 0.05, fold: 3.02 * ss(0, 0.96, af) + Math.max(0, flex), soft: 0, axis: Math.sign(f) * 0.42 * Math.sin(PI * clamp(af))}),
  /* scroll: the lower corner nearest the middle lifts, and the sheet rolls up behind it */
  (f, af, away, flex, g) => { const S = Math.sign(f) || 1, b = 0.62 * (1 - ss(0.1, 0.95, af)), top = 135 * Math.cos(b) + 182 * Math.sin(b); return {...put(g, f, away, g.w / 2 - 34 - 58 * g.k * 0.8, 0.2), ry: -f * 0.16, rz: S * away * 0.05, fold: af < 0.002 ? 999 : mix(top - 14, -58, ss(0, 1, af ** 0.85)), soft: mix(34, 19, away), axis: Math.atan2(Math.sin(b), -S * Math.cos(b))}; },
  /* silk: waves run through it, it gathers and hangs at the side */
  (f, af, away, flex, g) => ({...put(g, f, away, g.gap - 34 * g.k, 0.23), ry: -f * 0.22, rz: Math.sign(f) * away * 0.075, fold: 1.25 * ss(0, 0.9, af) + Math.abs(flex) * 0.7, soft: f * 4.4}),
  /* ribbon: the foot turns first and the top follows, until it hangs with a twist */
  (f, af, away, flex, g) => ({...put(g, f, away, g.w / 2 - 22, 0.2), ry: 0, rz: Math.sign(f) * away * 0.05, fold: 1.2 * ss(0, 0.75, af) + Math.abs(flex) * 0.5, soft: 0.85 * ss(0.15, 1, af)}),
];

/* ---------- the week: one foil tile for each day, and the days below it. They move as one. Tap a tile to look inside ---------- */
export function week(root: HTMLElement, g: Geo, o: Opt & {day: number; onDay: (i: number) => void; way?: number}) {
  const {w, k, cy, Y, R0, step, gap} = g, H = Math.round(g.end + 170), A = stage(root, w, H, {...o, fadeB: 120}); if (!A) return null;
  const X = (i: number) => w * 0.5 + (i - 3) * step, TH = TILE.H * k, TW = TILE.W * k, L = A.S.ball; let D: DayTile[] = [], today = 0, wide: number[] = [], at = -1, mode = '', s0 = 0, hush = true, hov = false; const wr = Array(7).fill(0); let bend = 0; const going: Record<number, boolean> = {}, inn = {v: A.calm ? 1 : 0};
  A.figures(); L.jelly = true; A.S.way = o.way || 0; const n = A.lean(() => pose()), q = n.q, s = A.spring(o.day, () => pose()), fl = A.spring(0, () => pose(), {k: 90, d: 15});
  const pose = () => { if (!D.length) return; const v = s.x, m = Math.round(v); A.S.tiles = [m - 1, m + 1, m].map(i => { if (i < 0 || i > 6) return null; const f = i - v, af = Math.abs(f), me = i === m, near = 1 - ss(0, 0.62, af), away = ss(0, 1, af);
      const Z = WAYS[A.S.way]?.(f, af, away, bend * near, g), base = {i, tx: q.tx * near - f, ty: q.ty * near, a: (1 - ss(1.15, 1.7, af)) * inn.v, blur: 0, lit: D[i].lit, write: wr[i], fig: D[i].fig, wide: wide[i] || 200, rx: -q.ty * 0.27 * near}; if (Z) return {...base, ...Z, y: Z.y + (1 - inn.v) * 26, s: Z.s * (1 + 0.045 * q.lift * near), ry: Z.ry + q.tx * 0.31 * near + (me ? fl.x * PI : 0)};
      /* the tile that you leave curls first, then folds down its middle and stays small at the side. The next one unfolds the same way */
      return {i, x: w / 2 + f * gap - Math.sign(f) * away * 25 * k, y: cy + (1 - inn.v) * 26 + away * 6 * k, s: k * (1 - 0.23 * away) * (1 + 0.045 * q.lift * near), ry: q.tx * 0.31 * near + (me ? fl.x * PI : 0) - f * 0.3, rx: -q.ty * 0.27 * near, rz: Math.sign(f) * away * 0.035, fold: 1.04 * ss(0, 0.88, af) + bend * near, soft: mix(TILE.W / 2, 13, ss(0.05, 0.62, af)), tx: q.tx * near - f, ty: q.ty * near, a: (1 - ss(1.15, 1.7, af)) * inn.v, blur: 0.22 * ss(0.4, 1, af), lit: D[i].lit, write: wr[i], fig: D[i].fig, wide: wide[i] || 200}; });
    Object.assign(L, {on: true, x: X(v), y: Y, r: R0, mag: 0.94, glow: 0.25}); A.S.lamp = [mix(X(v), w / 2, 0.35), mix(Y, cy, 0.42), 0.8]; };
  /* paper is never quite stiff: the tile bows while it moves and springs flat when it stops */
  let px = o.day, bv = 0; if (!A.calm) A.tick(dt => { const t = Math.min(0.42, Math.abs(s.x - px) / dt * 0.1), was = bend; px = s.x; for (let i = 0, h = dt / 4; i < 4; i++) { bv += (-190 * (bend - t) - 10 * bv) * h; bend += bv * h; } if (!t && Math.abs(bend) < 0.002 && Math.abs(bv) < 0.02) bend = bv = 0; if (bend !== was) pose(); });
  const write = (i: number) => { if (going[i] || wr[i] >= 1) return; going[i] = true; A.run(1250, u => { wr[i] = u; pose(); }, undefined, u => u); };
  const say = document.createElement('p'); say.className = 'lens-say'; say.setAttribute('aria-live', 'polite'); root.append(say);
  const turn = A.pad('button', (w - TW) / 2, cy - TH / 2, TW, TH, 'Look inside the tile', 52), days = A.pad('div', 8, Y - 54, w - 16, Math.min(R0 + 62, 96), 'Day'); days.setAttribute('aria-valuemin', '1'); days.setAttribute('aria-valuemax', '7');
  const set = (i: number) => { if (i === at) return; if (!hush) { hx.tick(); play('tick', {rate: 0.95 + i * 0.05, vol: 0.7}); } at = i; days.setAttribute('aria-valuenow', String(i + 1)); days.setAttribute('aria-valuetext', speak(D[i])); if (!hush) o.onDay(i); };
  const settle = (i: number) => { set(i); A.after(A.calm ? 0 : 260, () => { if (at === i) { write(i); say.textContent = speak(D[i]); } }); }, jump = (i: number, v?: number) => { if (fl.t) fl.to(0); s.to(i, v); settle(i); };
  const flip = () => { fl.to(fl.t ? 0 : 1); play('whoosh', {vol: 0.35}); hx.tap(); say.textContent = fl.t ? `${D[at].t}. ${D[at].items.map(e => `${e.n}, ${e.d}`).join('. ')}` : speak(D[at]); turn.setAttribute('aria-label', fl.t ? 'Turn the tile back' : 'Look inside the tile'); };
  A.on(days, 'keydown', (e: KeyboardEvent) => { const d = arrows[e.key]; if (d) { e.preventDefault(); jump(clamp(at + (d[0] || -d[1]), 0, 6)); } }); A.on(turn, 'click', (e: MouseEvent) => { if (e.detail === 0) flip(); });
  const lean = (x: number, y: number, z: number, l: number) => n.to(-((x - w / 2) / (TW / 2)) * z, -((y - cy) / (TH / 2)) * z, l), throwTo = (v: number, f: number) => clamp(Math.round(v + f), 0, 6);
  A.drag(days, {start: x => { mode = 'strip'; s0 = s.x; L.press = true; if (fl.t) fl.to(0); if (Math.abs(x - X(s.x)) > R0 + 4) { const i = clamp(Math.round((x - X(0)) / step), 0, 6); jump(i); s0 = i; } }, move: dx => { if (Math.abs(dx) < 3 && mode === 'strip') return; mode = 'slide'; s.set(clamp(s0 + dx / step, -0.25, 6.25)); set(throwTo(s.x, 0)); }, end: (dx, dy, vx, vy, far) => { L.press = false; const i = mode === 'strip' ? s.t : throwTo(s.x, (vx / step) * 0.1); mode = ''; s.to(i, far < 7 ? undefined : vx / step); settle(i); }});
  A.drag(turn, {start: (x, y) => { mode = 'tile'; s0 = s.x; lean(x, y, 0.7, -0.5); },
    move: (dx, dy, x, y) => { if (mode === 'tile' && Math.hypot(dx, dy) > 8) { if (Math.abs(dx) >= Math.abs(dy)) { mode = 'swipe'; s0 = s.x + dx / gap; if (fl.t) fl.to(0); } else mode = 'tilt'; } if (mode === 'tilt') lean(x, y, 0.95, 1); if (mode === 'swipe') { s.set(clamp(s0 - dx / gap, -0.3, 6.3)); n.to(clamp(-dx / 160, -0.8, 0.8), 0, 0); set(throwTo(s.x, 0)); } },
    end: (dx, dy, vx, vy, far) => { const m = mode; mode = ''; n.rest(); if (m === 'swipe') { const f = clamp(-vx / gap, -9, 9), rem = s.x - Math.round(s.x), i = throwTo(s.x, clamp(f * 0.16, -0.62, 0.62) + (Math.abs(f) < 0.6 ? Math.sign(rem) * (dx * rem < 0 ? 0.2 : 0) : 0)); s.to(i, f); n.kick(clamp(vx / 260, -5, 5)); settle(i); } if (m === 'tile' && far < 8) flip(); }});
  /* with a mouse, the tile leans towards the pointer */
  A.on(root, 'pointermove', (e: PointerEvent) => { if (e.pointerType !== 'mouse' || mode || e.buttons) return; const [x, y] = A.at(e); if (Math.abs(x - w / 2) < TW / 2 && Math.abs(y - cy) < TH / 2) { hov = true; lean(x, y, 0.7, 0.3); } else if (hov) { hov = false; n.rest(); } });
  let first = true;
  return {end: () => { say.remove(); A.end(); }, jump, way: (n: number) => { A.S.way = n; pose(); },
    data(d: DayTile[], t: number) { D = d; today = t; const f = front(D); wide = f.wide; A.R.tex(2, f.cv, true); A.R.tex(3, inside(D), true);
      A.paint((a, b) => D.forEach((e, i) => { a.small(e.l, X(i), Y - 41); a.type(e.n, X(i), Y + 8, 25, {c: i === today ? T.ink : T.faint, ff: 'FrauncesNum'}); b.type(e.n, X(i), Y + 11, 34, {c: T.acc, it: true}); if (e.dot) for (const [p, r, c] of [[a, 2.4, T.acc], [b, 2.8, T.hand]] as [typeof a, number, string][]) { p.g.fillStyle = c; p.g.beginPath(); p.g.arc(X(i), Y + 21, r, 0, 7); p.g.fill(); } }));
      if (first) { first = false; set(Math.round(s.x)); settle(at); hush = false; pose(); if (!A.calm) { n.from(-0.9, 0.5); n.rest(); A.run(620, u => { inn.v = u; pose(); }); } } else pose(); }};
}

/* ---------- rest: a glass of light that empties, and breathes four in and six out. Pull the light up or down, like a measuring jug ---------- */
const CAP = 200, MOST = 180, LEAST = 5;
export function rest(root: HTMLElement, g: RestGeo, o: Opt & {clock: () => number; breath: () => number; hold: () => void; set: (s: number) => void; fmt: (s: number) => string}) {
  const {w, h, cy, RR} = g, A = stage(root, w, h, o); if (!A) return null; const L = A.S.ball; let lev = 1.06, last = '', held = false, mine = 0, l0 = 0, was = 0, t0 = 0;
  A.paint(() => {}); const add = (tag: string, cls: string, css: string, t = '') => { const e = document.createElement(tag); e.setAttribute('aria-hidden', 'true'); e.className = cls; e.style.cssText = css; e.textContent = t; root.append(e); return e; }, mk = (c: string) => add('div', 'lens-time', `top:${cy}px;font-size:${Math.round(RR * 0.56)}px;color:${c}`), HH = Math.round(RR * 0.56) / 2;
  const marks = [60, 120, 180].map(v => add('i', 'lens-mark', `top:${(cy + mix(1.12, -1.12, v / CAP) * RR).toFixed(1)}px`, o.fmt(v))), dry = mk(T.ink), wet = mk('#150E1E');
  /* the time changes colour at the waterline: the same wave as in gl.ts */
  const line = () => { const r = L.r || 1, s0 = mix(1.12, -1.12, L.level) * r, tm = A.R.time, p: string[] = [], hw = Math.min(w / 2, 130); for (let i = 0; i <= 28; i++) { const x = mix(-hw, hw, i / 28), y = s0 + r * 0.035 * Math.sin((x / r) * 5 + tm * 1.1) + r * 0.02 * Math.sin((x / r) * 9 - tm * 1.7); p.push(`${(w / 2 + x).toFixed(1)}px ${clamp(y + HH, -20, HH * 2 + 20).toFixed(1)}px`); } wet.style.clipPath = `polygon(${p.join()},${w / 2 + hw}px ${HH * 2 + 20}px,${w / 2 - hw}px ${HH * 2 + 20}px)`; dry.style.clipPath = `polygon(${p.join()},${w / 2 + hw}px -20px,${w / 2 - hw}px -20px)`; };
  const el = A.pad('div', w / 2 - RR - 24, cy - RR - 30, w / 2 + RR + 24, RR * 2 + 60, 'Rest time', 48, 'none'), say = (v: number) => `${v >= 60 ? `${(v / 60) | 0} ${v < 120 ? 'minute' : 'minutes'} ` : ''}${v % 60} seconds`; el.setAttribute('aria-valuemin', String(LEAST)); el.setAttribute('aria-valuemax', String(MOST));
  const tell = (v: number) => { const c = Math.ceil(v); if (el.hasAttribute('aria-valuenow') && Math.abs(+el.getAttribute('aria-valuenow')! - c) < 5) return; el.setAttribute('aria-valuenow', String(c)); el.setAttribute('aria-valuetext', say(c)); }, put = (v: number) => { mine = clamp(v, LEAST, MOST); o.set(mine); hx.tap(); play('pop1', {vol: 0.55, rate: 0.8 + mine / 260}); };
  A.on(el, 'keydown', (e: KeyboardEvent) => { const d = arrows[e.key]; if (d) { e.preventDefault(); put(Math.round((o.clock() + (d[0] || -d[1]) * 15) / 5) * 5); } });
  A.drag(el, {start: () => { held = true; mine = l0 = o.clock(); was = Math.round(l0 / 5); o.hold(); hx.soft(); }, move: (dx, dy) => { if (Math.abs(dy) < 5) return; mine = clamp(l0 - (dy * CAP) / (2.24 * RR), LEAST, MOST); const k = Math.round(mine / 5); if (k !== was) { was = k; hx.tick(); play('tick', {rate: 0.7 + mine / 200, vol: 0.55}); } },
    end: (dx, dy, vx, vy, far, x, y) => { held = false; if (far < 7) put(Math.round((((cy - y) / (1.12 * RR) + 1) / 2) * CAP / 15) * 15); else put(Math.round(mine / 5) * 5); }});
  A.tick(dt => { t0 += dt; const left = held ? mine : o.clock(), b = o.breath() % 10, br = A.calm ? 0.5 : b < 4 ? ss(0, 4, b) : 1 - ss(4, 10, b), e = A.calm ? 1 : 1 - (1 - clamp(t0 / 0.7)) ** 3; lev += (Math.max(0.02, left / CAP) - lev) * (held || A.calm ? 1 : 1 - Math.exp(-dt * 6)); const s = o.fmt(Math.ceil(left)); if (s !== last) { last = s; dry.textContent = wet.textContent = s; tell(left); }
    Object.assign(L, {on: true, x: w / 2, y: cy, r: mix(RR * 0.7, RR * (1 + 0.05 * (br - (A.calm ? 0.5 : 0))), e), mag: 0.95, fill: 0.95 * e, level: lev, glow: 0.3 + 0.2 * br, pw: br * 0.8}); A.S.lamp = [w / 2, cy, 0.7 + 0.35 * br]; line(); });
  return {end: () => { for (const q of [dry, wet, ...marks]) q.remove(); A.end(); }};
}

/* ---------- the finish: today's tile turns to foil ---------- */
export function reward(root: HTMLElement, w: number, h: number, cy: number, k: number, tile: DayTile, o: Opt) {
  const A = stage(root, w, h, o); if (!A) return null; const f = front([tile]), v = {i: A.calm ? 1 : 0, lit: 0.1, w: 0}; A.figures(); A.R.tex(2, f.cv, true); A.R.tex(3, inside([tile]), true); A.S.lamp = [w / 2, cy, 0.7];
  A.paint((a, b) => { for (const {g} of [a, b]) { const l = g.createLinearGradient(0, 0, w * 0.25, h); T.win.forEach(([p, c]) => l.addColorStop(p, c)); g.fillStyle = l; g.fillRect(0, 0, w, h); } });
  const n = A.lean(() => pose()), q = n.q, fl = A.spring(0, () => pose(), {k: 90, d: 15}), pose = () => { if (!fl) return; A.S.tiles = [{i: 0, x: w / 2, y: cy + (1 - v.i) * 40, s: k * (0.9 + 0.1 * v.i) * (1 + 0.045 * q.lift), rx: -q.ty * 0.27, ry: q.tx * 0.31 + fl.x * PI, tx: q.tx, ty: q.ty, a: ss(0, 0.6, v.i), blur: 0, lit: v.lit, write: v.w, fig: tile.fig, wide: f.wide[0]}]; }; pose();
  A.after(A.calm ? 0 : 420, () => { n.from(-1.1, 0.7); n.rest(); A.run(800, u => { v.i = u; pose(); }); A.after(420, () => { play('glow', {vol: 0.7}); hx.win(); A.run(1500, u => { v.lit = 0.1 + 0.9 * u; pose(); }); A.after(500, () => A.run(1100, u => { v.w = u; pose(); }, undefined, u => u)); }); });
  const p = A.pad('button', (w - TILE.W * k) / 2, cy - (TILE.H * k) / 2, TILE.W * k, TILE.H * k, 'Look inside the tile', 52, 'none'), turn = () => { fl.to(fl.t ? 0 : 1); play('whoosh', {vol: 0.35}); hx.tap(); }; A.on(p, 'click', (e: MouseEvent) => { if (e.detail === 0) turn(); });
  A.drag(p, {move: (dx, dy, x, y) => { if (Math.hypot(dx, dy) > 6) n.to((-(x - w / 2) / ((TILE.W * k) / 2)) * 0.95, (-(y - cy) / ((TILE.H * k) / 2)) * 0.95, 1); }, end: (dx, dy, vx, vy, far) => { n.rest(); if (far < 8) turn(); }});
  return {end: A.end};
}

/* ---------- the weeks of the program. The second page holds what each week held ---------- */
export function weeks(root: HTMLElement, g: WeeksGeo, o: Opt & {n: number; now: number; held: string[]; marks: string[]; rows: string[]; onWeek: (i: number) => void}) {
  const {w, cols, pitch, y0} = g, bleed = 110, A = stage(root, w, g.H + bleed * 2, {...o, top: -bleed, fadeT: 80, fadeB: 80}); if (!A) return null; const L = A.S.ball, dx0 = Math.min(cols > 3 ? 86 : 104, (w - 40) / cols), X = (i: number) => w / 2 + ((i % cols) - (cols - 1) / 2) * dx0, Yy = (i: number) => y0 + ((i / cols) | 0) * pitch, R0 = Math.min(45, w * 0.115), q = R0 / 45; let at = -1, ox = 0, oy = 0;
  /* the seven days of a week, as seven lights. A week that has not come yet has none */
  const dots = (p: {g: CanvasRenderingContext2D}, m: string, x: number, y: number, gap: number, r: number, al: number) => { if (/^f*$/.test(m)) return; [...m].forEach((k, j) => { p.g.globalAlpha = k === 'n' || k === 'f' ? 1 : al; p.g.fillStyle = {t: '#FFC08E', b: '#D97E9E', s: '#9C84E6'}[k] || T.dim; p.g.beginPath(); p.g.arc(x + (j - 3) * gap, y, k === 't' ? r : r * 0.8, 0, 7); p.g.fill(); }); p.g.globalAlpha = 1; };
  L.jelly = true; A.paint((a, b) => { for (let i = 0; i < o.n; i++) { const x = X(i), y = Yy(i) + bleed, n = i + 1; if (i % cols === 0) for (const p of [a, b]) p.small(o.rows[i / cols], X(0) - 14, y - 38, {al: 'left', s: 13}); a.type(n, x, y + 9, 28, {c: n === o.now ? T.ink : n < o.now ? T.faint : T.line3, ff: 'FrauncesNum'}); b.type(n, x, y + 6 * q, 40 * q, {c: n > o.now ? T.faint : T.acc, it: n === o.now, ff: 'FrauncesNum'}); b.small(o.held[i], x, y + 20 * q, {s: Math.max(10, 11 * q), b: true, c: T.ink}); dots(a, o.marks[i], x, y + 26, 7.4, 2.1, 0.8); dots(b, o.marks[i], x, y + 31 * q, 7.6 * q, 2.7 * q, 1); } });
  const put = () => { knob.style.transform = `translate(${x.x - R0 - 8}px,${y.x - R0 - 8}px)`; Object.assign(L, {on: true, x: x.x, y: y.x + bleed, r: r.x, mag: 0.86, glow: 0.25}); A.S.lamp = [x.x, y.x + bleed, 0.5]; }, x = A.spring(X(o.now - 1), () => put()), y = A.spring(Yy(o.now - 1), () => put()), r = A.spring(8, () => put(), {k: 170, d: 20});
  const area = A.pad('div', 0, 0, w, g.H, 'Week', 0, 'pan-y'), knob = A.pad('button', 0, 0, R0 * 2 + 16, R0 * 2 + 16, 'Move the glass', 999, 'none'); knob.tabIndex = -1; knob.setAttribute('aria-hidden', 'true'); area.setAttribute('aria-valuemin', '1'); area.setAttribute('aria-valuemax', String(o.n));
  const near = (a: number, b: number) => { let m = 0, d = 1e9; for (let i = 0; i < o.n; i++) { const e = Math.hypot(a - X(i), b - Yy(i)); if (e < d) { d = e; m = i; } } return m; }, set = (i: number) => { if (i === at) return; if (at >= 0) { hx.tick(); play('tick', {rate: 0.9 + i * 0.02, vol: 0.7}); o.onWeek(i); } at = i; area.setAttribute('aria-valuenow', String(i + 1)); area.setAttribute('aria-valuetext', `Week ${i + 1}, ${o.rows[(i / cols) | 0]}, ${o.held[i]}`); }, to = (i: number, vx?: number, vy?: number) => { set(i); x.to(X(i), vx); y.to(Yy(i), vy); };
  put(); set(o.now - 1); A.after(A.calm ? 0 : 260, () => r.to(R0)); A.on(area, 'keydown', (e: KeyboardEvent) => { const d = arrows[e.key]; if (d) { e.preventDefault(); to(clamp(at + d[0] + d[1] * cols, 0, o.n - 1)); } });
  A.drag(area, {end: (a, b, vx, vy, far) => { if (far < 9) return; }}); A.on(area, 'click', (e: PointerEvent) => { const [a, b] = A.at(e); to(near(a, b)); });
  A.drag(knob, {start: () => { r.to(R0 * 1.1); L.press = true; ox = x.x; oy = y.x; }, move: (dx, dy) => { x.set(clamp(ox + dx, 20, w - 20)); y.set(clamp(oy + dy, y0 - 30, g.H - 20)); set(near(x.x, y.x)); }, end: (a, b, vx, vy) => { L.press = false; r.to(R0); to(at, vx, vy); }});
  return {end: A.end};
}

/* ---------- strength: one pill for each week, and the glass to read one ---------- */
export function bars(root: HTMLElement, w: number, H: number, o: Opt & {vals: (number | null)[]; names: string[]; onPick: (i: number) => void}) {
  const n = o.vals.length, bleed = 100, A = stage(root, w, H + bleed * 2, {...o, top: -bleed, fadeT: 70, fadeB: 70}); if (!A) return null; const L = A.S.ball, bot = H - 30, tall = H - 96, hi = Math.max(1, ...o.vals.map(v => v || 0)), gap = (w - 116) / (n - 1), X = (i: number) => 58 + i * gap, Tp = (i: number) => bot - (o.vals[i] === null ? 15 : (0.2 + 0.8 * (Math.max(0, o.vals[i]!) / hi)) * tall), R0 = Math.min(48, w * 0.122); let at = -1, ox = 0;
  const show = (now: number) => A.paint((a, b) => o.vals.forEach((v, i) => { const x = X(i), y = Tp(i) + bleed, B = bot + bleed, pill = (p: typeof a, c: string, z: number) => { p.g.fillStyle = c; p.g.beginPath(); p.g.roundRect(x - z / 2, y, z, B - y, z / 2); p.g.fill(); }; pill(a, T.dim, 15); if (gap > 33 || (n - 1 - i) % 2 === 0) a.small(o.names[i], x, B + 23, {s: 12.5}); pill(b, v === null ? T.dim : T.acc, 18); if (i === now) b.type(v === null ? '–' : `${v > 0 ? '+' : ''}${Math.round(v)}%`, x, y - 11, 21, {ff: 'FrauncesNum'}); b.small(o.names[i], x, B + 23, {s: 12.5, c: T.ink, b: true}); }));
  const top = (v: number) => { const i = clamp(Math.floor(v), 0, n - 2), f = clamp(v - i); return mix(Tp(i), Tp(i + 1), f * f * (3 - 2 * f)); }, put = () => { Object.assign(L, {on: true, x: X(s.x), y: top(clamp(s.x, 0, n - 1)) - 13 + bleed, r: r.x, mag: 0.84, glow: 0.25}); A.S.lamp = [L.x, L.y, 0.34]; }, s = A.spring(n - 1, () => put()), r = A.spring(8, () => put(), {k: 170, d: 20});
  const area = A.pad('div', 0, 0, w, H, 'Week', 0); area.setAttribute('aria-valuemin', '1'); area.setAttribute('aria-valuemax', String(n));
  const set = (i: number) => { if (i === at) return; show(i); if (at >= 0) { hx.tick(); play('tick', {rate: 0.9 + i * 0.05, vol: 0.7}); o.onPick(i); } at = i; area.setAttribute('aria-valuenow', String(i + 1)); area.setAttribute('aria-valuetext', `Week ${o.names[i]}, ${o.vals[i] === null ? 'no sessions yet' : `${Math.round(o.vals[i]!)} per cent stronger`}`); };
  A.on(area, 'keydown', (e: KeyboardEvent) => { const d = arrows[e.key]; if (d) { e.preventDefault(); const i = clamp(at + (d[0] || -d[1]), 0, n - 1); set(i); s.to(i); } });
  A.drag(area, {start: a => { r.to(R0 * 1.08); ox = s.x; if (Math.abs(a - X(s.x)) > R0) { const i = clamp(Math.round((a - X(0)) / gap), 0, n - 1); s.to(i); set(i); ox = i; } }, move: dx => { if (Math.abs(dx) < 3) return; s.set(clamp(ox + dx / gap, -0.2, n - 0.8)); set(clamp(Math.round(s.x), 0, n - 1)); }, end: (a, b, vx, vy, far) => { r.to(R0); const i = far < 7 ? at : clamp(Math.round(s.x + (vx / gap) * 0.09), 0, n - 1); set(i); s.to(i, far < 7 ? undefined : vx / gap); }});
  put(); set(n - 1); A.after(A.calm ? 0 : 260, () => r.to(R0)); return {end: A.end};
}
