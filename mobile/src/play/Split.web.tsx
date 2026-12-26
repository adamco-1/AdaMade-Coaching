import React, {useEffect, useRef} from 'react';
import {C} from '../theme';
import {Stage, bare, full} from './Stage.web';
import {Scope, clamp, pill, put, rgb, st} from './kit';
import {SplitP, useSplit} from './useSplit';

const H = 56, cut = 0.6;
/* The button stretches, gets thin in the middle and snaps into two. When the way back closes, or you take it, the halves melt together again */
export function Split(p: SplitP) {
  const {k, plus, minus} = useSplit(p), {w} = p, api = useRef<{go: (k: number) => void; press: (s: number, on: boolean) => void} | null>(null), one = useRef(k), L = useRef<HTMLButtonElement>(null), R = useRef<HTMLButtonElement>(null); if (k) one.current = k;
  const make = (c: Scope, box: HTMLDivElement) => {
    const E = 14 /* room to stretch */, cv = box.querySelector('canvas')!, W = w, pr = [0, 0]; let was = 0, sum = p.n;
    const P = c.canvas(cv, g => { g.translate(E, 0); const q = s.x, k = clamp(q), A = clamp(a.x), gap = 10 * q, sp = W * cut, z = st(0.02, 0.55, k), snap = clamp((q - 0.55) / 0.2), len = sp - gap / 2, rx = sp + gap / 2, ext = clamp((q - k) * 90, -8, 8), left = rgb(C.panel3, C.btn, st(0, 0.5, A)), right = rgb(C.panel3, '#33283A', k), cy = H / 2;
      const sink = (i: number, x: number, bw: number, f: () => void) => { g.save(); const m = 1 - 0.02 * pr[i]; g.translate(x + bw / 2, cy); g.scale(m, m); g.translate(-x - bw / 2, -cy); f(); g.restore(); };
      if (k < 0.02) sink(0, 0, W, () => { g.fillStyle = left; pill(g, 0, 0, W, H); g.fill(); });
      else { sink(0, 0, len, () => { g.fillStyle = left; pill(g, -ext, 0, len + ext, H); g.fill(); }); sink(1, rx, W - rx, () => { g.fillStyle = right; pill(g, rx, 0, W - rx + ext, H); g.fill(); });
        /* the neck between them gets thinner until it breaks */
        const n = (H / 2) * (1 - z) * (1 - snap); if (n > 0.6) { const f = H / 2 + 2, l = g.createLinearGradient(sp - f, 0, sp + f, 0); l.addColorStop(0.3, left); l.addColorStop(0.7, right); g.fillStyle = l; g.beginPath(); g.moveTo(sp - f, 0); g.bezierCurveTo(sp - f * 0.35, 0, sp - f * 0.35, cy - n, sp, cy - n); g.bezierCurveTo(sp + f * 0.35, cy - n, sp + f * 0.35, 0, sp + f, 0); g.lineTo(sp + f, H); g.bezierCurveTo(sp + f * 0.35, H, sp + f * 0.35, cy + n, sp, cy + n); g.bezierCurveTo(sp - f * 0.35, cy + n, sp - f * 0.35, H, sp - f, H); g.fill(); } }
      const y = cy + 5.6, no = 1 - A * 2.2; put(g, p.t, 24, y, 16, {al: 'left', a: no, c: C.ink}); put(g, `+${p.n} g`, W - 24, y, 16, {al: 'right', a: no, ff: 'OnestMedium', c: C.soft});
      const yes = A * 2 - 1, t = `Added ${sum} g`; if (yes > 0) { g.font = '16px OnestSemi'; const tw = g.measureText(t).width, x = len / 2 + 13; put(g, t, x, y, 16, {a: yes, c: C.night}); put(g, 'Undo', rx + (W - rx) / 2, y, 16, {a: yes, c: C.ink});
        const u = clamp(A * 2 - 0.9), X = x - tw / 2 - 19, m = Math.min(1, u * 2.4), b = clamp((u - 0.4) / 0.6); if (u > 0) { g.strokeStyle = C.night; g.lineWidth = 2.6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(X - 6, cy); g.lineTo(X - 6 + 4.5 * m, cy + 4.5 * m); if (b > 0) g.lineTo(X - 1.5 + 8.5 * b, cy + 4.5 - 10 * b); g.stroke(); } } }, w + E * 2);
    const s = c.spring(0, P.paint, {k: 120, d: 14}), a = c.spring(0, P.paint, {k: 200, d: 26}), Z = [0, 1].map(i => c.spring(0, v => { pr[i] = v; P.paint(); }, {k: 420, d: 24}));
    c.on(window, 'pointerup', () => Z.forEach(z => z.t && z.to(0))); c.on(window, 'pointercancel', () => Z.forEach(z => z.t && z.to(0)));
    return {go(k: number) { if (k) sum = k * p.n; if (!!k !== !!was) { s.to(k ? 1 : 0, k ? 5 : -3); a.to(k ? 1 : 0); } else P.paint(); was = k; }, press(i: number, on: boolean) { if (on) Z[i].set(1); }};
  };
  useEffect(() => { api.current?.go(k); }, [k]);
  /* the button under your finger goes away when the halves melt, so the keyboard goes back to the whole one */
  useEffect(() => { if (!k && document.activeElement === R.current) L.current?.focus({preventScroll: true}); }, [k]);
  return <Stage w={w} h={H} make={(c, b) => { const m = make(c, b); if (k) m.go(k); return m; }} api={api}>
    <canvas aria-hidden style={{...full, left: -14, width: w + 28, pointerEvents: 'none'}} />
    <button ref={L} aria-label={k ? `Added ${k * p.n} grams. Add another` : `Add ${p.t}, ${p.n} grams`} onPointerDown={() => api.current?.press(0, true)} onClick={plus} style={{...bare, left: 0, top: 0, height: H, width: k ? w * cut - 5 : w}} />
    <button ref={R} aria-label={`Undo, ${p.t}`} onPointerDown={() => api.current?.press(1, true)} onClick={minus} style={{...bare, left: w * cut + 5, top: 0, height: H, width: w * (1 - cut) - 5, display: k ? 'block' : 'none'}} />
  </Stage>;
}
