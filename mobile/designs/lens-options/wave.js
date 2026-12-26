/* The edge of the bubble, as numbers. glass.js draws it, and these points cut the words of both pages along the same line. */
{
const S = Math.sin, C = Math.cos, hum = (a, r, t) => { const s = Math.abs(a) * r; return (0.5 + 0.5 * C(a)) ** 0.8 * (0.62 + 0.38 * S(s * 0.021 - t * 2.6)) * (0.74 * C(s * 0.068 - t * 3) + 0.26 * C(s * 0.113 - t * 4.4)); }, lobe = (a, t) => 0.55 * S(4 * a + 2.1 * t) + 0.45 * S(7 * a - 2.9 * t), talk = (x, t) => 0.5 + 0.5 * S(x * 0.047 + t * 3.1) * (0.62 + 0.38 * S(x * 0.019 - t * 1.9 + 1)) + 0.13 * S(x * 0.092 - t * 3.6);
K.WAVES = [
  {id: 'hum', n: 'Hum', line: 'A bubble with a voice. Its edge trembles like a sung note, then goes still.', ms: 1050, amp: r => Math.min(r * 0.11, 17)},
  {id: 'echo', n: 'Echo', line: 'Rings of sound run ahead, and the pages melt into each other.', ms: 1050, amp: () => 1},
  {id: 'form', n: 'Waveform', line: 'A line of sound opens where you tap, and becomes the page.', ms: 1050, amp: r => Math.min(10 + r * 0.5, 84)},
  {id: 'voice', n: 'Voice', line: 'Three soft waves in your colours, one behind the other.', ms: 1050, amp: r => Math.min(r * 0.09, 26)},
];
/* soft at both ends: it starts from rest, and it arrives without a stop */
K.glide = u => 1 - (1 - u ** 1.6) ** 2.2;
/* where the edge is at time u (0 to 1). far is the distance to the furthest corner */
K.front = (k, u, x, y, far, w, h, ms) => {
  const q = K.WAVES[k], p = K.glide(u), t = (u * ms) / 1000, calm = 1 - K.st(0.55, 1, u);
  if (k === 2) { const r = K.mix(0, h * 0.42, K.glide(Math.min(1, u * 1.15))), open = K.st(0.22, 1, p); return {w: [x, y, r, 2], f: [3, t, q.amp(r) * (0.35 + 0.65 * calm), open], pts(z) { const top = [], bot = [], n = 44; for (let i = 0; i <= n; i++) { const X = (w * i) / n, d = (X - x) / (r * 1.55 + 50), en = Math.exp(-d * d * 1.6), a = Math.max(0, r * en + this.f[2] * en * talk(X - x, t) + open * open * h * 1.08 - 1.5 - z); top.push([X, y - a]); bot.unshift([X, y + a]); } return [...top, ...bot]; }}; }
  const aim = Math.atan2(h / 2 - y, w / 2 - x), r = K.mix(6, far + 40, p), A = q.amp(r) * (k === 1 ? 1 - K.st(0.8, 1, u) : 0.25 + 0.75 * calm);
  return {w: [x, y, r, 2], f: [k + 1, t, A, p], aim, pts(z) { const o = [], n = k === 0 ? 180 : 96; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI, l = Math.max(0, r - z + (k === 0 ? A * hum(((a - aim + 3 * Math.PI) % (2 * Math.PI)) - Math.PI, r, t) : k === 3 ? A * lobe(a, t) : 0)); o.push([x + Math.cos(a) * l, y + Math.sin(a) * l]); } return o; }};
};
}
