import React, {useEffect, useRef} from 'react';
import {View} from 'react-native';
import type {SharedValue} from 'react-native-reanimated';
import {Shape, TINT, points} from '../lib/particles';
import {useCalm} from './kit';
/* Particle object, web: one canvas. `phase` 0 scattered, 1 formed, 2 burst. */
export function Cloud({shape, size, phase = 1, n = 1500, spin = 1, cols = TINT, sv, sway = 0.8}: {shape: Shape; size: number; phase?: 0 | 1 | 2; n?: number; spin?: number; cols?: readonly string[]; sv?: SharedValue<number>; sway?: number}) {
  const box = useRef<any>(null), st = useRef({shape, phase, cols, f: phase === 1 ? 0 : 0, burst: 0, mix: 1, from: points(shape, n), to: points(shape, n)}), calm = useCalm();
  useEffect(() => { const s = st.current; if (s.shape !== shape) { s.from = s.to; s.to = points(shape, n); s.mix = 0; s.shape = shape; } }, [shape]);
  useEffect(() => { st.current.phase = phase; st.current.cols = cols; }, [phase, cols]);
  useEffect(() => {
    const el = box.current as HTMLElement, cv = document.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1); if (!el) return;
    const Z = size * 1.9, off = (Z - size) / 2; /* room for the burst */ cv.width = cv.height = Z * dpr; cv.style.cssText = `position:absolute;left:${-off}px;top:${-off}px;width:${Z}px;height:${Z}px;display:block;pointer-events:none`; el.appendChild(cv);
    const c = cv.getContext('2d')!; let raf = 0, last = performance.now(), ph = 0, a = 0.5; const R = size * 0.42;
    const rnd = Array.from({length: n}, (_, i) => { const q = Math.sin(i * 12.9898) * 43758.5453, w = Math.sin(i * 78.233) * 12543.123, e = Math.sin(i * 39.42) * 7543.77; return [q - Math.floor(q) - 0.5, w - Math.floor(w) - 0.5, e - Math.floor(e) - 0.5]; });
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw); if (cv.offsetParent === null) { last = t; return; }
      const s = st.current, dt = Math.min(50, t - last) / 1000; last = t; ph += dt * 0.7 * spin * (calm ? 0 : 1); a = Math.sin(ph) * sway + 0.1; const br = sv ? 0.62 + sv.value * 0.5 : 1, K = R * 1.75 * br, T = s.cols;
      s.f += ((s.phase >= 1 ? 1 : 0) - s.f) * Math.min(1, dt * 3.2); s.burst += ((s.phase === 2 ? 1 : 0) - s.burst) * Math.min(1, dt * (s.phase === 2 ? 2.6 : 6)); s.mix = Math.min(1, s.mix + dt * 0.9); if (calm) { s.f = s.phase >= 1 ? 1 : 0; s.mix = 1; }
      const m = 1 - (1 - s.mix) ** 3, ca = Math.cos(a), sa = Math.sin(a), tilt = -0.35, ct = Math.cos(tilt), stt = Math.sin(tilt);
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, Z, Z); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const p = s.from[i], q = s.to[i], w = rnd[i], wob = Math.sin(t / 900 + i) * 0.012, sc = (1 - s.f) * 1.7, b = 1 + s.burst * (0.7 + Math.abs(w[0]) * 3.4);
        const x0 = (p[0] + (q[0] - p[0]) * m + w[0] * sc + wob) * b, y0 = (p[1] + (q[1] - p[1]) * m + w[1] * sc) * b, z0 = (p[2] + (q[2] - p[2]) * m + w[2] * sc) * b;
        const x1 = x0 * ca + z0 * sa, z1 = -x0 * sa + z0 * ca, y1 = y0 * ct - x1 * stt * 0.5, x2 = x1 * ct + y0 * stt * 0.5, d = 1 / (1.9 - z1 * 0.7);
        const al = Math.max(0, (0.25 + (z1 + 0.8) * 0.45) * (0.25 + s.f * 0.75) * (1 - s.burst)); if (al < 0.02) continue;
        c.globalAlpha = Math.min(1, al); c.fillStyle = T[Math.min(5, Math.max(0, Math.floor((q[0] + 0.85) * 2.9 + (w[2] > 0.42 ? 2 : 0))))];
        const r = (0.55 + (z1 + 0.9) * 0.65) * (size / 300); const e = Math.max(0.7, r * 1.8); c.fillRect(Z / 2 + x2 * K * d - e / 2, Z / 2 + y1 * K * d - e / 2, e, e);
      }
    };
    raf = requestAnimationFrame(draw); return () => { cancelAnimationFrame(raf); cv.remove(); };
  }, [size]);
  return <View ref={box} style={{width: size, height: size, pointerEvents: 'none'}} />;
}
