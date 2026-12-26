/* Liquid glass. One shader, two homes: WebGL in the browser, Skia on iPhone and Android.
   A ball of glass sits on the screen. Every pixel inside it is looked up somewhere else in the picture behind:
   near the middle things are a little larger, towards the rim they bend, flip over and split into colours.
   ask(p)  the words behind the glass at p. r = the first headline, g = the second one, b = which word it is, 0 to 1.
   Units are points, y runs down. */
/* the room behind everything: light and beads, no words. It is soft, so a small picture of it is enough */
const ROOM = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 ramp(float v){
  v = clamp(v, 0.0, 1.0) * 4.0;
  vec3 c = mix(uC0, uC1, smoothstep(0.0, 1.0, v));
  c = mix(c, uC2, smoothstep(0.0, 1.0, v - 1.0));
  c = mix(c, uC3, smoothstep(0.0, 1.0, v - 2.0));
  return mix(c, uC4, smoothstep(0.0, 1.0, v - 3.0));
}
/* the room: one pool of light that rises from the floor to the ceiling as the glass goes up */
float pool(vec2 p){
  vec2 q = p / uRes; float t = uTime;
  float y = mix(1.16, -0.2, uRise), s = 0.94 + 0.05 * sin(t * 0.63);
  float a = exp(-pow((q.x - 0.5 - 0.12 * sin(t * 0.19)) / (0.55 * s), 2.0) - pow((q.y - y) / (0.4 * s), 2.0));
  float b = exp(-pow((q.x - 0.16 - 0.1 * sin(t * 0.11 + 2.0)) / 0.36, 2.0) - pow((q.y - mix(1.04, -0.05, uRise)) / 0.3, 2.0));
  float c = exp(-pow((q.x - 0.86 - 0.1 * cos(t * 0.14 + 1.0)) / 0.34, 2.0) - pow((q.y - mix(1.02, -0.04, uRise)) / 0.32, 2.0));
  return clamp((a + 0.42 * b + 0.4 * c) * uPow, 0.0, 1.0);
}
/* beads of light that leave the glass once it has settled */
vec3 beads(vec2 p){
  vec3 o = vec3(0.0);
  if (uBead < 0.01) return o;
  for (int i = 0; i < 9; i++) {
    float f = float(i), k = fract(uTime * (0.055 + 0.012 * hash(vec2(f, 3.0))) + f * 0.137), side = hash(vec2(f, 1.0)) - 0.5;
    vec2 c = uC + vec2(side * uRes.x * 1.1 * pow(k, 1.25) + 10.0 * sin(uTime * 0.7 + f * 2.0) * k, -uR * 0.5 - k * uRes.y * 0.46);
    float r = (3.0 + 13.0 * hash(vec2(f, 7.0))) * smoothstep(0.0, 0.32, k), d = length(p - c);
    float body = smoothstep(r, r - 1.4, d), rim = body * smoothstep(0.35, 1.0, d / max(r, 0.01));
    o += (mix(uC3, uC4, hash(vec2(f, 5.0))) * (0.14 * body + 0.62 * rim) + uC2 * 0.22 * exp(-max(d - r, 0.0) / 9.0)) * smoothstep(1.0, 0.62, k) * uBead;
  }
  return o;
}`;
const LIVE = `
vec3 room(vec2 p){ return ramp(pool(p)) + beads(p); }`;
const GLASS = `
/* a headline: each word comes out of a blur a moment after the one before it, and leaves the same way */
float say(vec2 p, float v, float second){
  if (v < 0.004) return 0.0;
  vec3 k = ask(p); float w = clamp(v * 1.7 - k.z * 0.7, 0.0, 1.0); w = w * w * (3.0 - 2.0 * w);
  float c = mix(k.x, k.y, second);
  if (w < 0.985) {
    float r = (1.0 - w) * 11.0;
    for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854; vec3 q = ask(p + vec2(cos(a), sin(a)) * r * (0.55 + 0.45 * mod(float(i), 2.0))); c += mix(q.x, q.y, second); }
    c /= 9.0;
  }
  return c * w;
}
vec3 scene(vec2 p, vec2 w){
  vec3 c = room(p);
  return mix(c, vec3(0.965, 0.914, 0.894), clamp(say(p, w.x, 0.0) + say(p, w.y, 1.0), 0.0, 1.0));
}
/* where the ball sends the eye, for a point rr from its middle (0) to its rim (1) */
float bend(float rr, float n){ float q = rr * rr * rr; q *= q; return rr * (uMag - (1.75 + n) * q * q * (0.55 + 0.45 * q)); }
vec3 glass(vec2 p){
  vec2 d = p - uC;
  /* it stretches a little along the way it is moving */
  float sp = length(uV); vec2 dir = sp > 0.001 ? uV / sp : vec2(0.0, 1.0); float st = 1.0 + min(sp, 1.0) * 0.12;
  float al = dot(d, dir); vec2 e = dir * (al / st) + (d - dir * al) * sqrt(st);
  float R = uR, L = length(e), rr = L / R;
  vec3 back = scene(p, vec2(uA, uB));
  /* its shadow, and the light it gathers below itself */
  float far = max(L - R, 0.0); vec2 sh = d - vec2(0.0, R * 0.16);
  back *= 1.0 - 0.42 * smoothstep(R * 1.35, R * 0.7, length(sh)) * uOn;
  back += uC2 * exp(-far / (R * 0.22)) * 0.16 * uOn;
  if (rr >= 1.0 + 1.5 / R) return back;
  vec2 u = L > 0.001 ? e / L : vec2(0.0);
  rr = min(rr, 1.0); float z = sqrt(max(1.0 - rr * rr, 0.0));
  /* six samples from red to blue, each bent a little more than the last */
  vec3 col = vec3(0.0), sum = vec3(0.0); float j = (hash(p) - 0.5) * 0.16;
  for (int i = 0; i < 6; i++) {
    float f = (float(i) + 0.5) / 6.0 + j * 0.5; vec3 m = clamp(vec3(1.6 - 3.2 * f, 1.0 - abs(f - 0.5) * 2.4, 3.2 * f - 1.6), 0.0, 1.0);
    vec2 q = uC + u * R * bend(rr, (f - 0.5) * uSplit);
    col += scene(q, vec2(uA * 0.9, uIn)) * m; sum += m;
  }
  col /= sum;
  /* colour hidden in the glass: it only shows while the glass is moving or lit */
  float ring = exp(-pow((length(e - vec2(0.0, -R * 0.5) * vec2(1.0, 1.0)) / R - 0.62) / 0.2, 2.0)) * smoothstep(1.0, 0.7, rr);
  col += (uC2 * 1.1 * ring + uC3 * 0.8 * exp(-pow((length(e - vec2(0.0, -R * 0.56)) / R - 0.46) / 0.14, 2.0)) * smoothstep(1.0, 0.75, rr)) * uGlow;
  /* clear glass is darker than the light behind it, so the rim can shine */
  col *= mix(0.62, 1.0, smoothstep(0.0, 0.5, uClear));
  /* thickness: darker shoulder, bright lip, a key light top left and its echo bottom right */
  col *= 1.0 - 0.3 * smoothstep(0.55, 0.97, rr) * (0.4 + 0.6 * clamp(0.5 + 0.5 * u.y, 0.0, 1.0));
  float fr = pow(1.0 - z, 3.2); vec3 n = vec3(u * rr, z); vec3 k1 = normalize(vec3(-0.45, -0.78, 0.44)), k2 = normalize(vec3(0.55, 0.72, 0.42));
  float s1 = pow(max(dot(n, k1), 0.0), 26.0), s2 = pow(max(dot(n, k2), 0.0), 34.0), lip = smoothstep(0.93, 0.985, rr) * smoothstep(1.0, 0.99, rr);
  vec3 warm = mix(uC3, vec3(1.0), 0.72);
  col += warm * (fr * 0.34 * (0.45 + 0.55 * max(dot(u, vec2(-0.5, -0.86)), 0.0)) + 0.5 * s1 + 0.24 * s2 + lip * (0.34 + 0.5 * pow(abs(dot(u, normalize(vec2(-0.55, -0.83)))), 3.0)));
  col += vec3(1.0) * 0.045 * smoothstep(1.0, 0.1, length(e - vec2(-R * 0.2, -R * 0.42)) / R);
  return mix(back, col, smoothstep(1.0 + 0.75 / R, 1.0 - 0.75 / R, L / R) * uOn);
}
vec3 shade(vec2 p){
  vec3 c = glass(p);
  c += (hash(p + fract(uTime)) - 0.5) / 255.0 * 1.6;
  return clamp(c, 0.0, 1.0);
}`;
/* everything the glass needs to know. f = one number, 2 = a point, 3 = a colour */
export const UNI = {uRes: 2, uC: 2, uV: 2, uR: 1, uTime: 1, uRise: 1, uPow: 1, uA: 1, uB: 1, uIn: 1, uOn: 1, uGlow: 1, uSplit: 1, uBead: 1, uMag: 1, uClear: 1, uC0: 3, uC1: 3, uC2: 3, uC3: 3, uC4: 3} as const;
export type Uni = Record<keyof typeof UNI, number | number[]>;
const decl = (pre: string) => Object.entries(UNI).map(([k, n]) => `uniform ${pre}${n === 1 ? 'float' : 'vec' + n} ${k};`).join('\n');
const WEB = `precision highp float;
${decl('')}
uniform float uDpr; uniform vec2 uPx;`, AT = 'vec2(gl_FragCoord.x, uPx.y - gl_FragCoord.y) / uDpr';
/* in the browser it takes two passes: the room at a low resolution, then the words and the glass at every pixel the screen has */
export const webRoom = `${WEB}${ROOM}${LIVE}
void main(){ vec2 p = ${AT}; gl_FragColor = vec4(room(p) * 0.8 + (hash(p + fract(uTime)) - 0.5) / 255.0, 1.0); }`;
export const webFrag = `${WEB}
uniform sampler2D uTex, uRoom;
vec3 ask(vec2 p){ vec2 q = p / uRes; if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return vec3(0.0); return texture2D(uTex, q).rgb; }
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 room(vec2 p){ vec2 q = clamp(p / uRes, 0.0, 1.0); return texture2D(uRoom, vec2(q.x, 1.0 - q.y)).rgb * 1.25; }
${GLASS}
void main(){ vec2 p = ${AT}; gl_FragColor = vec4(shade(p), 1.0); }`;
export const skiaFrag = `${decl('')}
uniform shader uTex; uniform float uDpr;
vec3 ask(vec2 p){ if (p.x < 0.0 || p.y < 0.0 || p.x > uRes.x || p.y > uRes.y) return vec3(0.0); return uTex.eval(p * uDpr).rgb; }
${ROOM}${LIVE}${GLASS}
vec4 main(vec2 p){ return vec4(shade(p), 1.0); }`;

/* Where everything is for a glass centre at (x, y). s = 0 while it is loose, 1 when it has become the small button.
   Both homes use this, so the drag feels the same on the web and on a phone. */
export type Stage = {W: number; H: number; y0: number; y1: number; r0: number; rm: number; r1: number};
export const stage = (W: number, H: number, top: number): Stage => { const r0 = Math.min(W * 0.66, 300), r1 = 37; return {W, H, r0, rm: Math.min(W * 0.41, H * 0.21), r1, y0: H + r0 - Math.min(176, H * 0.21), y1: Math.round(top + (H - top) * (H < 700 ? 0.21 : 0.3))}; };
export function pose(q: Stage, x: number, y: number, vx: number, vy: number, s: number, enter: number, t: number, still: boolean): Uni {
  'worklet';
  const mix = (a: number, b: number, k: number) => a + (b - a) * k, st = (a: number, b: number, v: number) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  const p = Math.max(-0.1, Math.min(1.15, (q.y0 - y) / (q.y0 - q.y1))), up = st(0, 0.42, p), k = Math.max(0, Math.min(1.06, s)), one = Math.min(1, k), slow = Math.max(0, 1 - s);
  const R = mix(mix(q.r0, q.rm, up), q.r1, k), c = st(0.02, 0.16, p) * (1 - st(0.3, 0.72, p)) * slow;
  return {uRes: [q.W, q.H], uC: [x, y + (1 - enter) * q.r0 * 0.7], uV: [vx * slow, vy * slow], uR: Math.max(8, R), uTime: still ? 9 : t, uRise: mix(st(0.1, 1, p) * 0.5, 1, one), uPow: mix(0.62, 0.95, one) * enter, uA: (1 - st(0.1, 0.4, p)) * enter * slow, uB: st(0.35, 0.82, one), uIn: Math.max(st(0.16, 0.36, p), one), uOn: Math.min(1, enter * 2), uGlow: 0.12 + 0.85 * c, uSplit: 0.55, uBead: still ? 0 : st(0.85, 1, one), uMag: mix(1, 0.8, one), uClear: mix(0.2 + 0.2 * up, 1, one), uC0: [0.047, 0.031, 0.075], uC1: [0.227, 0.106, 0.227], uC2: [0.635, 0.322, 0.416], uC3: [1, 0.753, 0.557], uC4: [1, 0.941, 0.863]};
}
/* the two headlines, laid out once for both homes */
export type Line = {t: string; it?: boolean; size: number; y: number; h: 0 | 1};
export function lines(W: number, H: number, y1: number): Line[] {
  const a = Math.min(62, W * 0.138), b = Math.min(54, W * 0.122), c = Math.min(76, W * 0.172), ya = Math.round(H * 0.23), yb = y1 + 37 + b * 1.25;
  return [{t: 'Stop Starting', size: a, y: ya, h: 0}, {t: 'Over.', size: a, y: ya + a * 1.06, h: 0}, {t: 'Start Making', size: b, y: yb, h: 1}, {t: 'Progress.', it: true, size: c, y: yb + c * 1.0, h: 1}];
}
