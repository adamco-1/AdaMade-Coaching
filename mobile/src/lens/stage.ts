import {C, LIGHTS, LightId} from '../theme';
import {glass, place} from './gl';
import {TILE} from './week';

/* One lens on one canvas, with the springs, drags and paper that every Lens screen uses. The canvas goes to sleep when nothing moves. */
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, ss = (a: number, b: number, v: number) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
export const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const T = {...C, s1: '#231A2A', s2: '#110C18', shade: '#000000', dim: '#2E2433', line3: '#6E6070', win: [[0, '#3A1B3A'], [0.55, '#A2526A'], [1, '#FFC08E']] as [number, string][]};
/* the foil and the lamp take the colours of the light that you chose */
const foil = (l: LightId) => { const r = LIGHTS[l].ramp; return l === 'lantern' ? {pal: ['#FFA36B', '#FFD9A0', '#FF8FB4', '#A98BFF'], lamp: '#FFB48A'} : {pal: [r[3], r[4], r[2], r[3]], lamp: r[3]}; };
export type TileP = {i: number; x: number; y: number; s: number; rx: number; ry: number; tx: number; ty: number; a: number; blur: number; lit: number; write: number; fig: number; wide: number};
export type Spring = {x: number; v: number; t: number; to: (t: number, v?: number) => void; set: (x: number) => void};
type Drag = {start?: (x: number, y: number) => boolean | void; move?: (dx: number, dy: number, x: number, y: number) => void; end?: (dx: number, dy: number, vx: number, vy: number, far: number, x: number, y: number) => void};
export type Stage = NonNullable<ReturnType<typeof stage>>;
export function stage(root: HTMLElement, W: number, H: number, o: {calm: boolean; light: LightId; top?: number; fadeT?: number; fadeB?: number; lost: () => void}) {
  const cv = document.createElement('canvas'), dpr = Math.min(2.5, window.devicePixelRatio || 1), R = glass(cv, W, H, dpr, o.calm); if (!R) return null;
  cv.setAttribute('aria-hidden', 'true'); const m = o.fadeT || o.fadeB ? `linear-gradient(transparent,#000 ${o.fadeT || 0}px,#000 calc(100% - ${o.fadeB || 0}px),transparent)` : ''; cv.style.cssText = `position:absolute;left:0;top:${o.top || 0}px;width:${W}px;height:${H}px;display:block;pointer-events:none;${m ? `mask-image:${m};-webkit-mask-image:${m}` : ''}`; root.prepend(cv);
  const off: (() => void)[] = [], live = new Set<(dt: number) => void>(), {pal, lamp} = foil(o.light), c3 = (() => { const m: Record<string, number[]> = {}; return (c: string) => (m[c] ||= hex(c)); })(); let raf = 0, last = 0, dead = false, fresh = 0;
  const loop = (t: number) => { const dt = Math.min(0.034, (t - last) / 1000 || 0.016); last = t; if (cv.offsetParent === null) fresh = 4; else { if (fresh > 0) { fresh--; R.wake(); } for (const f of [...live]) f(dt); } raf = live.size && !dead ? requestAnimationFrame(loop) : 0; };
  const tick = (f: (dt: number) => void) => { live.add(f); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } return () => { live.delete(f); }; };
  const spring = (x0: number, cb: (v: number) => void, {k = 150, d = 24} = {}): Spring => { let stop: (() => void) | null = null; const s: Spring = {x: x0, v: 0, t: x0, to(t, v) { s.t = t; if (v !== undefined) s.v = v; if (o.calm) { s.x = t; s.v = 0; cb(t); return; } if (!stop) stop = tick(dt => { for (let i = 0, q = dt / 4; i < 4; i++) { s.v += (-k * (s.x - s.t) - d * s.v) * q; s.x += s.v * q; } if (Math.abs(s.x - s.t) < 0.0015 * (1 + Math.abs(s.t) * 0.02) && Math.abs(s.v) < 0.01 * (1 + Math.abs(s.t) * 0.1)) { s.x = s.t; s.v = 0; stop!(); stop = null; } cb(s.x); }); }, set(x) { stop?.(); stop = null; s.x = s.t = x; s.v = 0; cb(x); }}; return s; };
  const run = (ms: number, f: (u: number) => void, done?: () => void, ease = (u: number) => 1 - (1 - u) ** 4) => { if (o.calm) { f(1); done?.(); return; } let t = 0; const x = tick(dt => { t += (dt * 1000) / ms; f(ease(Math.min(1, t))); if (t >= 1) { x(); done?.(); } }); };
  /* Safari empties a canvas that was hidden, so it is drawn again when it comes back */
  const back = () => { fresh = 4; }; document.addEventListener('visibilitychange', back); window.addEventListener('pageshow', back); off.push(() => { document.removeEventListener('visibilitychange', back); window.removeEventListener('pageshow', back); });
  const after = (ms: number, f: () => void) => { const t = setTimeout(() => !dead && f(), ms); off.push(() => clearTimeout(t)); };
  const on = (el: HTMLElement, ev: string, f: (e: any) => void) => { el.addEventListener(ev, f); off.push(() => el.removeEventListener(ev, f)); };
  /* places that a finger or a keyboard can touch. They lie on top of the canvas and you do not see them */
  const pad = (tag: 'button' | 'div', x: number, y: number, w: number, h: number, label: string, r = 999, touch = 'pan-y') => { const e = document.createElement(tag); if (tag === 'button') (e as HTMLButtonElement).type = 'button'; else { e.tabIndex = 0; e.setAttribute('role', 'slider'); } e.setAttribute('aria-label', label); e.className = 'lens-pad'; e.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:${r}px;touch-action:${touch}`; root.append(e); off.push(() => e.remove()); return e; };
  const at = (e: PointerEvent): [number, number] => { const r = root.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  /* finger down to finger up, one to one, with the speed at release */
  const drag = (el: HTMLElement, {start, move, end}: Drag) => { let id: number | null = null, x0 = 0, y0 = 0, lx = 0, ly = 0, lt = 0, vx = 0, vy = 0, far = 0;
    on(el, 'pointerdown', (e: PointerEvent) => { if (id !== null || (e.pointerType === 'mouse' && e.button)) return; const [x, y] = at(e); if (start?.(x, y) === false) return; id = e.pointerId; try { el.setPointerCapture(id); } catch {} x0 = lx = x; y0 = ly = y; lt = e.timeStamp; vx = vy = far = 0; });
    on(el, 'pointermove', (e: PointerEvent) => { if (e.pointerId !== id) return; const [x, y] = at(e), dt = Math.max(1, e.timeStamp - lt); vx = vx * 0.6 + ((x - lx) / dt) * 400; vy = vy * 0.6 + ((y - ly) / dt) * 400; lx = x; ly = y; lt = e.timeStamp; far = Math.max(far, Math.hypot(x - x0, y - y0)); move?.(x - x0, y - y0, x, y); });
    const up = (e: PointerEvent) => { if (e.pointerId !== id) return; id = null; if (e.timeStamp - lt > 90) vx = vy = 0; end?.(lx - x0, ly - y0, vx, vy, e.type === 'pointercancel' ? 99 : far, lx, ly); }; on(el, 'pointerup', up); on(el, 'pointercancel', up); };
  /* a canvas to write words on */
  const paper = () => { const c = document.createElement('canvas'); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); const g = c.getContext('2d')!; g.scale(dpr, dpr); const type = (t: string | number, x: number, y: number, size: number, {it = false, al = 'center' as CanvasTextAlign, c: col = T.ink, ff = 'FrauncesDisplay', tr = -0.028} = {}) => { g.font = `${size}px ${it ? 'FrauncesItalic' : ff}`; g.textAlign = al; g.fillStyle = col; try { (g as any).letterSpacing = size * tr + 'px'; } catch {} g.fillText(String(t), x, y); return g.measureText(String(t)).width; }; return {cv: c, g, type, small: (t: string | number, x: number, y: number, q: {s?: number; c?: string; al?: CanvasTextAlign; b?: boolean} = {}) => type(t, x, y, q.s || 13, {c: q.c || T.faint, al: q.al, ff: q.b ? 'OnestSemi' : 'OnestMedium', tr: 0})}; };
  const A = paper(), B = paper();
  /* what the shader needs to know, in plain names */
  const S = {ball: {x: W / 2, y: -400, r: 1, on: false, mag: 0.94, glow: 0.25, fill: 0, level: 2, pw: 0}, tiles: [] as (TileP | null)[], lamp: null as number[] | null}; let v = [0, 0], bx = 0, by = -400, lx = W / 2, ly = H / 2, lp = 0;
  const NO = {m: [1, 0, 0, 0, 1, 0, 0, 0, 1], z: [0, 0, 0, 0]};
  const look = () => { const b = S.ball, Hm: number[] = [], Ct: number[] = [], D: number[] = [], E: number[] = [], BB: number[] = []; for (let i = 0; i < 3; i++) { const q = S.tiles[i]; if (!q || q.a < 0.01) { Hm.push(...NO.m); Ct.push(...NO.z); D.push(...NO.z); E.push(1, 0, 0, 0); BB.push(...NO.z); continue; } const P = place(q, TILE.W, TILE.H), m = q.blur * 14 + 3; Hm.push(...P.m); Ct.push(q.i, q.a, q.blur, q.lit); D.push(q.tx, q.ty, q.write, P.back); E.push(q.s, q.fig, q.wide, 0); BB.push(P.bb[0] - m, P.bb[1] - m, P.bb[2] + m, P.bb[3] + m); }
    return {uV: v, uMix: 0, uCell: TILE.CELL, uS1: c3(T.s1), uS2: c3(T.s2), uInk: c3(T.ink), uAcc: c3(T.acc), uHand: c3(T.hand), uLampC: c3(lamp), uShade: c3(T.shade), 'uPal[0]': pal.flatMap(c3), uCs: [TILE.W, TILE.H, TILE.R], uLamp: [lx, ly, lp, Math.min(W * 0.62, 250)], uG: [b.x, b.y, b.r, b.on ? 1 : 0], uBall: [b.mag, b.glow, b.fill, b.level], uPw: b.pw, 'uH[0]': Hm, 'uC[0]': Ct, 'uD[0]': D, 'uE[0]': E, 'uBb[0]': BB}; };
  tick(dt => { const b = S.ball, k = Math.min(1, dt * 14); if (!o.calm) v = [v[0] + ((b.x - bx) / dt / 1500 - v[0]) * k, v[1] + ((b.y - by) / dt / 1500 - v[1]) * k].map(q => (Math.abs(q) < 0.004 ? 0 : q)); bx = b.x; by = b.y;
    /* the lamp follows the glass, a little later */
    const L = S.lamp || [b.x, b.y, b.on ? 1 : 0.7], q = o.calm ? 1 : Math.min(1, dt * 9); lx += (L[0] - lx) * q; ly += (L[1] - ly) * q; lp += (L[2] - lp) * q; if (Math.abs(L[0] - lx) + Math.abs(L[1] - ly) < 0.05) { lx = L[0]; ly = L[1]; } if (Math.abs(L[2] - lp) < 0.002) lp = L[2];
    R.draw(look(), dt); });
  const lost = (e: Event) => { e.preventDefault(); if (!dead) o.lost(); }; cv.addEventListener('webglcontextlost', lost); off.push(() => cv.removeEventListener('webglcontextlost', lost));
  return {W, H, S, R, calm: o.calm, tick, spring, run, after, on, pad, drag, at, root,
    paint(f: (a: typeof A, b: typeof A) => void) { for (const q of [A, B]) { q.g.fillStyle = T.bg; q.g.fillRect(0, 0, W, H); } f(A, B); R.tex(0, A.cv); R.tex(1, B.cv); },
    figures() { const im = new Image(); im.onload = () => { if (!dead) R.tex(4, im, true); }; im.src = 'figures.webp'; },
    /* a tile that leans with a finger, and rests a little turned so that its foil shows */
    lean(cb: () => void) { const q = {tx: 0.34, ty: -0.1, lift: 0}, sx = spring(q.tx, x => { q.tx = x; cb(); }, {k: 120, d: 13}), sy = spring(q.ty, x => { q.ty = x; cb(); }, {k: 120, d: 13}), sl = spring(0, x => { q.lift = x; cb(); }, {k: 200, d: 20}); const to = (x: number, y: number, l = 0) => { sx.to(clamp(x, -1.2, 1.2)); sy.to(clamp(y, -1.2, 1.2)); sl.to(l); }; return {q, to, kick: (n: number) => { sx.v += n; }, rest: () => to(0.34, -0.1, 0), from: (x: number, y: number) => { sx.set(x); sy.set(y); }}; },
    end() { dead = true; cancelAnimationFrame(raf); live.clear(); for (const f of off.splice(0)) f(); R.end(); cv.remove(); }};
}
