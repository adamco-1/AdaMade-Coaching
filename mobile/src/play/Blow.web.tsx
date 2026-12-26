import React, {useRef} from 'react';
import {hx} from '../lib/haptics';
import {Voice, play} from '../lib/sound';
import type {BlowP} from './Blow';
import {Stage, full} from './Stage.web';
import {Scope, clamp, st} from './kit';

type L = {ch: string; x: number; y: number; x0: number; y0: number; vx: number; vy: number; r: number; vr: number; k: number; a: number; go: boolean; t: number; i: number};
/* The words are real letters. Hold to breathe in, and they lean in with you. Let go, and your breath blows them off the page, the right side first */
export function Blow({t, w, h, gone}: BlowP) {
  const box = useRef<HTMLButtonElement>(null);
  const make = (c: Scope, el: HTMLDivElement) => {
    const pad = box.current!, cx = w / 2, cy = h - 78, FS = h < 380 ? 25 : 29, LH = Math.round(FS * 1.45); let p = 0, dn = false, run: (() => void) | null = null, fly: (() => void) | null = null, S: L[] = [], left = 0, over = false, voice: Voice | null = null, clock = 0;
    const P = c.canvas(el.querySelector('canvas')!, g => { g.textAlign = 'center'; g.font = `${FS}px Hand`; g.fillStyle = '#FFD9BE'; for (const l of S) { if (l.a <= 0) continue; g.globalAlpha = l.a; g.save(); g.translate(l.x, l.y - 8); g.rotate(l.r); g.scale(l.k, l.k); g.fillText(l.ch, 0, 8); g.restore(); } g.globalAlpha = 1;
      if (over) g.globalAlpha = clamp(1 - bye.x); const r = 24 + 22 * st(0, 1, p), q = g.createRadialGradient(cx, cy, 0, cx, cy, r); q.addColorStop(0, `rgba(255,240,220,${0.2 + p * 0.6})`); q.addColorStop(1, `rgba(255,170,140,${0.1 + p * 0.3})`); g.fillStyle = q; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      g.lineWidth = 2; g.strokeStyle = 'rgba(255,232,224,.2)'; g.beginPath(); g.arc(cx, cy, 52, 0, 7); g.stroke(); if (p > 0) { g.strokeStyle = '#FFD3B4'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, 52, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.stroke(); } g.globalAlpha = 1; });
    const bye = c.spring(0, P.paint, {k: 90, d: 20});
    /* the letters stand where the hand wrote them */
    const lay = () => { if (left !== S.length) return; const g = P.g; g.font = `${FS}px Hand`; S = []; const rows: string[] = []; let line = ''; for (const q of t.trim().split(/\s+/)) { const n = line ? line + ' ' + q : q; if (g.measureText(n).width > w - 56 && line) { rows.push(line); line = q; } else line = n; } rows.push(line);
      rows.slice(0, Math.max(2, Math.floor((h - 150) / LH))).forEach((r, j) => { const k = Math.min(1, (w - 56) / g.measureText(r).width); for (let i = 0; i < r.length; i++) if (r[i] !== ' ') { const x = 28 + (k * (g.measureText(r.slice(0, i)).width + g.measureText(r.slice(0, i + 1)).width)) / 2, y = FS + 6 + j * LH + Math.sin(i * 0.9 + j) * 1.5; S.push({ch: r[i], x, y, x0: x, y0: y, vx: 0, vy: 0, r: 0, vr: 0, k: 1, a: 1, go: false, t: 0, i: S.length}); } }); left = S.length; P.paint(); }; lay(); document.fonts?.load(`${FS}px Hand`).then(() => !c.dead && lay()).catch(() => {});
    const end = () => { if (over) return; over = true; pad.disabled = true; bye.to(1); c.after(c.calm ? 300 : 700, gone); };
    const step = (dt: number) => { let on = false; for (const l of S) if (l.go && l.a > 0) { on = true; l.t += dt; const u = Math.sin(l.y * 0.021 + l.t * 3.1 + l.i) + Math.sin(l.x * 0.017 - l.t * 2.3); l.vx += (520 - l.vx * 0.9) * dt * 1.7; l.vy += (-150 + u * 330 - l.vy * 1.3) * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.vr += u * 9 * dt; l.r += l.vr * dt; l.k = Math.max(0.35, l.k - dt * 0.28); if (l.x > w * 0.62) l.a -= dt * 1.5; if (l.x > w + 30) l.a = 0; } P.paint(); if (!on) { fly?.(); fly = null; if (!left) end(); } };
    const free = (l: L) => { if (l.go) return; l.go = true; left--; if (c.calm) { l.a = 0; P.paint(); if (!left) end(); return; } l.vx = 40; l.vy = -20; if (!fly) fly = c.tick(step); if (left > 0 && left <= S.length * 0.14) S.filter(q => !q.go).forEach((q, i) => c.after(120 + i * 60, () => free(q))); };
    const blow = (pw: number) => { const n = pw > 0.72 ? S.length : Math.round(S.length * pw * 0.9); S.filter(l => !l.go).sort((a, b) => b.x0 - a.x0 + (a.y0 - b.y0) * 0.4).slice(0, n).forEach((l, i) => c.after(i * 13, () => free(l))); };
    const go = () => { if (run) return; run = c.tick(dt => { const q = p; clock += dt; p = clamp(p + (dn ? dt / 3.2 : -dt / 0.5)); if (!c.calm) for (const l of S) if (!l.go) { l.x = l.x0 + (cx - l.x0) * p * 0.09 + Math.sin(clock * 16 + l.i) * p * 0.8; l.y = l.y0 + (cy - 26 - l.y0) * p * 0.07; l.r = Math.sin(l.i * 2.1) * p * 0.22; l.k = 1 - p * 0.08; } if (dn && Math.floor(p * 10) !== Math.floor(q * 10)) hx.swell(p); P.paint(); if (!dn && p <= 0) { run?.(); run = null; } }); };
    const down = () => { if (over || dn) return; dn = true; hx.soft(); voice = play('in'); go(); }, up = () => { if (!dn) return; dn = false; voice?.stop(200); if (p > 0.12) { play('out', {vol: 0.5 + p * 0.5}); if (p > 0.72) hx.firm(); blow(p); } };
    c.on(pad, 'pointerdown', (e: PointerEvent) => { try { pad.setPointerCapture(e.pointerId); } catch {} down(); }); for (const e of ['pointerup', 'pointercancel']) c.on(pad, e, up); c.on(pad, 'contextmenu', e => e.preventDefault());
    c.on(pad, 'keydown', (e: KeyboardEvent) => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) down(); }); c.on(pad, 'keyup', up); c.on(pad, 'blur', up); /* a screen reader sends a click and no touch */ c.on(pad, 'click', (e: MouseEvent) => { if (e.detail === 0 && !dn && p <= 0 && left) blow(1); }); c.end(() => voice?.stop(200)); return null;
  };
  return <button ref={box} aria-label={`${t}. Hold to breathe in, let go to blow it away`} style={{display: 'block', padding: 0, border: 0, background: 'none', touchAction: 'none', cursor: 'pointer', WebkitTouchCallout: 'none', outline: 'none', color: 'inherit'} as React.CSSProperties}><Stage w={w} h={h} make={make} k={t}><canvas aria-hidden style={{...full, pointerEvents: 'none'}} /></Stage></button>;
}
