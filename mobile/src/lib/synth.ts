/* Every sound in the app is drawn from this file. No samples, no licences.
   Native builds use the WAVs that scripts/sounds.mjs renders from it; the web prototype renders them on the fly. */
export type Pack = 'soft' | 'glass' | 'water' | 'wood';
export const PACK_SOUNDS = ['tap', 'tick', 'log', 'win', 'pr', 'glow', 'xp'] as const;
export const SHARED_SOUNDS = ['in', 'out', 'pop1', 'pop2', 'burst', 'whoosh', 'pluck', 'rain', 'hum', 'waves'] as const;
export type PackSound = (typeof PACK_SOUNDS)[number];
export type SharedSound = (typeof SHARED_SOUNDS)[number];
type Buf = {l: Float32Array; r: Float32Array; n: number; sr: number};
const TAU = Math.PI * 2;

function rng(seed: number) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return (s / 4294967296) * 2 - 1; }; }
const mk = (sec: number, sr: number): Buf => { const n = Math.ceil(sec * sr); return {l: new Float32Array(n), r: new Float32Array(n), n, sr}; };
/* a decaying tone, with an optional glide */
function tone(b: Buf, at: number, f: number, dec: number, amp: number, pan = 0, f2 = f, glide = 0.05, atk = 0.002) {
  const i0 = Math.floor(at * b.sr), len = Math.min(b.n - i0, Math.ceil(dec * 7 * b.sr)); let ph = 0; const gl = Math.cos(((pan + 1) * Math.PI) / 4), gr = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < len; i++) { const t = i / b.sr, fr = f2 + (f - f2) * Math.exp(-t / glide); ph += (TAU * fr) / b.sr; const v = Math.sin(ph) * amp * Math.exp(-t / dec) * Math.min(1, t / atk); b.l[i0 + i] += v * gl; b.r[i0 + i] += v * gr; }
}
/* filtered noise: a brush, a breath, a fingertip */
function noise(b: Buf, at: number, dur: number, amp: (u: number) => number, fc: (u: number) => number, q = 0.7, pan: (u: number) => number = () => 0, seed = 7) {
  const rl = rng(seed), rr = rng(seed + 99), i0 = Math.floor(at * b.sr), len = Math.min(b.n - i0, Math.ceil(dur * b.sr)); let a1 = 0, b1 = 0, a2 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const u = i / len, g = 2 * Math.sin((Math.PI * Math.min(fc(u), b.sr / 6)) / b.sr), A = amp(u), p = pan(u);
    const nl = rl(), nr = rr() * 0.6 + nl * 0.4;
    a1 += g * b1; b1 += g * (nl - a1 - b1 * q); a2 += g * b2; b2 += g * (nr - a2 - b2 * q);
    b.l[i0 + i] += b1 * A * (1 - Math.max(0, p)); b.r[i0 + i] += b2 * A * (1 + Math.min(0, p));
  }
}
const pluck = (b: Buf, pack: Pack, at: number, f: number, amp: number, pan = 0) => {
  if (pack === 'glass') { tone(b, at, f * 2, 0.34, amp * 0.7, pan); tone(b, at, f * 5.4, 0.14, amp * 0.22, pan); tone(b, at, f * 8.9, 0.07, amp * 0.1, -pan); }
  else if (pack === 'water') { tone(b, at, f * 1.1, 0.11, amp, pan, f * 2.1, 0.035, 0.004); tone(b, at + 0.03, f * 2, 0.16, amp * 0.28, -pan, f * 2.4, 0.05); }
  else if (pack === 'wood') { tone(b, at, f * 1.5, 0.075, amp, pan, f * 1.46, 0.02); tone(b, at, f * 3.95, 0.035, amp * 0.45, pan); noise(b, at, 0.012, u => amp * 0.5 * (1 - u), () => 2600, 0.6, () => pan, 3); }
  else { tone(b, at, f, 0.22, amp, pan, f, 0.05, 0.008); tone(b, at, f * 2, 0.1, amp * 0.24, pan, f * 2, 0.05, 0.008); noise(b, at, 0.035, u => amp * 0.55 * (1 - u) ** 2, () => 1500, 0.8, () => pan, 5); }
};
/* D major pentatonic: nothing can clash */
const N = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.26, 739.99, 880, 987.77, 1174.66];
const brush = (b: Buf, at: number, d: number, a: number, f0: number, f1: number, dir = 1) => noise(b, at, d, u => a * Math.sin(Math.PI * u) ** 1.5, u => f0 + (f1 - f0) * u, 0.9, u => dir * (u * 1.6 - 0.8), 11);

export function render(name: PackSound | SharedSound, pack: Pack = 'soft', sr = 44100): Buf {
  let b: Buf;
  switch (name) {
    case 'tap': b = mk(0.5, sr); if (pack === 'soft') { noise(b, 0, 0.05, u => 0.9 * (1 - u) ** 3, () => 1300, 0.9, () => -0.15, 21); tone(b, 0, 210, 0.035, 0.5, -0.1, 150, 0.03, 0.003); } else pluck(b, pack, 0, N[3], 0.5, -0.12); break;
    case 'tick': b = mk(0.16, sr); if (pack === 'soft') { noise(b, 0, 0.018, u => 0.6 * (1 - u) ** 2, () => 2300, 0.9, () => 0.1, 31); tone(b, 0, 320, 0.014, 0.25); } else pluck(b, pack, 0, pack === 'glass' ? N[8] : N[5], 0.28, 0.12); break;
    case 'log': b = mk(1.1, sr); pluck(b, pack, 0, N[2], 0.42, -0.3); pluck(b, pack, 0.085, N[5], 0.42, 0.3); if (pack === 'soft') brush(b, 0, 0.35, 0.12, 900, 2600); break;
    case 'xp': b = mk(0.9, sr); [4, 6, 8].forEach((k, i) => pluck(b, pack, i * 0.055, N[k], 0.26, i * 0.4 - 0.4)); break;
    case 'win': b = mk(3, sr); [0, 2, 3, 5, 7].forEach((k, i) => pluck(b, pack, i * 0.11, N[k], 0.34, i * 0.35 - 0.7)); [0, 3, 5].forEach(k => tone(b, 0.55, N[k] / 2, 0.75, 0.13, k / 5 - 0.5, N[k] / 2, 0.1, 0.2)); brush(b, 0.2, 1.4, 0.07, 1200, 4200); break;
    case 'pr': b = mk(3, sr); [3, 5, 7, 8, 10].forEach((k, i) => pluck(b, pack, i * 0.075, N[k], 0.32, i % 2 ? 0.6 : -0.6)); for (let i = 0; i < 7; i++) tone(b, 0.45 + i * 0.07, 2349 + ((i * 587) % 2300), 0.13, 0.04, i % 2 ? 0.8 : -0.8); tone(b, 0.4, N[0], 0.8, 0.16, 0, N[0], 0.1, 0.12); break;
    case 'glow': b = mk(3.2, sr); tone(b, 0, 146.8, 0.8, 0.24, 0, 293.7, 0.35, 0.25); [2, 5, 7].forEach((k, i) => { tone(b, 0.35 + i * 0.16, N[k], 0.65, 0.13, i * 0.6 - 0.6, N[k], 0.1, 0.09); pluck(b, pack, 0.35 + i * 0.16, N[k], 0.18, 0.6 - i * 0.6); }); brush(b, 0, 1.2, 0.16, 300, 3400); break;
    case 'in': b = mk(4, sr); noise(b, 0, 4, u => 0.34 * Math.sin((Math.PI * u) / 1.12) ** 1.3, u => 420 + 1500 * u * u, 1.1, u => Math.sin(u * 3) * 0.35, 41); break;
    case 'out': b = mk(6, sr); noise(b, 0, 6, u => 0.4 * Math.min(1, u * 9) * (1 - u) ** 1.35, u => 1500 - 1080 * Math.sqrt(u), 1.0, u => -Math.sin(u * 3) * 0.35, 43); break;
    case 'pop1': b = mk(0.4, sr); tone(b, 0, 300, 0.05, 0.5, -0.4, 620, 0.03, 0.003); noise(b, 0, 0.03, u => 0.3 * (1 - u) ** 2, () => 1800, 0.8, () => -0.4, 51); break;
    case 'pop2': b = mk(0.4, sr); tone(b, 0, 400, 0.06, 0.55, 0.4, 900, 0.03, 0.003); noise(b, 0, 0.03, u => 0.3 * (1 - u) ** 2, () => 2300, 0.8, () => 0.4, 53); break;
    case 'burst': b = mk(2.6, sr); tone(b, 0, 180, 0.08, 0.7, 0, 760, 0.028, 0.002); noise(b, 0, 0.5, u => 0.5 * (1 - u) ** 4, u => 3200 - 2100 * u, 0.7, u => Math.sin(u * 20) * 0.5, 55); for (let i = 0; i < 14; i++) tone(b, 0.07 + i * 0.05 + (i % 3) * 0.012, 700 + ((i * 397) % 1500), 0.045, 0.13 * (1 - i / 16), i % 2 ? 0.85 : -0.85, 1000 + ((i * 397) % 1500) * 1.4, 0.03); break;
    case 'whoosh': b = mk(0.8, sr); brush(b, 0, 0.7, 0.34, 300, 1900); break;
    /* one string of a harp. The graphs play it at different speeds, so each week and each muscle has its own note */
    case 'pluck': b = mk(1.9, sr); tone(b, 0, N[3], 0.34, 0.6, 0, N[3], 0.05, 0.004); tone(b, 0, N[3] * 2, 0.17, 0.18, 0.2, N[3] * 2, 0.05, 0.003); tone(b, 0, N[3] * 3.01, 0.08, 0.06, -0.2); break;
    /* loops: twelve seconds, cross-faded so the join cannot be heard */
    default: {
      const T = 12, X = 1.5, big = mk(T + X, sr);
      if (name === 'rain') {
        noise(big, 0, T + X, () => 0.1, () => 5200, 1.2, () => 0, 61); noise(big, 0, T + X, () => 0.11, () => 900, 1.2, () => 0, 63);
        const r = rng(65); for (let i = 0; i < 230; i++) { const at = ((r() + 1) / 2) * (T + X - 0.2), f = 900 + (r() + 1) * 1500; tone(big, at, f, 0.012 + (r() + 1) * 0.012, 0.03 + (r() + 1) * 0.025, r(), f * 1.4, 0.02); }
      } else if (name === 'waves') {
        noise(big, 0, T + X, u => { const p = (u * (T + X)) % 6 / 6; return 0.06 + 0.3 * Math.sin(Math.PI * p) ** 3; }, u => { const p = (u * (T + X)) % 6 / 6; return 320 + 1500 * Math.sin(Math.PI * p) ** 2; }, 1.2, u => Math.sin(u * TAU * 2) * 0.4, 67);
      } else {
        [73.42, 110, 146.83, 220].forEach((f, k) => { for (let i = 0; i < big.n; i++) { const t = i / sr, a = (0.13 / (1 + k * 0.6)) * (0.75 + 0.25 * Math.sin((TAU * t) / (6 / (1 + (k % 2))) + k)); big.l[i] += Math.sin(TAU * f * t) * a; big.r[i] += Math.sin(TAU * (f + 0.25) * t + 0.4) * a; } });
        noise(big, 0, T + X, () => 0.05, () => 500, 1.2, () => 0, 69);
      }
      b = mk(T, sr); const xn = Math.floor(X * sr);
      for (let i = 0; i < b.n; i++) { const w = i < xn ? i / xn : 1, a = Math.sqrt(w), c = Math.sqrt(1 - w); b.l[i] = big.l[i] * a + (i < xn ? big.l[b.n + i] * c : 0); b.r[i] = big.r[i] * a + (i < xn ? big.r[b.n + i] * c : 0); }
      return level(b, 0.42, false);
    }
  }
  const peak: Partial<Record<string, number>> = {tap: 0.3, tick: 0.16, log: 0.42, xp: 0.34, in: 0.3, out: 0.32, pop1: 0.4, pop2: 0.45, whoosh: 0.26, pluck: 0.3};
  return level(b, peak[name] ?? 0.55, true);
}
function level(b: Buf, target: number, fade: boolean): Buf {
  let m = 0; for (let i = 0; i < b.n; i++) m = Math.max(m, Math.abs(b.l[i]), Math.abs(b.r[i]));
  const g = target / (m || 1), f = Math.floor(0.03 * b.sr);
  for (let i = 0; i < b.n; i++) { const e = fade && i > b.n - f ? (b.n - i) / f : 1; b.l[i] *= g * e; b.r[i] *= g * e; }
  return b;
}
