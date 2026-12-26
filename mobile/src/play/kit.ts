import {hx} from '../lib/haptics';

/* The small engine under the playful parts of the app, for the browser: one clock, springs that keep their speed, drags, a canvas and one shader helper.
   Only files that end in .web.tsx may use it. The iPhone and Android builds have a plain version of each part. */
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, st = (a: number, b: number, v: number) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
export const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const rgb = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((q, i) => Math.round(255 * mix(q, B[i], clamp(k)))).join()})`; };
export const pill = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => { const r = Math.max(0, Math.min(h, w) / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

/* one clock for everything. It stops when nothing moves */
type Tick = (dt: number, t: number) => void;
const live = new Set<Tick>(); let raf = 0, last = 0;
const loop = (t: number) => { const dt = clamp((t - last) / 1000, 0, 0.034); last = t; for (const f of [...live]) if (live.has(f)) f(dt, t / 1000); raf = live.size ? requestAnimationFrame(loop) : 0; };
export const tick = (f: Tick) => { live.add(f); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } return () => { live.delete(f); }; };

export type Spring = {x: number; v: number; t: number; to: (t: number, v?: number) => Spring; set: (x: number) => Spring};
export type Uni = Record<string, number | number[]>;
export type Shader = {ok: boolean; tex: (i: number, src: TexImageSource) => void; draw: (u: Uni) => void; cv?: HTMLCanvasElement};
export type Scope = ReturnType<typeof scope>;
/* everything a part starts, it also stops */
export function scope(root: HTMLElement, w: number, h: number, calm: boolean) {
  const off: (() => void)[] = []; let dead = false;
  const at = (e: PointerEvent) => { const r = root.getBoundingClientRect(), z = r.width / w || 1; return [(e.clientX - r.left) / z, (e.clientY - r.top) / z] as const; };
  const c = {
    root, w, h, calm, at, get dead() { return dead; }, end: (f: () => void) => { off.push(f); },
    tick: (f: Tick) => { const x = tick(f); off.push(x); return x; },
    on: (el: EventTarget, ev: string, f: (e: any) => void, o?: AddEventListenerOptions) => { el.addEventListener(ev, f, o); off.push(() => el.removeEventListener(ev, f, o)); },
    after: (ms: number, f: () => void) => { const t = window.setTimeout(() => !dead && f(), ms); off.push(() => clearTimeout(t)); return t; },
    /* a spring keeps its speed when it is caught or let go */
    spring(x: number, cb: (x: number) => void, {k = 150, d = 24} = {}): Spring {
      let stop: (() => void) | null = null;
      const s: Spring = {x, v: 0, t: x, to(t, v) { s.t = t; if (v !== undefined) s.v = v; if (calm) { s.x = t; s.v = 0; cb(t); return s; }
        if (!stop) stop = c.tick(dt => { for (let i = 0, q = dt / 4; i < 4; i++) { s.v += (-k * (s.x - s.t) - d * s.v) * q; s.x += s.v * q; } if (Math.abs(s.x - s.t) < 0.0015 * (1 + Math.abs(s.t) * 0.02) && Math.abs(s.v) < 0.01 * (1 + Math.abs(s.t) * 0.1)) { s.x = s.t; s.v = 0; stop?.(); stop = null; } cb(s.x); }); return s; },
        set(q) { stop?.(); stop = null; s.x = s.t = q; s.v = 0; cb(q); return s; }}; return s; },
    run(ms: number, f: (u: number) => void, done?: () => void, ease = (u: number) => 1 - (1 - u) ** 4) { if (calm) { f(1); done?.(); return () => {}; } let t = 0; const x = c.tick(dt => { t += (dt * 1000) / ms; f(ease(Math.min(1, t))); if (t >= 1) { x(); done?.(); } }); return x; },
    /* finger down to finger up, one to one, with the speed at release. `side`: a thumb that scrolls the page past does not start it */
    drag(el: HTMLElement, o: {side?: boolean; start?: (x: number, y: number) => boolean | void; move?: (dx: number, dy: number, x: number, y: number) => void; end?: (dx: number, dy: number, vx: number, vy: number) => void; tap?: (x: number, y: number) => void}) {
      let id: number | null = null, on = false, x0 = 0, y0 = 0, lx = 0, ly = 0, lt = 0, vx = 0, vy = 0, far = 0; const wake = () => { if (!on) on = o.start?.(x0, y0) !== false; return on; };
      c.on(el, 'pointerdown', (e: PointerEvent) => { if (id !== null || e.button > 0) return; [x0, y0] = [lx, ly] = at(e); id = e.pointerId; on = false; lt = e.timeStamp; vx = vy = far = 0; try { el.setPointerCapture(id); } catch {} if (!o.side && !wake()) id = null; });
      c.on(el, 'pointermove', (e: PointerEvent) => { if (e.pointerId !== id) return; const [x, y] = at(e), dt = Math.max(1, e.timeStamp - lt); far = Math.max(far, Math.hypot(x - x0, y - y0)); if (!on) { if (Math.abs(x - x0) < 6 || Math.abs(x - x0) < Math.abs(y - y0)) return; if (!wake()) { id = null; return; } } vx = vx * 0.6 + ((x - lx) / dt) * 400; vy = vy * 0.6 + ((y - ly) / dt) * 400; lx = x; ly = y; lt = e.timeStamp; o.move?.(x - x0, y - y0, x, y); });
      const up = (e: PointerEvent) => { if (e.pointerId !== id) return; id = null; if (e.timeStamp - lt > 90) vx = vy = 0; if (far < 7 && o.tap && e.type === 'pointerup') { o.tap(x0, y0); if (on) o.end?.(0, 0, 0, 0); } else if (on) o.end?.(lx - x0, ly - y0, vx, vy); on = false; }; c.on(el, 'pointerup', up); c.on(el, 'pointercancel', up); },
    /* arrows give 1 or -1, Enter and the space bar give 0 */
    key(el: HTMLElement, f: (k: number) => void) { c.on(el, 'keydown', (e: KeyboardEvent) => { const k = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Enter: 0, ' ': 0}[e.key]; if (k !== undefined) { e.preventDefault(); f(k); } }); },
    /* a canvas that draws once for each frame in which something changed. Safari empties a canvas in the background, so it draws again when you come back */
    canvas(cv: HTMLCanvasElement, draw: (g: CanvasRenderingContext2D) => void, cw = w, ch = h) { const d = Math.min(3, window.devicePixelRatio || 1), g = cv.getContext('2d')!; cv.width = Math.round(cw * d); cv.height = Math.round(ch * d); let q = 0; const go = () => { q = 0; if (dead) return; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, cw, ch); g.globalAlpha = 1; draw(g); }, paint = () => { if (!q) q = requestAnimationFrame(go); }; off.push(() => cancelAnimationFrame(q)); c.on(document, 'visibilitychange', paint); c.on(window, 'pageshow', paint); document.fonts?.ready.then(paint); paint(); return {paint, g}; },
    buzz: () => hx.tick(),
    /* a shader over the whole part. `shade` gives the colour of a point, with its cover in a, already multiplied. Points count down from the top */
    gl(cv: HTMLCanvasElement, frag: string, texs: string[], back?: () => void): Shader {
      const g = cv.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false}); if (!g) return {ok: false, tex() {}, draw() {}};
      const D = Math.min(2.5, window.devicePixelRatio || 1); let rest: any = 0, sharp = false, d = D, slow = 0, n = 0, pt = 0, lost = false, L: Record<string, WebGLUniformLocation | null> = {}, T: WebGLTexture[] = [], p: WebGLProgram; const src: (TexImageSource | null)[] = texs.map(() => null);
      const HEAD = 'precision highp float;uniform vec2 uRes;uniform float uDpr;uniform vec2 uPx;\nfloat hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\nfloat noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}\nfloat fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}\n' + texs.map(t => `uniform sampler2D ${t};`).join('');
      const loc = (k: string) => (k in L ? L[k] : (L[k] = g.getUniformLocation(p, k))), size = (d: number) => { cv.width = Math.round(w * d); cv.height = Math.round(h * d); g.viewport(0, 0, cv.width, cv.height); g.uniform1f(loc('uDpr'), d); g.uniform2f(loc('uPx'), cv.width, cv.height); g.uniform2f(loc('uRes'), w, h); };
      const put = (i: number) => { const s = src[i]; if (!s) return; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, T[i]); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, s); };
      const init = () => { L = {}; p = g.createProgram()!; for (const [t, s] of [[g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, HEAD + frag + '\nvoid main(){vec2 p=vec2(gl_FragCoord.x,uPx.y-gl_FragCoord.y)/uDpr;gl_FragColor=shade(p);}']] as [number, string][]) { const q = g.createShader(t)!; g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS) && !g.isContextLost()) console.warn(g.getShaderInfoLog(q)); g.attachShader(p, q); }
        g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return false; g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
        T = texs.map((t, i) => { const x = g.createTexture()!; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, x); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); g.uniform1i(loc(t), i); return x; }); size(d); src.forEach((_, i) => put(i)); return true; };
      if (!init()) { g.getExtension('WEBGL_lose_context')?.loseContext(); return {ok: false, tex() {}, draw() {}}; }
      c.on(cv, 'webglcontextlost', e => { e.preventDefault(); lost = true; }); c.on(cv, 'webglcontextrestored', () => { lost = false; if (!dead && init()) back?.(); }); if (back) { c.on(document, 'visibilitychange', back); c.on(window, 'pageshow', back); }
      off.push(() => { clearTimeout(rest); g.getExtension('WEBGL_lose_context')?.loseContext(); });
      return {cv, ok: true, tex(i, s) { src[i] = s; if (!lost) put(i); },
        /* a slow phone moves it with fewer pixels, and it is sharp again as soon as it stands still */
        draw(u) { if (lost || dead) return; clearTimeout(rest); if (sharp) { sharp = false; size(d); } if (d < D) rest = setTimeout(() => { if (lost || dead) return; sharp = true; size(D); g.drawArrays(g.TRIANGLES, 0, 3); }, 180); const now = performance.now(), dt = now - pt; pt = now; if (n++ > 20 && dt < 200) { slow = slow * 0.92 + (dt > 25 ? 0.08 : 0); if (slow > 0.6 && d > D * 0.6) { d = Math.max(D * 0.55, d * 0.8); slow = n = 0; size(d); } } for (const k in u) { const v = u[k], l = loc(k); if (!l) continue; if (typeof v === 'number') g.uniform1f(l, v); else if (v.length === 2) g.uniform2fv(l, v); else if (v.length === 3) g.uniform3fv(l, v); else g.uniform4fv(l, v); } g.drawArrays(g.TRIANGLES, 0, 3); }}; },
    stop() { dead = true; for (const f of off.splice(0)) try { f(); } catch {} },
  };
  return c;
}
/* a canvas that is not on the page, to draw a texture on */
export const paper = (w: number, h: number, s: number) => { const cv = document.createElement('canvas'); cv.width = Math.round(w * s); cv.height = Math.round(h * s); const g = cv.getContext('2d')!; g.scale(s, s); return {cv, g}; };
/* one line of words on a canvas */
export const put = (g: CanvasRenderingContext2D, t: string, x: number, y: number, s: number, {ff = 'OnestSemi', c = '#EFE6E4', al = 'center' as CanvasTextAlign, a = 1, tr = 0} = {}) => { if (a <= 0) return 0; const was = g.globalAlpha; g.globalAlpha = was * Math.min(1, a); g.font = `${s}px ${ff}`; try { (g as any).letterSpacing = s * tr + 'px'; } catch {} g.fillStyle = c; g.textAlign = al; g.fillText(t, x, y); g.globalAlpha = was; return g.measureText(t).width; };
