import {TILE} from './week';
/* Three ways for a tile to fly away. The sheet is a net of points that moves in the room, so it can bend, fold and come apart.
   All lengths are in tile units. x to the right, y down, z away from you. P: 0 lies in its place, 1 waits far away at the side. S: the side, -1 or 1 */
export type Fly = 'breeze' | 'plane' | 'flock';
/* half: from the middle to the edge of the screen. role: 0 it leaves, 1 it comes. air, wind: how much air still moves, and its clock */
export type Air = {half: number; role: number; air: number; wind: number};
export type Net = {v: Float32Array; n: number; soft?: number /* from this point on it is light, not paper: it hides nothing */};
/* the most points that one tile can need */
export const NET = 24 * 30 * 6 + 60;
type V3 = [number, number, number];
const {sin, cos, min, max, abs, PI, hypot, atan2} = Math, HW = TILE.W / 2, HH = TILE.H / 2, clamp = (v: number, a = 0, b = 1) => max(a, min(b, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, ss = (a: number, b: number, v: number) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const add = (o: Net, x: number, y: number, z: number, qx: number, qy: number, nx: number, ny: number, nz: number) => { const v = o.v, i = o.n * 8; if (i + 8 > v.length) return; v[i] = x; v[i + 1] = y; v[i + 2] = z; v[i + 3] = qx; v[i + 4] = qy; v[i + 5] = nx; v[i + 6] = ny; v[i + 7] = nz; o.n++; };
/* where a tile waits: a place on the screen, and how far away it is */
const far = (x: number, y: number, small: number): V3 => { const D = 1100, z = D / small - D; return [x / small, y / small, z]; };

/* ---------- breeze: silk in the wind. Waves run through the sheet from the corner that leads, and they turn its direction, not its height, so it bends and never stretches.
   It rolls over once, the leading corner first, so you see its foil back, and it gets smaller as it goes away ---------- */
const NX = 24, NY = 30 /* see NET */, pts = new Float32Array((NX + 1) * (NY + 1) * 3), LEAD = 228, A0 = 0.86, UN = 48, VN = 6, run = new Float32Array((UN + 1) * (VN + 1) * 2);
function breeze(o: Net, P: number, S: number, a: Air) {
  const W: P2 = [a.half + 13, -88], up = ss(0, 0.16, P), e = ss(0, 1, P) * 0.55 + P * 0.45, [px, py] = bez([0, 0], [-22, -46], [34, -196], W, e), m = 1 / (P < 0.18 ? 1 + 0.07 * up : mix(1.07, 0.24, ss(0.18, 1, P))), z0 = 1100 * (m - 1);
  const amp = up * mix(0.62, 0.4, ss(0.6, 1, P)) + 0.22 * a.air * ss(0.01, 0.2, P), curl = 0.0021 * ss(0.05, 0.5, P), ph = a.wind * 6.5 + P * 11, ex = cos(A0), ey = -sin(A0), bx = sin(A0), by = cos(A0), ds = (2 * LEAD) / UN, R = UN / 2;
  /* follow the sheet from its middle in both directions, for a few lines across it */
  for (let k = 0; k <= VN; k++) { const v = mix(-LEAD, LEAD, k / VN), f = (u: number) => curl * u + amp * (0.62 + 0.38 * (u / LEAD)) * sin(u * 0.0235 - ph + v * 0.0085), g = (n: number, x: number, z: number) => { const i = (k * (UN + 1) + n) * 2; run[i] = x; run[i + 1] = z; }; g(R, 0, 0); for (const d of [1, -1]) { let x = 0, z = 0; for (let n = 1; n <= R; n++) { const q = f(d * (n - 0.5) * ds); x += d * cos(q) * ds; z -= d * sin(q) * ds; g(R + d * n, x, z); } } }
  const tip = 0.55 * ss(0.05, 0.4, P) * (1 - 0.4 * ss(0.7, 1, P)), ct = cos(tip), st = sin(tip), X = (NX + 1) * 3;
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const qx = mix(-HW - 1.5, HW + 1.5, i / NX), qy = mix(-HH - 1.5, HH + 1.5, j / NY), q = qx * S, u = q * ex + qy * ey, v = q * bx + qy * by, U = clamp((u / LEAD + 1) / 2) * UN, V = clamp((v / LEAD + 1) / 2) * VN, ui = min(UN - 1, U | 0), vi = min(VN - 1, V | 0), uf = U - ui, vf = V - vi, c = (o: number) => mix(mix(run[(vi * (UN + 1) + ui) * 2 + o], run[(vi * (UN + 1) + ui + 1) * 2 + o], uf), mix(run[((vi + 1) * (UN + 1) + ui) * 2 + o], run[((vi + 1) * (UN + 1) + ui + 1) * 2 + o], uf), vf);
    const al = c(0), hi = c(1), w = 2 * PI * ss(0.1, 0.92, P + (u / LEAD) * 0.075), cw = cos(w), sw = sin(w), ac = v * cw - hi * sw, z = v * sw + hi * cw, x = al * ex + ac * bx, y = al * ey + ac * by, n = j * X + i * 3; pts[n] = (x + px * m) * S; pts[n + 1] = y * ct - z * st + py * m; pts[n + 2] = y * st + z * ct + z0; }
  mesh(o);
}
/* the points of the sheet, and how the sheet leans at each one */
function mesh(o: Net) {
  const X = (NX + 1) * 3, put = (i: number, j: number) => { const n = j * X + i * 3, l = i ? n - 3 : n, r = i < NX ? n + 3 : n, t = j ? n - X : n, b = j < NY ? n + X : n, ax = pts[r] - pts[l], ay = pts[r + 1] - pts[l + 1], az = pts[r + 2] - pts[l + 2], cx = pts[b] - pts[t], cy = pts[b + 1] - pts[t + 1], cz = pts[b + 2] - pts[t + 2]; let x = ay * cz - az * cy, y = az * cx - ax * cz, z = ax * cy - ay * cx; const h = hypot(x, y, z) || 1; add(o, pts[n], pts[n + 1], pts[n + 2], mix(-HW - 1.5, HW + 1.5, i / NX), mix(-HH - 1.5, HH + 1.5, j / NY), x / h, y / h, z / h); };
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { put(i, j); put(i + 1, j); put(i, j + 1); put(i + 1, j); put(i + 1, j + 1); put(i, j + 1); }
}

/* ---------- silk: the tile keeps its place on the wheel, but it is soft. It bends round the wheel, and waves run through it as fast as it moves ---------- */
function silk(o: Net, P: number, S: number, a: Air, tail: number) {
  const X = (NX + 1) * 3, go = a.air, amp = 0.15 * ss(0, 0.3, P) + 0.58 * go, bow = (0.0034 * ss(0, 0.8, P) + 0.0016 * tail), ph = a.wind * 8 * a.role, N = 32, ds = (2 * HW + 3) / N;
  for (let j = 0; j <= NY; j++) { const qy = mix(-HH - 1.5, HH + 1.5, j / NY), f = (u: number) => bow * (u + HW * S) + amp * sin(u * 0.0225 - ph + qy * 0.0075) * (0.55 + 0.45 * abs(qy) / HH); let x = 0, z = 0; run[N] = 0; const xs = run, M = N / 2; xs[M * 2] = xs[M * 2 + 1] = 0;
    for (const d of [1, -1]) { x = z = 0; for (let n = 1; n <= M; n++) { const q = f(d * (n - 0.5) * ds); x += d * cos(q) * ds; z += d * sin(q) * ds; xs[(M + d * n) * 2] = x; xs[(M + d * n) * 2 + 1] = z; } }
    for (let i = 0; i <= NX; i++) { const U = (i / NX) * N, k = min(N - 1, U | 0), g = U - k, n = j * X + i * 3; pts[n] = mix(xs[k * 2], xs[k * 2 + 2], g); pts[n + 1] = qy; pts[n + 2] = mix(xs[k * 2 + 1], xs[k * 2 + 3], g); } }
  mesh(o);
}
/* ---------- plane: a real dart. The sheet is cut along its folds once, and each piece turns about each fold that it lies beyond ---------- */
type P2 = [number, number]; type Bit = {q: P2[]; p: P2[]; f: boolean[]};
const FOLDS = [PI / 4, PI / 8, 0.17], bits: Bit[] = (() => {
  /* half of the sheet, x from the middle, y from the nose. A fold is a line through the nose at an angle to the middle */
  const HB = HW + 1.5, B = TILE.H + 1.5; let L: Bit[] = [{q: [[0, -1.5], [HB, -1.5], [HB, B], [0, B]], p: [[0, 0], [HB, 0], [HB, B], [0, B]], f: []}];
  FOLDS.forEach((a, k) => { const d = (p: P2) => p[0] * cos(a) - p[1] * sin(a), out: Bit[] = []; for (const b of L) for (const s of [1, -1]) { const q: P2[] = [], p: P2[] = []; b.p.forEach((v, i) => { const j = (i + 1) % b.p.length, e = d(v) * s, g = d(b.p[j]) * s; if (e >= -1e-6) { q.push(b.q[i]); p.push(v); } if ((e > 1e-6 && g < -1e-6) || (e < -1e-6 && g > 1e-6)) { const t = e / (e - g); q.push([mix(b.q[i][0], b.q[j][0], t), mix(b.q[i][1], b.q[j][1], t)]); p.push([mix(v[0], b.p[j][0], t), mix(v[1], b.p[j][1], t)]); } }); if (p.length < 3) continue;
      /* the first two folds lay the paper over, so the next fold is measured on the folded sheet */
      out.push({q, f: [...b.f, s > 0], p: s > 0 && k < 2 ? p.map(v => { const e = d(v); return [v[0] - 2 * e * cos(a), v[1] + 2 * e * sin(a)] as P2; }) : p}); } L = out; }); return L; })();
/* turn a point about a line through the nose, at an angle a to the middle */
const about = (p: V3, a: number, t: number) => { const ux = sin(a), uy = cos(a), al = p[0] * ux + p[1] * uy, ac = p[0] * uy - p[1] * ux, c = cos(t), s = sin(t), n = ac * c + p[2] * s, z = -ac * s + p[2] * c; p[0] = al * ux + n * uy; p[1] = al * uy - n * ux; p[2] = z; };
const bez = (a: P2, b: P2, c: P2, d: P2, t: number): [number, number, number] => { const u = 1 - t, x = u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], y = u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1], dx = u * u * (b[0] - a[0]) + 2 * u * t * (c[0] - b[0]) + t * t * (d[0] - c[0]), dy = u * u * (b[1] - a[1]) + 2 * u * t * (c[1] - b[1]) + t * t * (d[1] - c[1]); return [x, y, atan2(dx, -dy)]; };
/* the way out goes up and round, and out of sight at the top. Then the plane slides in from the side to the place where it waits, with its nose up and to the middle. The way in is one swoop from there. x is for the right side */
const WAIT = -0.62, course = (P: number, a: Air) => { const t = clamp((P - 0.4) / 0.6), e = t * t * (3 - 2 * t) * 0.6 + t * 0.4, W: P2 = [a.half + 3, 96], g = clamp((e - 0.74) / 0.26), out = e < 0.74 ? bez([0, 0], [0, -150], [-30, -330], [a.half + 150, -300], e / 0.74) : [mix(a.half + 120, W[0], ss(0, 1, g)), mix(150, W[1], ss(0, 1, g)), WAIT], inn = bez([0, 0], [6, 84], [a.half * 0.5, 34], W, e), r = a.role, dx = inn[0] - bez([0, 0], [6, 84], [a.half * 0.5, 34], W, max(0, e - 0.02))[0], dy = inn[1] - bez([0, 0], [6, 84], [a.half * 0.5, 34], W, max(0, e - 0.02))[1], hi = e < 0.021 ? 0 : mix(atan2(-dx, dy), WAIT, ss(0.7, 1, e)) * ss(0, 0.2, e);
  const q = r > 0.5 ? mix(1, 0.3, ss(0.1, 1, e)) : e < 0.74 ? 1 + 0.16 * sin(PI * min(1, e * 2.4)) - 0.5 * ss(0.25, 0.74, e) : 0.3, m = 1 / q;
  return {x: (r > 0.5 ? inn[0] : out[0]) * m, y: (r > 0.5 ? inn[1] : out[1]) * m, h: r > 0.5 ? hi : out[2] * (e < 0.74 ? ss(0, 0.1, e) : 1), z: 1100 * (m - 1), e}; };
function plane(o: Net, P: number, S: number, a: Air, tail: number) {
  const f1 = PI * ss(0.02, 0.2, P), f2 = PI * ss(0.15, 0.32, P), f3 = 1.36 * ss(0.27, 0.42, P), T = course(P, a), size = mix(1, 0.62, ss(0.1, 0.46, P)), hover = a.air * ss(0.9, 1, P), hx = T.h * S + 0.06 * sin(a.wind * 2.1) * hover, ch = cos(hx), sh = sin(hx), bank = (a.role > 0.5 ? -0.8 : 0.95) * sin(PI * clamp(T.e * 1.05)) * S + 0.12 * sin(a.wind * 1.7) * hover, cb = cos(bank), sb = sin(bank), tip = 0.5 * ss(0.3, 0.6, P), ct = cos(tip), st = sin(tip), mid = mix(HH, HH * 1.12, ss(0.1, 0.4, P)), rise = -46 * ss(0, 0.2, P) * (1 - ss(0.4, 0.7, P));
  const q3: V3 = [0, 0, 0], tri: V3[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const m of [1, -1]) for (const b of bits) { const V = b.q.map((q): V3 => { q3[0] = q[0]; q3[1] = q[1] < 0 ? 0 : q[1]; q3[2] = 0; if (b.f[0]) { about(q3, FOLDS[0], f1); q3[2] -= 0.9 * (f1 / PI); } if (b.f[1]) { about(q3, FOLDS[1], f2); q3[2] -= 1.8 * (f2 / PI); }
        /* the keel goes down and the wings come back up, a little higher than flat */
        if (b.f[2]) about(q3, FOLDS[2], f3 * 1.07); about(q3, 0, -f3);
        const x = q3[0] * m * size, y = (q3[1] - mid) * size, z = q3[2] * size, x1 = x * cb + z * sb, z1 = -x * sb + z * cb, y1 = y * ct + z1 * st, z2 = -y * st + z1 * ct; return [x1 * ch - y1 * sh + T.x * S, x1 * sh + y1 * ch + T.y + 5 * hover * sin(a.wind * 1.9), z2 + T.z + rise]; });
    for (let i = 1; i < V.length - 1; i++) { tri[0] = V[0]; tri[1] = V[i]; tri[2] = V[i + 1]; const [A, B, D] = tri, ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = D[0] - A[0], vy = D[1] - A[1], vz = D[2] - A[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const h = (hypot(nx, ny, nz) || 1) * m; nx /= h; ny /= h; nz /= h; [0, i, i + 1].forEach((k, j) => add(o, tri[j][0], tri[j][1], tri[j][2], b.q[k][0] * m, b.q[k][1] - HH, nx, ny, nz)); } }
  /* a thread of light behind it */
  o.soft = o.n;
  if (tail > 0.02 && P > (a.role > 0.5 ? 0.12 : 0.42)) { const N = 26, way = a.role > 0.5 ? 1 : -1, R = Array.from({length: N + 1}, (_, i) => course(clamp(max(P, 0.41) + way * 0.34 * (i / N) * min(1, tail * 1.6), 0.4, a.role > 0.5 ? 1 : 0.84), a)); for (let i = 0; i < N; i++) { const p = R[i], n = R[i + 1], dx = n.x - p.x, dy = n.y - p.y, l = hypot(dx, dy), m = 1 + p.z / 1100; if (l < 0.01 || l / m > 110) continue; const wx = (-dy / l) * 9 * m, wy = (dx / l) * 9 * m, u0 = i / N, u1 = (i + 1) / N, c = (t: typeof p, u: number, s: number) => add(o, (t.x + wx * s) * S, t.y + wy * s, t.z + 6, 2000 + u, s, tail, 0, 0); c(p, u0, -1); c(p, u0, 1); c(n, u1, -1); c(p, u0, 1); c(n, u1, 1); c(n, u1, -1); } }
}

/* ---------- flock: the sheet comes apart into small squares. Each one folds along its diagonal and beats its wings ---------- */
const FX = 12, FY = 16, CW = (TILE.W + 3) / FX, CH = (TILE.H + 3) / FY, rnd = (n: number) => { const s = sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const birds = Array.from({length: FX * FY}, (_, n) => { const i = n % FX, j = (n / FX) | 0; return {x: (i + 0.5) * CW - HW - 1.5, y: (j + 0.5) * CH - HH - 1.5, a: rnd(n), b: rnd(n + 300), c: rnd(n + 700), d: (i + j) % 2 ? 1 : -1}; });
function flock(o: Net, P: number, S: number, a: Air) {
  const E = far(a.half + 6, -84, 0.3), M: V3 = [40, -235, -250], home = a.role < 0.5;
  for (const b of birds) { /* the corner that points the way goes first, and its neighbours follow */
    const lead = 0.5 - 0.5 * ((b.x * S) / HW * 0.6 - (b.y / HH) * 0.4), t = clamp(P * 1.6 - lead * 0.5 - b.a * 0.1), e = t * t * (3 - 2 * t), u = 1 - e, loose = ss(0, 0.17, t), lift = sin(PI * clamp(t));
    /* they rise as one cloud that sways, and draw together far away. Only every third bird stays to be seen there */
    const sp = mix(1 + 0.22 * lift, 0.5, ss(0.5, 1, t)), sway = 34 * lift * sin(t * 5.2 + b.y * 0.011), sw = t * 5 + b.b * 6.283 + a.wind * 1.1 * ss(0.8, 1, t), R = 44 * lift + 46 * ss(0.7, 1, t), rest = b.c < 0.34 ? 1 : 1 - ss(0.72, 0.97, t); if (rest < 0.02) continue;
    const cx = 2 * u * e * M[0] + e * e * E[0] + b.x * S * sp + (cos(sw) * R * (b.c - 0.2) + sway) * loose, cy = 2 * u * e * M[1] + e * e * E[1] + b.y * mix(sp, 0.42, ss(0.45, 1, t)) + sin(sw * 0.9) * R * (b.a - 0.2) * loose, cz = 2 * u * e * M[2] * (0.6 + 0.8 * b.b) + e * e * E[2] + (b.c - 0.5) * 220 * lift;
    /* nose to the wind: each bird looks where it goes */
    const vx = 2 * M[0] * (1 - 2 * e) + 2 * e * E[0] + 120 * cos(t * 5.2 + b.y * 0.011) * lift, vy = 2 * M[1] * (1 - 2 * e) + 2 * e * E[1] * 1.6, way = home ? atan2(vx, -vy) : atan2(-vx, vy), head = (mix(way, -0.5, ss(0.78, 1, t)) + (b.b - 0.5) * 0.7) * S;
    const hx = CW / 2, hy = CH / 2, D = b.d * S, L = hypot(hx, hy), ux = (hx / L) * S, uy = (hy * D * S) / L; let turn = head - atan2(ux, -uy); turn = atan2(sin(turn), cos(turn)) * loose;
    const beat = loose * (0.18 + 0.95 * (0.5 + 0.5 * sin(t * 26 + b.a * 6.283 + a.wind * 9 * a.air))), roll = loose * (0.55 * sin(t * 4 + b.c * 6.283)), pitch = loose * (0.42 + 0.25 * cos(t * 4 + b.b * 6.283)), k = mix(1, 1.35 + 0.65 * b.c, loose) * rest, c1 = cos(turn), s1 = sin(turn), c2 = cos(roll), s2 = sin(roll), c3 = cos(pitch), s3 = sin(pitch), cf = cos(beat), sf = sin(beat);
    /* the fold runs from corner to corner. Then the wings sweep back and the tail draws in, so a square becomes a swallow */
    const nose: P2 = [ux * L, uy * L], tail: P2 = [-ux * L, -uy * L], back = 0.62 * loose * L, inn = 0.72 * loose * L;
    for (const s of [1, -1]) { const wing: P2 = [s * hx, -s * hy * (ux * uy > 0 ? 1 : -1)]; const fold = (q: P2, j: number): V3 => { const al = q[0] * ux + q[1] * uy - (j === 1 ? back : 0) + (j === 2 ? inn : 0), ac = -q[0] * uy + q[1] * ux, x = (al * ux - ac * cf * uy) * k, y = (al * uy + ac * cf * ux) * k, z = -abs(ac) * sf * k, x1 = x * c1 - y * s1, y1 = x * s1 + y * c1, x2 = x1 * c2 + z * s2, z2 = -x1 * s2 + z * c2, y3 = y1 * c3 - z2 * s3, z3 = y1 * s3 + z2 * c3; return [x2 + cx * S, y3 + cy, z3 + cz]; };
      const T = [nose, wing, tail], V = T.map(fold), [A, B, C] = V, ax = B[0] - A[0], ay = B[1] - A[1], az = B[2] - A[2], bx = C[0] - A[0], by = C[1] - A[1], bz = C[2] - A[2], area = (T[1][0] - T[0][0]) * (T[2][1] - T[0][1]) - (T[1][1] - T[0][1]) * (T[2][0] - T[0][0]); let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const h = (hypot(nx, ny, nz) || 1) * Math.sign(area || 1); T.forEach((q, i) => add(o, V[i][0], V[i][1], V[i][2], q[0] + b.x, q[1] + b.y, nx / h, ny / h, nz / h)); } }
}
export const SILK = silk;
export const FLY: Record<Fly, {net: (o: Net, P: number, S: number, a: Air, tail: number) => void; /* how fast it catches up with the day */ k: number; d: number; /* how early the leaving tile clears the middle */ pow: number}> = {
  breeze: {net: breeze, k: 24, d: 8.6, pow: 1.9}, plane: {net: plane, k: 13, d: 6.6, pow: 1.55}, flock: {net: flock, k: 20, d: 8.2, pow: 1.9},
};
