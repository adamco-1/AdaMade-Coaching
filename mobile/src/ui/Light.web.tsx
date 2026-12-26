import React, {memo, useEffect, useRef} from 'react';
import {View} from 'react-native';
import type {SharedValue} from 'react-native-reanimated';
import {LIGHTS, MEAN, Ramp, Tone} from '../theme';
import {useApp} from '../lib/store';
import {useCalm, useFrame} from './kit';

export type From = 'top' | 'bottom' | 'full';
const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lut = (r: Ramp) => { const c = r.map(rgb), o = new Float32Array(768); for (let i = 0; i < 256; i++) { const u = (i / 255) * 4, a = Math.min(3, Math.floor(u)), f = u - a, q = f * f * (3 - 2 * f); for (let k = 0; k < 3; k++) o[i * 3 + k] = c[a][k] + (c[a + 1][k] - c[a][k]) * q; } return o; };
export const rampOf = (t: Tone, mine: keyof typeof LIGHTS): Ramp => (t === 'todo' ? LIGHTS[mine].ramp : t in MEAN ? MEAN[t as 'done'] : LIGHTS[t as 'dusk'].ramp);

/* One pool of light. Three slow blobs make a height map, and the map is coloured like heat, from black to its hottest point.
   Drawn 56 pixels wide and stretched, so it costs almost nothing. It swells and settles at breathing pace: four in, six out. */
export const Light = memo(function Light({tone = 'todo', h, from = 'top', power = 1, sv, quick}: {tone?: Tone; h?: number; from?: From; power?: number; sv?: SharedValue<number>; quick?: boolean}) {
  const f = useFrame(), H = h || f.h * 0.6, box = useRef<any>(null), calm = useCalm(), mine = useApp(s => s.light), P = useRef({power, from, ramp: lut(rampOf(tone, mine)), sv, quick, calm});
  P.current = {power, from, ramp: P.current.ramp, sv, quick, calm};
  useEffect(() => { P.current.ramp = lut(rampOf(tone, mine)); }, [tone, mine]);
  useEffect(() => {
    const el = box.current as HTMLElement; if (!el) return; const cv = document.createElement('canvas'), W = 56, Q = Math.max(20, Math.round((W * H) / f.w)); cv.width = W; cv.height = Q; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; el.prepend(cv);
    const g = cv.getContext('2d')!, im = g.createImageData(W, Q), D = im.data, cur = Float32Array.from(P.current.ramp), s = {t: from === 'top' ? 1 : 0, b: from === 'bottom' ? 1 : 0, f: from === 'full' ? 1 : 0, p: 0}, ex = [0, 1, 2].map(() => new Float32Array(W)), et = [0, 1, 2].map(() => new Float32Array(Q)), eb = [0, 1, 2].map(() => new Float32Array(Q)), fl = new Float32Array(Q);
    for (let i = 3; i < D.length; i += 4) D[i] = 255; let raf = 0, last = 0, t0 = performance.now() - Math.random() * 9000, still = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw); if (now - last < 30 || cv.offsetParent === null) return; const dt = Math.min(0.1, (now - last) / 1000); last = now;
      const q = P.current, k = Math.min(1, dt * (q.quick ? 4.6 : 2.6)), t = q.calm ? 0 : (now - t0) / 1000; let mv = 0;
      const go = (a: 't' | 'b' | 'f' | 'p', to: number) => { const d = to - s[a]; s[a] += d * k; mv += Math.abs(d); }; go('t', +(q.from === 'top')); go('b', +(q.from === 'bottom')); go('f', +(q.from === 'full')); go('p', q.power);
      for (let i = 0; i < 768; i++) { const d = q.ramp[i] - cur[i]; cur[i] += d * k; mv += Math.abs(d) / 255; }
      if (q.calm) { if (mv < 0.02 && still > 3) return; still = mv < 0.02 ? still + 1 : 0; }
      const cyc = (t % 10) / 10, br = q.sv ? q.sv.value : cyc < 0.4 ? 0.5 - 0.5 * Math.cos((cyc / 0.4) * Math.PI) : 0.5 + 0.5 * Math.cos(((cyc - 0.4) / 0.6) * Math.PI), sw = q.sv ? 0.74 + br * 0.5 : 0.94 + br * 0.1;
      const B = [[0.5 + 0.2 * Math.sin(t * 0.19), 0.48 * sw, -0.24 + 0.04 * Math.sin(t * 0.13), 0.5 * sw, 1.0], [0.2 + 0.16 * Math.sin(t * 0.11 + 2), 0.36 * sw, -0.08 + 0.05 * Math.cos(t * 0.17), 0.34 * sw, 0.42], [0.84 + 0.14 * Math.cos(t * 0.14 + 1), 0.34 * sw, -0.06 + 0.05 * Math.sin(t * 0.21), 0.38 * sw, 0.4]];
      for (let n = 0; n < 3; n++) { const [cx, sx, cy, sy, a] = B[n]; for (let x = 0; x < W; x++) { const d = (x / (W - 1) - cx) / sx; ex[n][x] = Math.exp(-d * d) * a; } for (let y = 0; y < Q; y++) { const v = y / (Q - 1), d = (v - cy) / sy, e = (1 - v - cy) / sy; et[n][y] = Math.exp(-d * d); eb[n][y] = Math.exp(-e * e); } }
      for (let y = 0; y < Q; y++) fl[y] = 0.5 + 0.2 * Math.sin(y / Q * 3.4 + t * 0.23) * sw;
      for (let y = 0, i = 0; y < Q; y++) for (let x = 0; x < W; x++, i += 4) {
        const u = x / (W - 1) - 0.5, a = ex[0][x], b = ex[1][x], c = ex[2][x], cut = 1 - 0.34 * u * u * 4 * (y / Q);
        let v = ((a * et[0][y] + b * et[1][y] + c * et[2][y]) * s.t * cut + (a * eb[0][y] + b * eb[1][y] + c * eb[2][y]) * s.b * 1.05 + (fl[y] + (a + b + c) * 0.2) * s.f) * s.p; v = v > 1 ? 1 : v < 0.012 ? 0 : v;
        const m = (v * 255) | 0; D[i] = cur[m * 3]; D[i + 1] = cur[m * 3 + 1]; D[i + 2] = cur[m * 3 + 2];
      }
      g.putImageData(im, 0, 0);
    };
    raf = requestAnimationFrame(draw); return () => { cancelAnimationFrame(raf); cv.remove(); };
  }, [H, f.w]);
  const fade = from === 'top' ? 'linear-gradient(#000 0,#000 72%,transparent)' : undefined, d = from === 'top' ? 'linear-gradient(transparent 12%,#000 70%)' : from === 'bottom' ? 'linear-gradient(#000 30%,transparent 88%)' : 'linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.35))';
  return <View ref={box} style={[{position: 'absolute', top: 0, left: 0, right: 0, height: H, overflow: 'hidden', pointerEvents: 'none'}, {maskImage: fade, WebkitMaskImage: fade} as any]}><View style={[{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0}, {backgroundImage: 'radial-gradient(circle at center,#0C0813 1.15px,transparent 1.5px)', backgroundSize: '5px 5px', maskImage: d, WebkitMaskImage: d, opacity: 0.55} as any]} />{from === 'full' && <View style={[{position: 'absolute', left: 0, right: 0, bottom: 0, height: '46%'}, {backgroundImage: 'linear-gradient(transparent,rgba(12,8,19,.5))'} as any]} />}</View>;
});
