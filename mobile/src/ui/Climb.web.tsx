import React, {memo, useEffect, useMemo, useRef} from 'react';
import {C, LIGHTS} from '../theme';
import {clamp, dateGlow, hill, roller} from '../lib/climb';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {squircle} from '../lib/squircle';
import {useApp} from '../lib/store';
import type {ClimbP} from './Climb';
import {useCalm} from './kit';
import {useSeen} from './seen';

const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), al = (h: string, a: number) => `rgba(${rgb(h).join()},${a})`, blend = (a: string, b: string, k: number) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join()})`; };
/* The mountain of your weeks, drawn by the browser on a canvas. It draws only while something moves. */
export const Climb = memo(function Climb({vals, dates, says, w, h, r, onWeek}: ClimbP) {
  const box = useRef<HTMLDivElement>(null), calm = useCalm(), seen = useSeen(box), light = useApp(s => s.light), H = useMemo(() => hill(vals, w, h), [vals, w, h]), api = useRef<ReturnType<typeof roller> | null>(null), cb = useRef({onWeek, says}); cb.current = {onWeek, says};
  useEffect(() => {
    const el = box.current!, cv = el.querySelector('canvas')!, g = cv.getContext('2d')!, d = Math.min(3, window.devicePixelRatio || 1), Z = LIGHTS[light].ramp, hot = Z[4], warm = Z[3], deep = Z[2]; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const card = new Path2D(squircle(w - 2, h - 2, r - 1, 1)), top = new Path2D(H.top), area = new Path2D(H.area), lines = H.lines.map(q => new Path2D(q)), nf = (v: number) => (v >= 1000 ? Math.round(v).toLocaleString('en-GB') : String(+v.toFixed(1)));
    const text = (t: string, x: number, y: number, c: string, a: CanvasTextAlign = 'center', f = 'OnestMedium') => { g.font = `13px ${f}`; g.textAlign = a; g.fillStyle = c; g.fillText(t, x, y); }, glow = (x: number, y: number, R: number, st: [number, string][]) => { const l = g.createRadialGradient(x, y, 0, x, y, R); st.forEach(([k, c]) => l.addColorStop(k, c)); return l; };
    let q = 0; const paint = () => { if (!q) q = requestAnimationFrame(draw); };
    const draw = () => { q = 0; const s = api.current!.s, b = H.ball(s.x), t = clamp(s.x, 0, H.n - 1), bx = H.X(t);
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.save(); g.clip(card);
      /* the light in the sky */
      g.fillStyle = glow(b.x, b.y, 190, [[0, al(warm, 0.5)], [0.22, al(deep, 0.3)], [0.6, al(deep, 0.1)], [1, al(deep, 0)]]); g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,232,224,.09)'; H.ticks.forEach(v => g.fillRect(0, H.y(v), w, 1));
      /* the mountain. Its lines light up near the ball */
      let l = g.createLinearGradient(0, H.yb - 200, 0, H.yb); l.addColorStop(0, '#2C1C33'); l.addColorStop(1, C.panel); g.fillStyle = l; g.fill(area); g.save(); g.clip(area); g.fillStyle = glow(b.x, b.y + 14, 150, [[0, al(warm, 0.46)], [1, al(deep, 0)]]); g.fillRect(0, 0, w, h);
      g.strokeStyle = glow(b.x, b.y, 215, [[0, hot], [0.2, warm], [0.45, al(warm, 0.62)], [0.75, al(deep, 0.6)], [1, 'rgba(110,91,104,.16)']]); g.lineWidth = 1.1; lines.forEach(p => g.stroke(p)); g.restore();
      g.lineWidth = 3; g.strokeStyle = C.panel; H.ticks.forEach(v => { const a = H.side(v) as 'left' | 'right', x = a === 'left' ? 12 : w - 12; g.font = '13px OnestMedium'; g.textAlign = a; g.globalAlpha = 0.7; g.strokeText(nf(v), x, H.y(v) - 6); g.globalAlpha = 1; text(nf(v), x, H.y(v) - 6, C.faint, a); });
      /* what you have climbed is bright */
      g.strokeStyle = 'rgba(239,230,228,.26)'; g.lineWidth = 2; g.stroke(top); g.save(); g.beginPath(); g.rect(0, 0, bx, h); g.clip(); l = g.createLinearGradient(0, 0, Math.max(1, bx), 0); l.addColorStop(0, al(warm, 0.35)); l.addColorStop(1, hot); g.strokeStyle = l; g.lineWidth = 3; g.stroke(top); g.restore();
      /* the flag on your best week */
      if (H.best >= 0) { const fx = H.X(H.best), fy = H.P[H.best], k = s.flag * 6; g.strokeStyle = C.gold; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - 32); g.stroke(); g.fillStyle = C.gold; g.beginPath(); g.moveTo(fx, fy - 32); g.quadraticCurveTo(fx + 8, fy - 34 - k, fx + 17, fy - 26 + k); g.quadraticCurveTo(fx + 8, fy - 22 + k * 0.6, fx, fy - 20); g.fill(); }
      /* the ball */
      g.fillStyle = glow(b.x, b.y, 46, [[0, al(hot, 0.75)], [1, al(warm, 0)]]); g.beginPath(); g.arc(b.x, b.y, 46, 0, 7); g.fill(); l = g.createRadialGradient(b.x - 4, b.y - 5, 1, b.x, b.y, H.R); l.addColorStop(0, '#fff'); l.addColorStop(0.55, hot); l.addColorStop(1, warm); g.fillStyle = l; g.beginPath(); g.arc(b.x, b.y, H.R, 0, 7); g.fill(); g.save(); g.translate(b.x, b.y); g.rotate(b.turn); g.strokeStyle = al(deep, 0.6); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-7.4, 0); g.bezierCurveTo(-2.4, 6, 2.4, -6, 7.4, 0); g.stroke(); g.restore();
      dates.forEach((t, i) => { const k = clamp(1 - Math.abs(s.x - i)); g.globalAlpha = dateGlow(i, s.x, H.step, H.n); text(t, H.X(i) - (i ? 0 : 6), h - 22, blend(C.faint, C.ink, k), 'center', k > 0.5 ? 'OnestSemi' : 'OnestMedium'); g.globalAlpha = 1; });
      g.restore(); };
    const A = (api.current = roller(H, {calm, at: H.last, paint, week: (i, own) => { cb.current.onWeek(i); el.setAttribute('aria-valuenow', String(i)); el.setAttribute('aria-valuetext', cb.current.says[i]); play('pluck', {rate: H.note(i), vol: own ? 0.8 : 0.35}); if (own) hx.tick(); }})); paint(); document.fonts?.ready.then(paint);
    /* a thumb that scrolls past does not play it: it wakes up when the finger goes sideways, rests on it or taps */
    let id: number | null = null, on = false, x0 = 0, y0 = 0, lx = 0, lt = 0, vx = 0, far = 0, tm = 0; const X = (e: PointerEvent) => ((e.clientX - el.getBoundingClientRect().left) * w) / (el.getBoundingClientRect().width || w), wake = () => { if (on || id === null) return; on = true; hx.tap(); A.down(x0); };
    const down = (e: PointerEvent) => { if (id !== null) return; id = e.pointerId; on = false; x0 = lx = X(e); y0 = e.clientY; lt = e.timeStamp; vx = far = 0; try { el.setPointerCapture(id); } catch {} if (e.pointerType === 'mouse') wake(); else tm = window.setTimeout(() => far < 4 && wake(), 70); };
    const move = (e: PointerEvent) => { if (e.pointerId !== id) return; const x = X(e), dx = Math.abs(x - x0), dy = Math.abs(e.clientY - y0); far = Math.max(far, dy); if (!on) { if (dx > 5 && dx > dy) wake(); else return; } const dt = Math.max(1, e.timeStamp - lt); vx = vx * 0.6 + ((x - lx) / dt) * 400; lx = x; lt = e.timeStamp; if (dx > 3 || far > 3) A.move(x); };
    const up = (e: PointerEvent) => { if (e.pointerId !== id) return; clearTimeout(tm); if (e.type === 'pointerup' && far < 7) wake(); if (on) A.up(e.timeStamp - lt > 90 ? 0 : vx); id = null; on = false; };
    const key = (e: KeyboardEvent) => { const k = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[e.key]; if (k) { e.preventDefault(); A.step(k); } };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('keydown', key); const back = () => paint(); document.addEventListener('visibilitychange', back); window.addEventListener('pageshow', back);
    return () => { A.stop(); cancelAnimationFrame(q); clearTimeout(tm); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('keydown', key); document.removeEventListener('visibilitychange', back); window.removeEventListener('pageshow', back); };
  }, [H, light, calm]);
  useEffect(() => { if (seen) api.current?.enter(); }, [seen]);
  return <div ref={box} role="slider" tabIndex={0} aria-label="Weight lifted, week by week" aria-valuemin={0} aria-valuemax={vals.length - 1} aria-valuenow={H.last} aria-valuetext={says[H.last]} style={{position: 'absolute', inset: 0, width: w, height: h, touchAction: 'pan-y', cursor: 'grab', userSelect: 'none', WebkitUserSelect: 'none', borderRadius: r}}><canvas aria-hidden style={{display: 'block', width: w, height: h, pointerEvents: 'none'}} /></div>;
});
