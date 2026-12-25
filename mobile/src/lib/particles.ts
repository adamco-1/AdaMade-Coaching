/* Shapes made of points. Every shape has the same number of points, so one can flow into another. */
export type Shape = 'dumbbell' | 'orb' | 'heart' | 'ring' | 'drop';
export type P3 = [number, number, number];
const seeded = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export function points(shape: Shape, n: number): P3[] {
  const r = seeded(shape.length * 977 + 13), out: P3[] = [], T = Math.PI * 2;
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
export const TINT = ['#B79CFF', '#8FB6F5', '#5FD9DA', '#A9D3D8', '#F2B5D4', '#FFFFFF'];
