/* Continuous corners with 60% smoothing: the same maths as the AdaMade website. */
const SM = 0.6;
const R = (d: number) => (d * Math.PI) / 180;
export function squircle(w: number, h: number, r: number, o = 0): string {
  if (w <= 0 || h <= 0) return '';
  const max = Math.min(w, h) / 2;
  r = Math.min(r, max);
  const f = (n: number) => +n.toFixed(2);
  if (r <= 0) return `M${o} ${o}h${w}v${h}h${-w}Z`;
  let s = SM, p = (1 + s) * r;
  if (p > max) { s = Math.max(0, Math.min(s, max / r - 1)); p = Math.min(p, max); }
  const am = 90 * (1 - s), k = Math.sin(R(am / 2)) * r * Math.SQRT2, al = (90 - am) / 2, p34 = r * Math.tan(R(al / 2)), be = 45 * s;
  const c = p34 * Math.cos(R(be)), d = c * Math.tan(R(be)), b = (p - k - c - d) / 3, a = 2 * b;
  return `M${f(o + w - p)} ${o}c${f(a)} 0 ${f(a + b)} 0 ${f(a + b + c)} ${f(d)}a${f(r)} ${f(r)} 0 0 1 ${f(k)} ${f(k)}c${f(d)} ${f(c)} ${f(d)} ${f(b + c)} ${f(d)} ${f(a + b + c)}` +
    `L${f(o + w)} ${f(o + h - p)}c0 ${f(a)} 0 ${f(a + b)} ${f(-d)} ${f(a + b + c)}a${f(r)} ${f(r)} 0 0 1 ${f(-k)} ${f(k)}c${f(-c)} ${f(d)} ${f(-(b + c))} ${f(d)} ${f(-(a + b + c))} ${f(d)}` +
    `L${f(o + p)} ${f(o + h)}c${f(-a)} 0 ${f(-(a + b))} 0 ${f(-(a + b + c))} ${f(-d)}a${f(r)} ${f(r)} 0 0 1 ${f(-k)} ${f(-k)}c${f(-d)} ${f(-c)} ${f(-d)} ${f(-(b + c))} ${f(-d)} ${f(-(a + b + c))}` +
    `L${o} ${f(o + p)}c0 ${f(-a)} 0 ${f(-(a + b))} ${f(d)} ${f(-(a + b + c))}a${f(r)} ${f(r)} 0 0 1 ${f(k)} ${f(-k)}c${f(c)} ${f(-d)} ${f(b + c)} ${f(-d)} ${f(a + b + c)} ${f(-d)}Z`;
}
