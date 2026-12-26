/* A body as an engraving, front and back, drawn by hand as points. x = 0 is the middle and only the right half is written: the left half is its mirror. A third number means a corner.
   The figure is 400 high and 160 wide. Pure numbers, shared by the browser and the phone builds. */
type P = number[];
export type Side = 'front' | 'back';
const M: Record<Side, Record<string, P[]>> = {
  front: {
    chest: [[2, 79, 1], [16, 74], [33, 74], [44, 86], [45, 101], [36, 113], [18, 117], [2, 110, 1]],
    shoulders: [[35, 70, 1], [51, 71], [62, 83], [64, 102], [56, 108, 1], [49, 94], [43, 81]],
    biceps: [[54, 110], [62, 107], [67, 122], [66, 139], [60, 144], [54, 130]],
    forearm: [[60, 148], [69, 144], [76, 163], [75, 186], [72, 197, 1], [67, 197, 1], [62, 174]],
    abs1: [[2, 121, 1], [13, 120], [15, 127], [13, 134], [2, 134, 1]], abs2: [[2, 137, 1], [14, 137], [15, 144], [13, 150], [2, 150, 1]], abs3: [[2, 153, 1], [13, 153], [15, 160], [13, 167], [2, 167, 1]], abs4: [[2, 170, 1], [13, 170], [14, 184], [8, 200], [2, 205, 1]],
    obliques: [[18, 121, 1], [31, 116], [41, 109, 1], [42, 128], [37, 152], [38, 172], [29, 188], [18, 181], [18, 150]],
    quad1: [[40, 192, 1], [50, 216], [50, 246], [44, 272], [38, 282, 1], [37, 256], [36, 222]], quad2: [[31, 196], [35, 226], [35, 258], [30, 278, 1], [24, 258], [20, 226], [22, 204]], quad3: [[17, 238], [22, 256], [27, 280], [22, 291], [15, 280], [12, 258]], adductor: [[4, 211, 1], [18, 203, 1], [17, 228], [11, 250], [7, 234]],
    shin: [[33, 304], [40, 312], [42, 334], [36, 362], [31, 370, 1], [31, 338]], calf: [[19, 304], [25, 318], [25, 344], [20, 360, 1], [14, 338], [14, 318]],
  },
  back: {
    trap: [[2, 52, 1], [11, 57], [34, 67, 1], [28, 80], [16, 98], [9, 122], [2, 132, 1]],
    shoulders: [[38, 69, 1], [52, 71], [62, 84], [64, 102], [54, 101], [44, 88], [33, 81, 1]],
    teres: [[30, 84, 1], [42, 91], [50, 103], [44, 109], [28, 106], [17, 102, 1], [22, 92]],
    lats: [[14, 106, 1], [28, 110], [46, 113, 1], [43, 132], [32, 152], [14, 166, 1], [8, 142], [9, 124]],
    lower: [[2, 136, 1], [6, 146], [11, 168], [17, 184], [2, 190, 1]],
    triceps: [[54, 106], [63, 107], [68, 122], [66, 140], [60, 144], [53, 128]],
    forearm: [[60, 148], [69, 144], [76, 163], [75, 186], [72, 197, 1], [67, 197, 1], [62, 174]],
    glutes: [[2, 194, 1], [18, 187], [36, 186], [47, 202], [45, 221], [26, 232], [6, 230], [2, 220, 1]],
    ham1: [[28, 237], [46, 227], [50, 246], [45, 272], [38, 296, 1], [31, 278], [28, 258]], ham2: [[6, 235], [24, 238], [26, 262], [23, 284], [18, 297, 1], [13, 276], [10, 254]],
    calf1: [[30, 303], [38, 302], [43, 322], [38, 346], [31, 352, 1], [29, 330]], calf2: [[17, 304], [27, 304], [27, 332], [27, 352, 1], [17, 346], [13, 324]],
  },
};
const OF: Record<string, string[]> = {chest: ['chest'], back: ['trap', 'teres', 'lats', 'lower'], shoulders: ['shoulders'], arms: ['biceps', 'triceps', 'forearm'], core: ['abs1', 'abs2', 'abs3', 'abs4', 'obliques'], legs: ['quad1', 'quad2', 'quad3', 'adductor', 'shin', 'calf', 'glutes', 'ham1', 'ham2', 'calf1', 'calf2']};
/* which way the fibres run, in degrees */
const DIR: Record<string, number> = {chest: -14, shoulders: 78, biceps: 84, triceps: 84, forearm: 82, obliques: 62, trap: 58, teres: 22, lats: 52, lower: 88, glutes: 38, quad1: 80, quad2: 88, quad3: 104, adductor: 108, shin: 88, calf: 84, ham1: 86, ham2: 92, calf1: 86, calf2: 92, abs1: 0, abs2: 0, abs3: 0, abs4: 0};
const LINE: P[] = [[0, 1, 1], [10, 2], [16.5, 11], [17.5, 22], [18.5, 25], [17, 31], [13, 42], [11.5, 47], [12.5, 54], [22, 60.5], [37, 65], [53, 69.5], [63, 80], [66, 100], [70, 122], [71, 142], [78, 160], [78, 184], [76, 199], [79, 209], [80, 222], [77, 235], [70, 237], [66, 226], [66, 211], [65, 198], [59, 172], [56, 149], [51, 128], [47, 110, 1], [44, 132], [38, 154], [40, 176], [47, 198], [52, 222], [51, 250], [45, 278], [41, 294], [44, 316], [42, 340], [35, 364], [31, 380], [38, 393], [35, 400], [20, 400], [17, 390], [18, 374], [14, 346], [12, 322], [15, 300], [13, 280], [8, 250], [2, 214, 1], [0, 213, 1]];

const f = (v: number) => String(Math.round(v * 10) / 10);
/* a soft line through the points, as a list of Bezier curves */
function curve(Q: P[], open = false) {
  const n = Q.length, q = (i: number) => (open ? Q[Math.max(0, Math.min(n - 1, i))] : Q[(i + n) % n]), t = (i: number) => { const p = q(i); if (p[2]) return [0, 0]; const a = q(i - 1), b = q(i + 1); return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
  return Array.from({length: n - (open ? 1 : 0)}, (_, i) => { const a = q(i), b = q(i + 1), u = t(i), v = t(i + 1); return [a[0], a[1], a[0] + u[0], a[1] + u[1], b[0] - v[0], b[1] - v[1], b[0], b[1]]; });
}
const path = (C: number[][], m: number, start = 'M') => `${start}${f(C[0][0] * m)} ${f(C[0][1])}` + C.map(c => `C${f(c[2] * m)} ${f(c[3])} ${f(c[4] * m)} ${f(c[5])} ${f(c[6] * m)} ${f(c[7])}`).join('');
const poly = (C: number[][]) => C.flatMap(c => Array.from({length: 7}, (_, k) => { const t = k / 7, u = 1 - t, a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t; return [a * c[0] + b * c[2] + d * c[4] + e * c[6], a * c[1] + b * c[3] + d * c[5] + e * c[7]]; }));
const inside = (G: number[][], x: number, y: number) => { let r = false; for (let i = 0, j = G.length - 1; i < G.length; j = i++) { const a = G[i], b = G[j]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
/* fine lines that bow with the muscle, cut off exactly at its edge */
function fibres(G: number[][], dir: number) {
  const xs = G.map(p => p[0]), ys = G.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2 + 4, c = Math.cos((dir * Math.PI) / 180), s = Math.sin((dir * Math.PI) / 180), out: number[][][] = [], N = 26;
  for (let y = -R; y <= R; y += 2.6) {
    const at = (t: number) => { const u = 1 - t, px = -R * u * u + R * t * t, py = y * (1.12 * u * u + 2 * u * t * 0.74 + 1.12 * t * t); return [cx + px * c - py * s, cy + px * s + py * c]; }, edge = (a: number, b: number) => { const ia = inside(G, at(a)[0], at(a)[1]); for (let i = 0; i < 5; i++) { const m = (a + b) / 2, p = at(m); if (inside(G, p[0], p[1]) === ia) a = m; else b = m; } return at(b); };
    let run: number[][] | null = null, was = false;
    for (let i = 0; i <= N; i++) { const p = at(i / N), inn = inside(G, p[0], p[1]); if (inn && !was) run = i ? [edge((i - 1) / N, i / N)] : []; if (inn) run!.push(p); if (!inn && was) { run!.push(edge((i - 1) / N, i / N)); if (run!.length > 2) out.push(run!); run = null; } was = inn; }
  }
  return out;
}
export const OUTLINE = (() => { const r = curve(LINE, true), l = curve([...LINE].reverse(), true); return path(r, 1) + path(l, -1, 'L') + 'Z'; })();
type Part = {d: string; fib: string};
let made: Record<string, Record<Side, Part>> | null = null; const polys: Record<Side, [string, number[][]][]> = {front: [], back: []};
/* every muscle group as two paths for each side: its shape and its fibres. Made once, the first time that the body is on the screen */
export function parts() {
  if (made) return made; made = {};
  for (const g in OF) { made[g] = {front: {d: '', fib: ''}, back: {d: '', fib: ''}}; for (const side of ['front', 'back'] as Side[]) for (const k of OF[g]) { const q = M[side][k]; if (!q) continue; const C = curve(q), G = poly(C), F = fibres(G, DIR[k]); polys[side].push([g, G]); for (const m of [1, -1]) { made[g][side].d += path(C, m) + 'Z'; made[g][side].fib += F.map(r => 'M' + r.filter((_, i) => i % 3 === 0 || i === r.length - 1).map(p => `${f(p[0] * m)} ${f(p[1])}`).join('L')).join(''); } } }
  return made;
}
/* the muscle group under a point of the figure, or the nearest one within a fingertip */
export function groupAt(side: Side, x: number, y: number, reach = 16): string | null {
  parts(); const ax = Math.abs(x); let best: string | null = null, bd = reach;
  for (const [g, G] of polys[side]) { if (inside(G, ax, y)) return g; for (const p of G) { const l = Math.hypot(ax - p[0], y - p[1]); if (l < bd) { bd = l; best = g; } } }
  return best;
}
