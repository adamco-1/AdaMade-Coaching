import React, {useEffect, useRef} from 'react';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {Stage, full} from './Stage.web';
import {Scope, clamp} from './kit';
import {PIC} from './pics';

export const DUST = 140;
const N = 520;
type P = {x: number; y: number; vx: number; vy: number; tx: number; ty: number; r: number; d: number};
let memo: Record<string, [number, number][]> = {}, last: {x: number; y: number}[] | null = null; /* the dust stays in the air between two questions */
/* the same number of points on every picture, one behind the other on its lines */
const points = (k: string) => (memo[k] ||= (() => { const L = PIC[k].split(/(?=M)/).map(d => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); return p; }), len = L.map(p => p.getTotalLength()), all = len.reduce((a, b) => a + b, 0); return Array.from({length: N}, (_, i) => { let s = (i / (N - 1)) * all, j = 0; while (j < L.length - 1 && s > len[j]) { s -= len[j]; j++; } const q = L[j].getPointAtLength(Math.min(s, len[j])); return [q.x, q.y] as [number, number]; }); })());
/* The picture is made of small points of light. For each answer they lift like dust and land as the next picture */
export function Dust({w, h, pic, n}: {w: number; h: number; pic: string; n: number}) {
  const api = useRef<{to: (k: string, n: number) => void} | null>(null), first = useRef(pic);
  const make = (c: Scope, el: HTMLDivElement) => {
    const k = Math.min(w / 300, 1.16, (h - 12) / 160), ox = (w - 300 * k) / 2, oy = h - 6 - 176 * k; let run: (() => void) | null = null, cur = '';
    const D: P[] = Array.from({length: N}, (_, i) => ({x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, r: 0.8 + ((i * 37) % 10) / 9, d: ((i * 53) % 100) / 100}));
    const S = c.canvas(el.querySelector('canvas')!, g => { const l = g.createLinearGradient(0, 0, w, 0); l.addColorStop(0, '#B79BF0'); l.addColorStop(0.4, '#FF9FB4'); l.addColorStop(1, '#FFD3B4'); g.fillStyle = l; for (const p of D) { const e = clamp(Math.min(p.x, w - p.x) / 36); if (e <= 0) continue; g.globalAlpha = (0.5 + 0.5 * p.d) * e; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); } g.globalAlpha = 1; });
    const aim = (q: string) => points(q).forEach(([x, y], i) => { const p = D[i], a = i * 2.4; p.tx = ox + x * k + Math.cos(a) * p.d * 2; p.ty = oy + y * k + Math.sin(a) * p.d * 2; }), land = () => { D.forEach(p => { p.x = p.tx; p.y = p.ty; p.vx = p.vy = 0; }); S.paint(); };
    const to = (q: string, n: number, quiet = false) => { if (q === cur) return; cur = q; aim(q); run?.(); run = null; if (c.calm) { land(); return; }
      D.forEach((p, j) => { const a = j * 1.7; p.vx += Math.cos(a) * 120 * p.d; p.vy += Math.sin(a) * 120 * p.d - 70; }); let T = 0; if (!quiet) { play('whoosh', {vol: 0.3, rate: 1.3}); c.after(560, () => { play('pluck', {rate: [0.84, 1, 1.122, 1.335][n] || 1, vol: 0.45}); hx.tick(); }); }
      run = c.tick(dt => { T += dt; let far = 0; for (const p of D) { const g = clamp((T - p.d * 0.16) * 3.6), z = 9 * (1 - Math.min(1, T * 1.3)), dx = p.tx - p.x, dy = p.ty - p.y; p.vx += (dx * 92 * g - dy * z - p.vx * 12) * dt; p.vy += (dy * 92 * g + dx * z - p.vy * 12) * dt; p.x += p.vx * dt; p.y += p.vy * dt; far = Math.max(far, Math.abs(dx) + Math.abs(dy)); } S.paint(); if (T > 0.8 && far < 0.3) { run?.(); run = null; } }); };
    /* it starts where the last question left it, or it comes together out of the dark */
    if (last) D.forEach((p, i) => { p.x = last![i].x + w / 2; p.y = last![i].y + h; }); else D.forEach((p, i) => { p.x = w / 2 + Math.cos(i * 2.4) * (60 + 150 * p.d); p.y = h * 0.6 + Math.sin(i * 2.4) * 70 * p.d; }); to(first.current, 0, true);
    c.end(() => { last = D.map(p => ({x: p.x - w / 2, y: p.y - h})); }); return {to};
  };
  useEffect(() => { api.current?.to(pic, n); }, [pic]); first.current = pic;
  return <Stage w={w} h={h} make={make} api={api}><canvas aria-hidden style={{...full, pointerEvents: 'none'}} /></Stage>;
}
