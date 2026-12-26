/* Shapes made of points. Every shape has the same number of points, so one can flow into another. */
import {DIGIT} from './wide';
export type Shape = 'dumbbell' | 'orb' | 'heart' | 'ring' | 'drop' | `n:${number}`;
export type P3 = [number, number, number];
const seeded = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
/* the lit cells of a digit, from the headline font */
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', cells: Record<string, [number, number][]> = {};
function cellsOf(d: string) {
  if (cells[d]) return cells[d]; const out: [number, number][] = []; let k = 0;
  for (const ch of DIGIT[d][1].replace(/=/g, '')) { const v = B64.indexOf(ch); for (let b = 5; b >= 0; b--, k++) if ((v >> b) & 1) out.push([k % 40, Math.floor(k / 40)]); }
  return (cells[d] = out);
}
/* a number with thickness: most points sit on its two faces, so its edges read clearly as it turns */
function number(t: string, n: number, r: () => number): P3[] {
  const ds = [...t], W = ds.map(d => DIGIT[d][0] / 800), tot = W.reduce((a, b) => a + b, 0), sc = Math.min(1.7, 2 / tot), out: P3[] = [], cum = ds.map((_, i) => W.slice(0, i).reduce((a, b) => a + b, 0)), sz = ds.map(d => cellsOf(d).length), all = sz.reduce((a, b) => a + b, 0);
  for (let i = 0; i < n; i++) {
    let q = (i / n) * all, k = 0; while (q >= sz[k] && k < ds.length - 1) q -= sz[k++];
    const c = cellsOf(ds[k])[Math.floor(r() * sz[k])], x = (c[0] + r()) / 40 - 0.5, y = (c[1] + r()) / 40 - 0.5, f = r();
    out.push([(cum[k] + W[k] / 2 - tot / 2 + x) * sc, y * sc, (f < 0.4 ? -0.15 : f < 0.8 ? 0.15 : (r() - 0.5) * 0.3) * Math.min(1.2, sc)]);
  }
  return out;
}
export function points(shape: Shape, n: number): P3[] {
  const r = seeded(shape.length * 977 + 13), num = shape.startsWith('n:') ? shape.slice(2) : ''; if (num) return number(num, n, r); const out: P3[] = [], T = Math.PI * 2;
  const disc = (x: number, R: number, w: number): P3 => { const a = r() * T; if (r() < 0.45) return [x - w / 2 + r() * w, Math.cos(a) * R, Math.sin(a) * R]; const q = Math.sqrt(r()) * R; return [x + (r() < 0.5 ? -w / 2 : w / 2), Math.cos(a) * q, Math.sin(a) * q]; };
  for (let i = 0; i < n; i++) {
    const u = i / n;
    if (shape === 'dumbbell') {
      if (u < 0.13) { const a = r() * T; out.push([-0.36 + r() * 0.72, Math.cos(a) * 0.085, Math.sin(a) * 0.085]); }
      else if (u < 0.41) out.push(disc(-0.5, 0.52, 0.2)); else if (u < 0.565) out.push(disc(-0.74, 0.38, 0.17));
      else if (u < 0.845) out.push(disc(0.5, 0.52, 0.2)); else out.push(disc(0.74, 0.38, 0.17));
    } else if (shape === 'orb') { const y = 1 - 2 * ((i + 0.5) / n), q = Math.sqrt(1 - y * y), a = i * 2.39996; out.push([Math.cos(a) * q * 0.78, y * 0.78, Math.sin(a) * q * 0.78]); }
    else if (shape === 'heart') { const a = r() * T, q = Math.cbrt(r()) * 0.14 + 0.86, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a), z = (r() - 0.5); out.push([(x / 17) * 0.85 * q * (1 - z * z), (-y / 17) * 0.85 * q * (1 - z * z), z * 0.5]); }
    else if (shape === 'ring') { const a = r() * T, b = r() * T, q = 0.17; out.push([Math.cos(a) * (0.66 + q * Math.cos(b)), Math.sin(a) * (0.66 + q * Math.cos(b)), q * Math.sin(b)]); }
    else { const t = r(), a = r() * T, y = -0.85 + t * 1.6, R = t < 0.6 ? 0.55 * Math.sin((t / 0.6) * (Math.PI / 2)) ** 1.6 : 0.55 * Math.cos(((t - 0.6) / 0.4) * (Math.PI / 2)); out.push([Math.cos(a) * R, y, Math.sin(a) * R]); }
  }
  return out;
}
/* colour runs violet, aqua, peach across the shape */
export const TINT = ['#FF8FB4', '#C4AEFF', '#FFD9A0', '#FFD3B4', '#FFC9A3', '#FFFFFF'];
