import React, {useEffect, useRef} from 'react';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {clock} from '../lib/stats';
import {Stage, full} from './Stage.web';
import {Scope, clamp, mix} from './kit';
import type {ThreadP} from './Thread';

const H = 64;
/* Pause, and the line crumples up like a loose thread. Play pulls it smooth again. You can drag it to another place in the sound */
export function Thread(p: ThreadP) {
  const api = useRef<{on: (v: boolean) => void; at: () => void} | null>(null), now = useRef(p), box = useRef<HTMLDivElement>(null); now.current = p; const say = `${clock(p.t)} of ${Math.round(p.len / 60)} minutes`;
  const make = (c: Scope, el: HTMLDivElement) => {
    const x0 = 9, x1 = c.w - 9, y = H / 2, pad = box.current!, X = (t: number) => mix(x0, x1, t / now.current.len); let amp = 0, ph = 0, move: (() => void) | null = null, held: number | null = null;
    const P = c.canvas(el.querySelector('canvas')!, g => { const t = held ?? now.current.t, xe = X(t), k = q.x, fold = clamp(k, -0.15, 1.2), z = Math.min(92, x1 - x0), sx = clamp(xe - z, x0, x1 - z), uh = clamp((xe - sx) / z), pts: [number, number][] = [[x0, y], [sx, y]]; let head = 1;
      /* the part near the ball folds up. Early in the sound the tangle also holds a piece that has not been played */
      for (let i = 0; i <= 120; i++) { const u = i / 120, e = Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.5), am = 21 * fold * e * (0.72 + 0.28 * Math.sin(u * 17 + 1)) * (1 - 0.6 * clamp((u - 0.9) / 0.1) * (uh < 0.98 ? 1 : 0)), th = u * Math.PI * 9.5; pts.push([sx + z * u * (1 - 0.42 * fold) + Math.cos(th + 0.6) * am * 0.5 * fold, y + Math.sin(th) * am + Math.sin(u * 13 - ph) * amp * Math.sin(u * Math.PI)]); if (u <= uh) head = pts.length - 1; }
      const [hx0, hy] = pts[head], path = (a: number, b: number) => { g.beginPath(); for (let i = a; i <= b; i++) i === a ? g.moveTo(pts[i][0], pts[i][1]) : g.lineTo(pts[i][0], pts[i][1]); }; g.lineCap = g.lineJoin = 'round';
      g.strokeStyle = 'rgba(255,232,224,.16)'; g.lineWidth = 5; path(head, pts.length - 1); const [ex] = pts[pts.length - 1]; if (x1 - ex > 2) { g.quadraticCurveTo(ex + 6, y, ex + 14, y); g.lineTo(x1, y); } g.stroke();
      const l = g.createLinearGradient(x0, 0, x1, 0); l.addColorStop(0, '#B79BF0'); l.addColorStop(0.55, '#FF9FB4'); l.addColorStop(1, '#FFD3B4'); g.strokeStyle = l; const dim = 1 - 0.32 * clamp(k);
      if (head > 1 || xe - x0 > 1) { g.globalAlpha = 0.16 * (1 - clamp(k)); g.lineWidth = 15; path(0, head); g.stroke(); g.globalAlpha = dim; g.lineWidth = 5; path(0, head); g.stroke(); g.globalAlpha = 1; }
      g.fillStyle = '#FFF0DC'; g.beginPath(); g.arc(hx0, hy, 6.5, 0, 7); g.fill(); });
    const q = c.spring(now.current.on || !now.current.t ? 0 : 1, P.paint, {k: 120, d: 15}); let on = now.current.on;
    const shake = () => { if (c.calm || move) return; move = c.tick(dt => { ph += dt * 16; amp *= Math.exp(-2.6 * dt); if (amp < 0.05) { amp = 0; move?.(); move = null; } P.paint(); }); };
    let t0 = 0, was = 0; const put = (t: number) => { held = clamp(t, 0, now.current.len - 1); if (Math.floor(held / 20) !== was) { was = Math.floor(held / 20); hx.tick(); play('tick', {rate: 0.8, vol: 0.6}); } P.paint(); };
    c.drag(pad, {side: true, start: x => { t0 = now.current.t; was = Math.floor(t0 / 20); hx.tap(); if (Math.abs(x - X(t0)) > 44) put((t0 = ((x - x0) / (x1 - x0)) * now.current.len)); }, move: dx => put(t0 + (dx / (x1 - x0)) * now.current.len), tap: x => { const t = clamp(((x - x0) / (x1 - x0)) * now.current.len, 0, now.current.len - 1); held = null; now.current.seek(t); hx.tap(); }, end: () => { if (held !== null) { now.current.seek(held); held = null; } }});
    c.key(pad, k => k && now.current.seek(clamp(now.current.t + k * 15, 0, now.current.len - 1)));
    return {on(v: boolean) { if (v === on) return; on = v; if (v) { q.to(0, -4); amp = 9; ph = 0; shake(); play('whoosh', {vol: 0.4, rate: 1.5}); } else if (now.current.t > 0) { q.to(1, 5); for (let i = 0; i < 5; i++) c.after(i * 38, () => play('tick', {rate: 1.1 - i * 0.09, vol: 0.45})); } else q.to(0); }, at: () => { if (!now.current.t && !now.current.on && q.t) q.to(0); P.paint(); }};
  };
  useEffect(() => { api.current?.on(p.on); }, [p.on]); useEffect(() => { api.current?.at(); }, [p.t]);
  return <div ref={box} role="slider" tabIndex={0} aria-label="Place in the sound" aria-valuemin={0} aria-valuemax={p.len} aria-valuenow={Math.round(p.t)} aria-valuetext={say} style={{touchAction: 'pan-y', cursor: 'grab', borderRadius: 24}}><Stage w={p.w} h={H} make={make} api={api}><canvas aria-hidden style={{...full, pointerEvents: 'none'}} /></Stage></div>;
}
