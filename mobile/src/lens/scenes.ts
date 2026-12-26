import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {LightId} from '../theme';
import {FLY, Fly} from './fly';
import {front, inside} from './plates';
import {Stage, T, clamp, mix, ss, stage} from './stage';
import type {RestGeo, WeeksGeo} from './types';
import {DayTile, Geo, TILE, speak} from './week';

/* The five places where the app uses the lens: the week, the rest clock, the finish, the weeks of the program, and your strength. */
type Opt = {calm: boolean; light: LightId; lost: () => void};
const PI = Math.PI, arrows: Record<string, [number, number]> = {ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1]};

/* ---------- the scroll. The edge that you pull lifts at its lower corner and the tile rolls up, on a thin roll. Three strengths ---------- */
type Roll = {b: number /* how far the corner goes before the rest */; lift?: number /* only a corner, this far */; rest: number /* where the roll stands at the side */; thick: number; dim: number; small: number; air: number /* space between two tiles */};
export const ROLLS: Record<'corner' | 'soft' | 'slim', Roll> = {
  corner: {b: 0.8, lift: 84, rest: 0, thick: 16, dim: 0.5, small: 0.1, air: 14},
  soft: {b: 0.34, rest: -58, thick: 9, dim: 0.45, small: 0.08, air: 14},
  slim: {b: 0.12, rest: -120, thick: 7, dim: 0.3, small: 0.06, air: 18},
};
const edge = (b: number) => (TILE.W / 2) * Math.cos(b) + (TILE.H / 2) * Math.sin(b);
/* f: how far the day is from the middle. The inner edges of two tiles keep the same space between them all the way, so nothing ever lies on top of anything */
const aside = (f: number, g: Geo, V: Roll) => { const S = Math.sign(f) || 1, af = Math.abs(f), u = Math.min(1, af), s = g.k * (1 - V.small * ss(0, 1, af)), b = V.b * (V.lift ? 1 : 1 - ss(0.05, 0.9, af)), top = edge(b), H = (TILE.W / 2) * g.k, F = V.lift ? top - V.lift * Math.sin(PI * u) : mix(top, V.rest, ss(0, 1, af)), flat = af < 0.003 || (V.lift && u === 1);
  const ext = flat ? TILE.W / 2 : Math.min(TILE.W / 2, (F + V.thick + (TILE.H / 2) * Math.sin(b)) / Math.cos(b)), at = g.w / 2 + S * ((2 * af - 1) * (H + V.air / 2) + V.air / 2);
  return {x: at + S * ext * s, y: g.cy, s, a: mix(1, 1 - V.dim, ss(0.1, 1, af)), roll: flat ? undefined : F, thick: V.thick, axis: Math.atan2(Math.sin(b), -S * Math.cos(b))}; };
/* the look inside: the same roll goes across the tile once, from its lower right corner, and leaves the other side behind it. u: 0 front, 1 inside */
const across = (u: number) => { if (u < 0.002) return {}; const b = mix(0.5, 0.16, ss(0, 0.8, u)), top = edge(b); return {roll: mix(top, -top - 40, u), thick: mix(11, 9, u), axis: b, under: true}; };

export type Way = keyof typeof ROLLS | Fly;
/* ---------- the week: one foil tile for each day, and the days below it. They move as one. Tap a tile to look inside ---------- */
export function week(root: HTMLElement, g: Geo, o: Opt & {day: number; onDay: (i: number) => void; roll?: Way}) {
  const {w, k, cy, Y, R0, step} = g, pull = TILE.W * g.k + 14, H = Math.round(g.end + 170), A = stage(root, w, H, {...o, fadeB: 120}); if (!A) return null;
  const X = (i: number) => w * 0.5 + (i - 3) * step, TH = TILE.H * k, TW = TILE.W * k, L = A.S.ball; let D: DayTile[] = [], today = 0, wide: number[] = [], at = -1, mode = '', s0 = 0, hush = true, hov = false; const wr = Array(7).fill(0); const going: Record<number, boolean> = {}, inn = {v: A.calm ? 1 : 0};
  A.figures(); L.jelly = true; let way: Way = o.roll || 'corner', V = ROLLS.corner, fly: (typeof FLY)[Fly] | null = null; const pick = (w: Way) => { way = w; fly = w in FLY && !A.calm ? FLY[w as Fly] : null; V = ROLLS[w in ROLLS ? (w as keyof typeof ROLLS) : 'corner']; s.k = fly ? fly.k : 150; s.d = fly ? fly.d : 24; };
  /* what is in the air: how much it moves, its clock, and the day it left from. free: an open tile closes first and only then takes off. land: a flight is on its way */
  const sky = {free: 1, land: false, air: 0, wind: 0, tail: 0, home: o.day, was: o.day}; const n = A.lean(() => pose()), q = n.q, s = A.spring(o.day, () => pose()), fl = A.spring(0, () => pose(), {k: 46, d: 13.5}), z = A.spring(o.day, () => pose()); /* z: the glass on the days. It answers at once, and a flight takes its time */ pick(way);
  const at0 = () => (fly ? z.x : s.x);
  const inAir = (i: number, f: number) => { const af = Math.min(1, Math.max(0, Math.abs(f) - 0.012) / 0.976), P = (1 - (1 - af) ** fly!.pow) * (i === sky.home ? sky.free : 1); return {x: w / 2, y: cy, s: g.k, a: 1 - 0.36 * ss(0.8, 1, af), rz: 0, roll: undefined, ...(P > 0.0004 ? {fly: {net: fly!.net, P, S: Math.sign(f) || 1, air: {half: w / 2 / g.k, role: i === sky.home ? 0 : 1, air: sky.air, wind: sky.wind}, tail: sky.tail, far: af}} : {})}; };
  const pose = () => { if (!D.length) return; const v = s.x, m = Math.round(v); if (Math.floor(v) !== Math.floor(sky.was) || Math.abs(v - m) < 0.004) sky.home = Math.abs(v - m) < 0.004 ? m : v > sky.was ? Math.floor(v) : Math.ceil(v); sky.was = v; A.S.tiles = [m - 1, m + 1, m].map(i => { if (i < 0 || i > 6) return null; const f = i - v, af = Math.abs(f), me = i === m, near = 1 - ss(0, 0.62, af), P = fly ? inAir(i, f) : aside(f, g, V);
      return {...P, ...(me && fl.x > 0.001 ? across(fl.x) : {}), i, y: P.y + (1 - inn.v) * 26, s: P.s * (1 + 0.045 * q.lift * near), ry: q.tx * 0.31 * near, rx: -q.ty * 0.27 * near, tx: q.tx * near - f, ty: q.ty * near, a: P.a * (1 - (fly ? ss(1.06, 1.42, af) : ss(1.15, 1.7, af))) * inn.v, blur: 0, lit: D[i].lit, write: wr[i], fig: D[i].fig, wide: wide[i] || 200}; });
    Object.assign(L, {on: true, x: X(at0()), y: Y, r: R0, mag: 0.94, glow: 0.25}); A.S.lamp = [mix(X(at0()), w / 2, 0.35), mix(Y, cy, 0.42), 0.8]; };
  const write = (i: number) => { if (going[i] || wr[i] >= 1) return; going[i] = true; A.run(1250, u => { wr[i] = u; pose(); }, undefined, u => u); };
  const say = document.createElement('p'); say.className = 'lens-say'; say.setAttribute('aria-live', 'polite'); root.append(say);
  const turn = A.pad('button', (w - TW) / 2, cy - TH / 2, TW, TH, 'Look inside the tile', 52), days = A.pad('div', 8, Y - 54, w - 16, Math.min(R0 + 62, 96), 'Day'); days.setAttribute('aria-valuemin', '1'); days.setAttribute('aria-valuemax', '7');
  const set = (i: number) => { if (i === at) return; if (!hush) { hx.tick(); play('tick', {rate: 0.95 + i * 0.05, vol: 0.7}); } at = i; days.setAttribute('aria-valuenow', String(i + 1)); days.setAttribute('aria-valuetext', speak(D[i])); if (!hush) o.onDay(i); };
  const shut = () => { if (!fl.t) return; fl.to(0); turn.setAttribute('aria-label', 'Look inside the tile'); };
  const settle = (i: number) => { set(i); A.after(A.calm ? 0 : 260, () => { if (at === i) { write(i); say.textContent = speak(D[i]); } }); }, jump = (i: number, v?: number) => { shut(); s.to(i, v); z.to(i, v); if (fly) whoosh(); settle(i); };
  const whoosh = () => { play('whoosh', {vol: 0.4, rate: 0.9}); hx.soft(); sky.land = true; };
  const flip = () => { fl.to(fl.t ? 0 : 1); play('whoosh', {vol: 0.35}); hx.tap(); say.textContent = fl.t ? `${D[at].t}. ${D[at].items.map(e => `${e.n}, ${e.d}`).join('. ')}` : speak(D[at]); turn.setAttribute('aria-label', fl.t ? 'Turn the tile back' : 'Look inside the tile'); };
  A.on(days, 'keydown', (e: KeyboardEvent) => { const d = arrows[e.key]; if (d) { e.preventDefault(); jump(clamp(at + (d[0] || -d[1]), 0, 6)); } }); A.on(turn, 'click', (e: MouseEvent) => { if (e.detail === 0) flip(); });
  const lean = (x: number, y: number, z: number, l: number) => n.to(-((x - w / 2) / (TW / 2)) * z, -((y - cy) / (TH / 2)) * z, l), throwTo = (v: number, f: number) => clamp(Math.round(v + f), 0, 6);
  A.drag(days, {start: x => { mode = 'strip'; s0 = s.x; L.press = true; shut(); if (Math.abs(x - X(s.x)) > R0 + 4) { const i = clamp(Math.round((x - X(0)) / step), 0, 6); jump(i); s0 = i; } }, move: dx => { if (Math.abs(dx) < 3 && mode === 'strip') return; mode = 'slide'; s.set(clamp(s0 + dx / step, -0.25, 6.25)); z.set(s.x); set(throwTo(s.x, 0)); }, end: (dx, dy, vx, vy, far) => { L.press = false; const i = mode === 'strip' ? s.t : throwTo(s.x, (vx / step) * 0.1); mode = ''; s.to(i, far < 7 ? undefined : vx / step); z.to(i, far < 7 ? undefined : vx / step); if (fly && far >= 7) { s.v = clamp(vx / step, -2.6, 2.6); if (i !== Math.round(s0)) whoosh(); } settle(i); }});
  A.drag(turn, {start: (x, y) => { mode = 'tile'; s0 = s.x; lean(x, y, 0.7, -0.5); },
    move: (dx, dy, x, y) => { if (mode === 'tile' && Math.hypot(dx, dy) > 8) { if (Math.abs(dx) >= Math.abs(dy)) { mode = 'swipe'; s0 = s.x + dx / pull; shut(); } else mode = 'tilt'; } if (mode === 'tilt') lean(x, y, 0.95, 1); if (mode === 'swipe') { s.set(clamp(s0 - dx / pull, -0.3, 6.3)); z.set(s.x); n.to(clamp(-dx / 160, -0.8, 0.8), 0, 0); set(throwTo(s.x, 0)); } },
    end: (dx, dy, vx, vy, far) => { const m = mode; mode = ''; n.rest(); if (m === 'swipe') { const f = clamp(-vx / pull, -9, 9), rem = s.x - Math.round(s.x), i = throwTo(s.x, clamp(f * 0.16, -0.62, 0.62) + (Math.abs(f) < 0.6 ? Math.sign(rem) * (dx * rem < 0 ? 0.2 : 0) : 0)); s.to(i, f); z.to(i, f); if (fly) { s.v = clamp(f, -2.6, 2.6); if (i !== Math.round(s0)) whoosh(); } n.kick(clamp(vx / 260, -5, 5)); settle(i); } if (m === 'tile' && far < 8) flip(); }});
  /* with a mouse, the tile leans towards the pointer */
  A.on(root, 'pointermove', (e: PointerEvent) => { if (e.pointerType !== 'mouse' || mode || e.buttons) return; const [x, y] = A.at(e); if (Math.abs(x - w / 2) < TW / 2 && Math.abs(y - cy) < TH / 2) { hov = true; lean(x, y, 0.7, 0.3); } else if (hov) { hov = false; n.rest(); } });
  /* the air: it wakes when a tile moves fast and calms down after it. Then nothing moves and the phone rests */
  if (!A.calm) A.tick(dt => { if (!fly) return; const v = Math.abs(s.v), a = clamp(v / 2.2), q = {...sky}; sky.free = fl.x > 0.001 ? 0 : Math.min(1, sky.free + dt * 4.5); if (sky.land && !mode && Math.abs(s.x - s.t) < 0.05) { sky.land = false; play('tap', {vol: 0.22, rate: 0.8}); hx.tap(); } sky.air += (a - sky.air) * Math.min(1, dt * (a > sky.air ? 9 : 2.2)); sky.tail += (clamp(v / 1.6) - sky.tail) * Math.min(1, dt * (v / 1.6 > sky.tail ? 12 : 4)); if (sky.air < 0.004 && !a) sky.air = 0; if (sky.tail < 0.01) sky.tail = 0; sky.wind += dt * sky.air; if (q.air !== sky.air || q.tail !== sky.tail || q.free !== sky.free) pose(); });
  let first = true;
  return {end: () => { say.remove(); A.end(); }, jump, roll: (n: Way) => { pick(n); pose(); },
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
  const n = A.lean(() => pose()), q = n.q, fl = A.spring(0, () => pose(), {k: 46, d: 13.5}), pose = () => { if (!fl) return; A.S.tiles = [{i: 0, x: w / 2, y: cy + (1 - v.i) * 40, s: k * (0.9 + 0.1 * v.i) * (1 + 0.045 * q.lift), rx: -q.ty * 0.27, ry: q.tx * 0.31, tx: q.tx, ty: q.ty, a: ss(0, 0.6, v.i), blur: 0, lit: v.lit, write: v.w, fig: tile.fig, wide: f.wide[0], ...across(fl.x)}]; }; pose();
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
