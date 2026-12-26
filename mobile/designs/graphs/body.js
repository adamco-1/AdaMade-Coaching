/* A body as an engraving, front and back, drawn by hand as curves. x = 0 is the middle, only the right half is written: the left half is its mirror. */
{
const M = {
  front: {
    chest: [[2, 79, 1], [16, 74], [33, 74], [44, 86], [45, 101], [36, 113], [18, 117], [2, 110, 1]],
    shoulders: [[35, 70, 1], [51, 71], [62, 83], [64, 102], [56, 108, 1], [49, 94], [43, 81]],
    biceps: [[54, 110], [62, 107], [67, 122], [66, 139], [60, 144], [54, 130]],
    forearm: [[60, 148], [69, 144], [76, 163], [75, 186], [72, 197, 1], [67, 197, 1], [62, 174]],
    abs1: [[2, 121, 1], [13, 120], [15, 127], [13, 134], [2, 134, 1]], abs2: [[2, 137, 1], [14, 137], [15, 144], [13, 150], [2, 150, 1]], abs3: [[2, 153, 1], [13, 153], [15, 160], [13, 167], [2, 167, 1]], abs4: [[2, 170, 1], [13, 170], [14, 184], [8, 200], [2, 205, 1]],
    obliques: [[18, 121, 1], [31, 116], [41, 109, 1], [42, 128], [37, 152], [38, 172], [29, 188], [18, 181], [18, 150]],
    quad1: [[40, 192, 1], [50, 216], [50, 246], [44, 272], [38, 282, 1], [37, 256], [36, 222]], quad2: [[31, 196], [35, 226], [35, 258], [30, 278, 1], [24, 258], [20, 226], [22, 204]], quad3: [[17, 238], [22, 256], [27, 280], [22, 291], [15, 280], [12, 258]], adductor: [[4, 211, 1], [18, 203, 1], [17, 228], [11, 250], [7, 234]],
    shin: [[33, 304], [40, 312], [42, 334], [36, 362], [31, 370, 1], [31, 338]], calf: [[19, 304], [25, 318], [25, 344], [20, 360, 1], [14, 338], [14, 318]]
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
    calf1: [[30, 303], [38, 302], [43, 322], [38, 346], [31, 352, 1], [29, 330]], calf2: [[17, 304], [27, 304], [27, 332], [27, 352, 1], [17, 346], [13, 324]]
  }
};
const G = {chest: ['chest'], back: ['trap', 'teres', 'lats', 'lower'], shoulders: ['shoulders'], arms: ['biceps', 'triceps', 'forearm'], core: ['abs1', 'abs2', 'abs3', 'abs4', 'obliques'], legs: ['quad1', 'quad2', 'quad3', 'adductor', 'shin', 'calf', 'glutes', 'ham1', 'ham2', 'calf1', 'calf2']};
/* which way the fibres run, in degrees */
const DIR = {chest: -14, shoulders: 78, biceps: 84, triceps: 84, forearm: 82, obliques: 62, trap: 58, teres: 22, lats: 52, lower: 88, glutes: 38, quad1: 80, quad2: 88, quad3: 104, adductor: 108, shin: 88, calf: 84, ham1: 86, ham2: 92, calf1: 86, calf2: 92, abs1: 0, abs2: 0, abs3: 0, abs4: 0};
const LINE = [[0, 1, 1], [10, 2], [16.5, 11], [17.5, 22], [18.5, 25], [17, 31], [13, 42], [11.5, 47], [12.5, 54], [22, 60.5], [37, 65], [53, 69.5], [63, 80], [66, 100], [70, 122], [71, 142], [78, 160], [78, 184], [76, 199], [79, 209], [80, 222], [77, 235], [70, 237], [66, 226], [66, 211], [65, 198], [59, 172], [56, 149], [51, 128], [47, 110, 1], [44, 132], [38, 154], [40, 176], [47, 198], [52, 222], [51, 250], [45, 278], [41, 294], [44, 316], [42, 340], [35, 364], [31, 380], [38, 393], [35, 400], [20, 400], [17, 390], [18, 374], [14, 346], [12, 322], [15, 300], [13, 280], [8, 250], [2, 214, 1], [0, 213, 1]];
/* a soft line through the points. A point with a 1 stays a corner */
const curve = (P, m, open) => { const n = P.length, q = i => (open ? P[Math.max(0, Math.min(n - 1, i))] : P[(i + n) % n]), t = i => { const p = q(i); if (p[2]) return [0, 0]; const a = q(i - 1), b = q(i + 1); return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; }; let d = `M${P[0][0] * m} ${P[0][1]}`; for (let i = 0; i < n - (open ? 1 : 0); i++) { const a = q(i), b = q(i + 1), u = t(i), v = t(i + 1); d += `C${(a[0] + u[0]) * m} ${a[1] + u[1]} ${(b[0] - v[0]) * m} ${b[1] - v[1]} ${b[0] * m} ${b[1]}`; } return d; };
const shape = P => { const r = curve(P, 1, true), l = curve([...P].reverse(), -1, true); return new Path2D(r + l.replace('M', 'L') + 'Z'); }, OUT = shape(LINE), PATH = {front: {}, back: {}};
for (const s in M) for (const k in M[s]) PATH[s][k] = [1, -1].map(m => new Path2D(curve(M[s][k], m) + 'Z'));
const mid = P => { const x = P.map(p => p[0]), y = P.map(p => p[1]); return [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...y) + Math.max(...y)) / 2, Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)]; };
K.body = {M, G, OUT, PATH, of: k => Object.keys(G).find(g => G[g].includes(k)),
  /* cut the fibres into a muscle: fine lines that bow with it */
  fibres(g, s, k, col, w, gap = 2.6) { const [cx, cy, bw, bh] = mid(M[s][k]), R = Math.hypot(bw, bh) / 2 + 4; [1, -1].forEach((m, i) => { g.save(); g.clip(PATH[s][k][i]); g.translate(cx * m, cy); g.rotate((m * DIR[k] * Math.PI) / 180); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let y = -R; y <= R; y += gap) { g.moveTo(-R, y * 1.12); g.quadraticCurveTo(0, y * 0.74, R, y * 1.12); } g.stroke(); g.restore(); }); }};
}
