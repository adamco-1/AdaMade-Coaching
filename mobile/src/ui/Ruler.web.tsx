import React, {memo, useEffect, useRef} from 'react';
import {flushSync} from 'react-dom';
import {C} from '../theme';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {useCalm} from './kit';
import type {RulerP} from './Ruler';

/* A ruler that stands on the edge of the screen, like the scale of a doctor. Push it up for more, down for less, anywhere on its half of the screen.
   The marks near the needle swell like a sound wave, so your eye finds the number. It sleeps when nothing moves. */
const PX = 13, clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), f1 = (v: number) => +v.toFixed(2);
export const Ruler = memo(function Ruler(p: RulerP) {
  const box = useRef<HTMLDivElement>(null), P = useRef(p); P.current = p; const calm = useCalm(), api = useRef<{to: (v: number) => void; redraw: () => void} | null>(null), mine = useRef(p.value);
  useEffect(() => {
    const el = box.current!, cv = document.createElement('canvas'), g = cv.getContext('2d')!, d = Math.min(3, window.devicePixelRatio || 1), {w, h, cy, side} = P.current, W = Math.min(w, 128); cv.setAttribute('aria-hidden', 'true');
    cv.width = Math.round(W * d); cv.height = Math.round(h * d); cv.style.cssText = `position:absolute;top:0;${side}:0;width:${W}px;height:${h}px;pointer-events:none`; el.prepend(cv);
    const n = () => Math.round((P.current.max - P.current.min) / P.current.step), at = (v: number) => (v - P.current.min) / P.current.step, val = (i: number) => f1(P.current.min + i * P.current.step);
    const s = {x: at(P.current.value), v: 0, t: at(P.current.value)}; let raf = 0, last = 0, held = false, cur = Math.round(s.x), wake = calm ? 1 : 0, alive = 0, mute = false;
    /* the marks */
    const draw = () => {
      const {max, big, from, last: was} = P.current; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, h); if (side === 'right') { g.translate(W, 0); g.scale(-1, 1); } g.lineCap = 'round';
      const a = Math.max(0, Math.floor(s.x - cy / PX) - 1), b = Math.min(n(), Math.ceil(s.x + (h - cy) / PX) + 1);
      for (let i = a; i <= b; i++) { const y = cy + (i - s.x) * PX, u = (y - cy) / 44, sw = Math.exp(-u * u), v = val(i), m = Math.round(v / P.current.step) % big === 0, gold = from !== undefined && v >= from, edge = clamp(Math.min(y, h - y) / 70, 0, 1), L = ((m ? 24 : 13) + 24 * sw) * wake; if (edge <= 0 || v > max) continue;
        g.globalAlpha = edge * ((m ? 0.62 : 0.34) + 0.66 * sw * 0.8); g.strokeStyle = gold ? C.gold : sw > 0.5 ? C.acc : '#A79BA7'; g.lineWidth = m ? 2.4 : 1.8; g.beginPath(); g.moveTo(-3, y); g.lineTo(L, y); g.stroke();
        if (m) { g.save(); g.globalAlpha = edge * 0.95 * clamp((Math.abs(y - cy) - 26) / 22, 0, 1); g.fillStyle = gold ? C.gold : C.faint; g.font = '13px OnestMedium'; g.textBaseline = 'middle'; if (side === 'right') { g.scale(-1, 1); g.textAlign = 'right'; g.fillText(String(v), -L - 9, y + 0.5); } else { g.textAlign = 'left'; g.fillText(String(v), L + 9, y + 0.5); } g.restore(); }
        /* a small ring where you were last time */
        if (was === v) { g.globalAlpha = edge * wake * clamp((Math.abs(y - cy) - 30) / 14, 0, 1); g.strokeStyle = C.lamp; g.lineWidth = 2; g.beginPath(); g.arc(L + (m ? 40 : 10), y, 3.6, 0, 7); g.stroke(); } }
      /* the needle: a short line of light */
      g.globalAlpha = 1; const l = g.createLinearGradient(0, 0, 62, 0); l.addColorStop(0, C.lamp); l.addColorStop(1, 'rgba(255,217,190,.95)'); g.strokeStyle = l; g.lineWidth = 4; g.shadowColor = 'rgba(255,180,138,.55)'; g.shadowBlur = 16 * d; g.beginPath(); g.moveTo(-4, cy); g.lineTo(58 * wake, cy); g.stroke(); g.shadowBlur = 0;
    };
    const step = () => { if (mute) return; const i = clamp(Math.round(s.x), 0, n()); if (i === cur) return; const up = i > cur; cur = i; const v = val(i); mine.current = v; hx.tick(); play('tick', {rate: Math.round(v / P.current.step) % P.current.big ? (up ? 1.06 : 0.96) : 0.72, vol: 0.7}); el.setAttribute('aria-valuenow', String(v)); el.setAttribute('aria-valuetext', P.current.say(v)); P.current.onChange(v); };
    const loop = (t: number) => { const dt = Math.min(0.034, (t - last) / 1000 || 0.016); last = t; alive = 0; if (wake < 1) { wake = Math.min(1, wake + dt * 2.4); alive = 1; } if (!held && (Math.abs(s.x - s.t) > 0.002 || Math.abs(s.v) > 0.02)) { for (let i = 0, q = dt / 4; i < 4; i++) { s.v += (-190 * (s.x - s.t) - 26 * s.v) * q; s.x += s.v * q; } alive = 1; step(); } else if (!held) { s.x = s.t; s.v = 0; if (mute) { mute = false; cur = Math.round(s.x); } } draw(); raf = alive || held ? requestAnimationFrame(loop) : 0; }, run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const to = (i: number, v = 0) => { s.t = i; if (calm) { s.x = i; s.v = 0; step(); draw(); } else { s.v = v; run(); } };
    api.current = {to: v => { mute = true; to(at(v)); if (calm) { mute = false; cur = Math.round(s.x); } el.setAttribute('aria-valuenow', String(v)); el.setAttribute('aria-valuetext', P.current.say(v)); }, redraw: () => run()};
    /* finger down to finger up: one to one, then it keeps its speed and lands on a mark */
    let id: number | null = null, y0 = 0, x0 = 0, ly = 0, lt = 0, vy = 0, far = 0, t0 = 0, moving = false; const down = (e: PointerEvent) => { if (id !== null || (e.pointerType === 'mouse' && e.button)) return; id = e.pointerId; try { el.setPointerCapture(id); } catch {} y0 = ly = e.clientY; lt = e.timeStamp; vy = far = 0; x0 = s.x; t0 = s.t; moving = Math.abs(s.x - s.t) > 0.05; held = true; if (mute) { mute = false; cur = Math.round(s.x); } run(); };
    const move = (e: PointerEvent) => { if (e.pointerId !== id) return; const dt = Math.max(1, e.timeStamp - lt); vy = vy * 0.6 + ((e.clientY - ly) / dt) * 400; ly = e.clientY; lt = e.timeStamp; far = Math.max(far, Math.abs(ly - y0)); if (far < 4) return; const v = x0 - (ly - y0) / PX, N = n(); s.x = v < 0 ? v * 0.3 : v > N ? N + (v - N) * 0.3 : v; step(); };
    /* is the finger on the large number, not on the marks? */
    const onNum = (e: MouseEvent) => { const r = el.getBoundingClientRect(); return Math.abs(e.clientY - r.top - cy) < 38 && (side === 'left' ? e.clientX - r.left : r.right - e.clientX) > 62; };
    const up = (e: PointerEvent) => { if (e.pointerId !== id) return; id = null; held = false; if (e.timeStamp - lt > 90) vy = 0; if (far < 4) { if (moving && !onNum(e)) to(clamp(Math.round(s.x), 0, n())); else { s.t = t0; run(); } return; } const k = clamp(-vy / PX, -110, 110); to(clamp(Math.round(s.x + k * (n() > 120 ? 0.15 : 0.06)), 0, n()), k * (n() > 120 ? 1 : 0.5)); };
    /* a tap on the number opens the keyboard, a tap on a mark goes to that mark. A click, because an iPhone opens its keyboard for nothing else */
    const click = (e: MouseEvent) => { if (far >= 4 || (moving && !onNum(e))) return; const y = e.clientY - el.getBoundingClientRect().top - cy; if (Math.abs(y) < 38) { if (P.current.onType) flushSync(() => P.current.onType!()); } else to(clamp(Math.round(s.x + y / PX), 0, n())); };
    const key = (e: KeyboardEvent) => { const q = ({ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: P.current.big, PageDown: -P.current.big} as Record<string, number>)[e.key]; if (e.key === 'Enter' && P.current.onType) { e.preventDefault(); flushSync(() => P.current.onType!()); return; } if (!q) return; e.preventDefault(); mute = false; to(clamp(Math.round(s.t) + q, 0, n())); };
    let acc = 0; const wheel = (e: WheelEvent) => { e.preventDefault(); acc += e.deltaY; const q = Math.trunc(acc / 24); if (q) { acc -= q * 24; mute = false; to(clamp(Math.round(s.t) + q, 0, n())); } };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('click', click); el.addEventListener('keydown', key); el.addEventListener('wheel', wheel, {passive: false}); draw(); run();
    return () => { cancelAnimationFrame(raf); api.current = null; cv.remove(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); el.removeEventListener('click', click); el.removeEventListener('keydown', key); el.removeEventListener('wheel', wheel); };
  }, [p.w, p.h, p.cy, p.side, calm, p.step, p.min, p.max]);
  /* a value from outside (last time, or typed) runs the ruler to its place */
  useEffect(() => { if (p.value !== mine.current) { mine.current = p.value; api.current?.to(p.value); } }, [p.value]);
  useEffect(() => { api.current?.redraw(); }, [p.from, p.last]);
  return <div ref={box} role="slider" tabIndex={0} data-ruler={p.label} aria-label={p.label} aria-orientation="vertical" aria-valuemin={p.min} aria-valuemax={p.max} aria-valuenow={p.value} aria-valuetext={p.say(p.value)} className="lens-pad" style={{position: 'relative', width: p.w, height: p.h, touchAction: 'none', cursor: 'ns-resize', borderRadius: 28}} />;
});
