/* The mountain of "Weight lifted": eight weeks as a ridge, and a ball of light that rolls along it. Pure numbers, shared by the browser and the phone builds. */
export const HEAD = 88; /* the number stands above the mountain, in the same picture, so no light is cut off */
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k;
const nice = (v: number) => { const e = 10 ** Math.floor(Math.log10(v)), f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; };
export type Hill = ReturnType<typeof hill>;
export function hill(V: number[], W: number, H: number) {
  const n = V.length, mx = Math.max(...V), mn = Math.min(...V), far = mn < mx * 0.5 /* a quiet week or a new client: then the ground is zero */, st = nice(Math.max(1e-6, (mx - (far ? 0 : mn * 0.8)) / 3)), lo = far ? 0 : Math.floor((mn * 0.85) / st) * st, hi = Math.max(lo + st, Math.ceil(mx / st) * st);
  const x0 = 46, x1 = W - 24, step = (x1 - x0) / (n - 1), yb = H - 54, foot = lo ? yb - 22 : yb - 3, y = (v: number) => mix(foot, HEAD + 30, (v - lo) / (hi - lo)), P = V.map(y);
  /* a smooth line that never goes higher or lower than the weeks themselves */
  const M = P.map((p, i) => (i === 0 ? clamp(P[1] - P[0], -40, 40) : i === n - 1 ? clamp(P[n - 1] - P[n - 2], -40, 40) /* it levels off at both ends, so one big week does not run off the card */ : (P[i] - P[i - 1]) * (P[i + 1] - P[i]) <= 0 ? 0 : 2 / (1 / (P[i] - P[i - 1]) + 1 / (P[i + 1] - P[i]))));
  const ridge = (t: number) => { if (t < 0) return Math.min(yb, P[0] + M[0] * t); if (t > n - 1) return Math.min(yb, P[n - 1] + M[n - 1] * (t - n + 1)); const i = Math.min(n - 2, Math.floor(t)), u = t - i, a = 1 - u; return P[i] * (1 + 2 * u) * a * a + M[i] * u * a * a + P[i + 1] * u * u * (3 - 2 * u) - M[i + 1] * u * u * a; };
  const N = Math.ceil(W / 3), X = (t: number) => x0 + t * step, T = (x: number) => (x - x0) / step;
  /* k = 0 is the ridge. The others are the lines inside the mountain, softer the deeper they are */
  const line = (k: number) => { let d = ''; for (let i = 0; i <= N; i++) { const x = (i * W) / N, r = ridge(T(x)), q = yb + (r - yb) * (1 - k) ** 1.15 + (k ? Math.sin(x * 0.045 + k * 9) * 3.2 * k * Math.min(1, (yb - r) / 40) : 0); d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${q.toFixed(1)}`; } return d; };
  const top = line(0), lines = Array.from({length: 14}, (_, i) => line((i + 1) / 15)), ticks: number[] = []; for (let v = lo + st; v < hi - st * 0.01; v += st) ticks.push(v);
  /* a number of the scale stands where the ridge does not cross it: on the left, or else on the right */
  const free = (a: number, b: number, y: number) => { let d = 99; for (let x = a; x <= b; x += 3) d = Math.min(d, Math.abs(ridge(T(x)) - y)); return d; }, side = (v: number) => { const q = y(v) - 11, l = free(12, v < 1e4 ? 48 : 56, q); return l > 7 || l >= free(W - 56, W - 12, q) ? 'left' : 'right'; };
  const lifted = V.filter(v => v > 0).length, best = lifted > 1 ? V.indexOf(mx) : -1, first = Math.max(0, V.findIndex(v => v > 0));
  const R = 12, ball = (t: number) => { const c = clamp(t, 0, n - 1), s = (ridge(c + 0.05) - ridge(c - 0.05)) / (0.1 * step), q = Math.hypot(1, s); return {x: X(c) + (s / q) * R * 0.9, y: ridge(c) - R / q, turn: (c * step) / R}; };
  /* its own note for each week: a heavier week is a higher note */
  const note = (i: number) => [0.667, 0.75, 0.84, 1, 1.122, 1.335, 1.498, 1.682, 2][clamp(Math.round(((V[i] - lo) / (hi - lo)) * 8), 0, 8)];
  return {n, x0, step, yb, y, P, X, T, top, area: `${top}L${W} ${H}L0 ${H}Z`, lines, ticks, side, best, first, ball, note, R, last: V[n - 1] > 0 || !lifted ? n - 1 : n - 2};
}
/* on a small phone every second date rests, and the chosen one always has room */
export const dateGlow = (i: number, at: number, step: number, n: number) => { const d = Math.abs(at - i); return step > 36 ? 1 : (n - 1 - i) % 2 ? clamp(clamp(1 - d) * 2 - 1) : 1 - clamp((d - 0.2) / 0.3) * clamp((1.7 - d) / 0.3); };

/* The ball on its spring. It follows the finger one to one, clicks at every week, keeps its speed when you let go and lands on a week. */
export function roller(h: Hill, o: {calm: boolean; at: number; paint: () => void; week: (i: number, own: boolean) => void}) {
  const s = {x: o.at, v: 0, t: o.at, flag: 0, fv: 0}, last = h.n - 1; let raf = 0, was = 0, held = false, cur = Math.round(o.at), roll: null | {a: number; t: number} = null, off = false;
  const meet = (own: boolean) => { const i = clamp(Math.round(s.x), 0, last); if (i === cur) return; cur = i; if (i === h.best) s.fv += 3.2; o.week(i, own); };
  const loop = (now: number) => { if (off) return; const dt = Math.min(0.034, (now - was) / 1000 || 0.016); was = now; let live = false;
    if (roll) { roll.t += dt / 1.9; const u = clamp(roll.t), e = u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; s.x = mix(roll.a, s.t, e); if (u >= 1) { s.x = s.t; roll = null; } live = true; meet(false); }
    else if (!held && (Math.abs(s.x - s.t) > 0.001 || Math.abs(s.v) > 0.01)) { for (let i = 0, q = dt / 4; i < 4; i++) { s.v += (-120 * (s.x - s.t) - 19 * s.v) * q; s.x += s.v * q; } live = true; meet(true); } else if (!held) { s.x = s.t; s.v = 0; }
    if (Math.abs(s.flag) > 0.002 || Math.abs(s.fv) > 0.02) { for (let i = 0, q = dt / 4; i < 4; i++) { s.fv += (-160 * s.flag - 7 * s.fv) * q; s.flag += s.fv * q; } live = true; } else s.flag = s.fv = 0;
    o.paint(); raf = live || held ? requestAnimationFrame(loop) : 0; };
  const run = () => { if (!raf && !off) { was = performance.now(); raf = requestAnimationFrame(loop); } }, to = (i: number, v = 0) => { roll = null; s.t = clamp(i, 0, last); if (o.calm) { s.x = s.t; s.v = 0; meet(true); o.paint(); } else { s.v = v; run(); } };
  let from = 0, moved = false;
  return {s, get week() { return cur; }, to, step: (k: number) => to(cur + k),
    enter() { if (o.calm || s.t <= h.first) return; const a = h.first; s.x = a; cur = Math.round(a); o.week(cur, false); roll = {a, t: -0.1}; run(); },
    down(x: number) { roll = null; held = false; moved = false; from = clamp(h.T(x), -0.3, last + 0.3); if (!o.calm) { s.t = from; run(); } },
    move(x: number) { moved = held = true; const p = h.T(x); s.x = p < 0 ? p * 0.3 : p > last ? last + (p - last) * 0.3 : p; s.v = 0; meet(true); if (o.calm) o.paint(); else run(); },
    up(vx: number) { held = false; if (moved) { const v = vx / h.step; to(Math.round(clamp(s.x + v * 0.09, 0, last)), v); } else to(Math.round(from)); },
    stop() { off = true; cancelAnimationFrame(raf); }};
}
