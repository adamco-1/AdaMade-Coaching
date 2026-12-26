import React, {memo, useEffect, useRef} from 'react';
import type {SharedValue} from 'react-native-reanimated';
import {F} from '../theme';
import {Stage, UNI, lines, pose, webFrag, webRoom} from '../lib/glass';
import {pace} from '../lib/pace';

export type GlassP = {q: Stage; x: SharedValue<number>; y: SharedValue<number>; s: SharedValue<number>; enter: SharedValue<number>; calm: boolean; onFail?: () => void};
/* the words, painted once: red is the first headline, green the second, blue says which word */
function paint(q: Stage, d: number) {
  const c = document.createElement('canvas'); c.width = Math.round(q.W * d); c.height = Math.round(q.H * d); const g = c.getContext('2d')!; g.scale(d, d); g.globalCompositeOperation = 'lighter'; g.textBaseline = 'alphabetic'; const L = lines(q.W, q.H, q.y1);
  for (const h of [0, 1]) { const all = L.filter(l => l.h === h).flatMap(l => l.t.split(' ')).length; let n = 0; for (const l of L.filter(k => k.h === h)) { g.font = `${l.size}px ${l.it ? F.italic : F.display}`; (g as any).letterSpacing = `${l.size * -0.028}px`; const w = g.measureText(l.t).width; let x = (q.W - w) / 2; g.fillStyle = h ? '#0f0' : '#f00'; g.fillText(l.t, x, l.y);
    l.t.split(' ').forEach((t, i, a) => { const ww = g.measureText(t + (i < a.length - 1 ? ' ' : '')).width, b = Math.round((n++ / Math.max(1, all - 1)) * 255); g.fillStyle = `rgb(0,0,${b})`; g.fillRect(i ? x : 0, l.y - l.size * 0.84, i < a.length - 1 ? ww + (i ? 0 : x) : q.W, l.size * 1.06); x += ww; }); } }
  return c;
}
export const Glass = memo(function Glass(p: GlassP) {
  const box = useRef<any>(null), P = useRef(p); P.current = p;
  useEffect(() => {
    const el = box.current as HTMLElement, cv = document.createElement('canvas'), g = cv.getContext('webgl', {alpha: false, antialias: false, powerPreference: 'high-performance'}); if (!el || !g) { P.current.onFail?.(); return; }
    const q = P.current.q, d = Math.min(3, window.devicePixelRatio || 1), W = Math.round(q.W * d), H = Math.round(q.H * d); cv.width = W; cv.height = H;
    /* one pixel of the picture is exactly one pixel of the screen, so the letters stay sharp */
    cv.style.cssText = `position:absolute;left:0;top:0;width:${W / d}px;height:${H / d}px;display:block`; el.prepend(cv);
    const make = (src: string) => { const pr = g.createProgram()!; for (const [t, x] of [[g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, src]] as const) { const h = g.createShader(t)!; g.shaderSource(h, x); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(h)); return null; } g.attachShader(pr, h); } g.bindAttribLocation(pr, 0, 'a'); g.linkProgram(pr); const loc: Record<string, WebGLUniformLocation | null> = {}; for (const k of [...Object.keys(UNI), 'uDpr', 'uPx', 'uTex', 'uRoom']) loc[k] = g.getUniformLocation(pr, k); return {pr, loc}; };
    const back = make(webRoom), front = make(webFrag); if (!back || !front) { cv.remove(); P.current.onFail?.(); return; }
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    let raf = 0, last = 0, dead = false, t0 = performance.now(), lx = P.current.x.value, ly = P.current.y.value, vx = 0, vy = 0, rd = Math.min(d, 1.5), rw = 0, rh = 0;
    const tex = () => { const x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return x; };
    g.activeTexture(g.TEXTURE1); const room = tex(), fb = g.createFramebuffer(); g.activeTexture(g.TEXTURE0); tex(); g.useProgram(front.pr); g.uniform1i(front.loc.uTex, 0); g.uniform1i(front.loc.uRoom, 1);
    const size = (v: number) => { rd = v; rw = Math.round(q.W * rd); rh = Math.round(q.H * rd); g.activeTexture(g.TEXTURE1); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, rw, rh, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, room, 0); g.bindFramebuffer(g.FRAMEBUFFER, null); g.activeTexture(g.TEXTURE0); };
    const put = () => { if (dead) return; g.activeTexture(g.TEXTURE0); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, paint(q, d)); };
    size(rd); put(); document.fonts?.ready.then(put);
    /* a phone that cannot keep up gets a softer room. The words never lose a pixel */
    const step = pace(rd, 0.5, size), send = (p: typeof back, u: ReturnType<typeof pose>, e: number, w: number, h: number) => { g.useProgram(p!.pr); const {loc} = p!; g.uniform1f(loc.uDpr, e); g.uniform2f(loc.uPx, w, h); for (const key in u) { const v = u[key as keyof typeof UNI]; if (!loc[key]) continue; if (typeof v === 'number') g.uniform1f(loc[key], v); else if (v.length === 2) g.uniform2fv(loc[key], v); else g.uniform3fv(loc[key], v); } g.viewport(0, 0, w, h); g.drawArrays(g.TRIANGLES, 0, 3); };
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw); const dt = last ? now - last : 16; last = now;
      step(dt);
      const c = P.current, x = c.x.value, y = c.y.value, k = Math.min(1, dt / 70); vx += (((x - lx) / Math.max(8, dt)) * 0.5 - vx) * k; vy += (((y - ly) / Math.max(8, dt)) * 0.5 - vy) * k; lx = x; ly = y;
      const u = pose(c.q, x, y, c.calm ? 0 : vx, c.calm ? 0 : vy, c.s.value, c.enter.value, (now - t0) / 1000 + 4, c.calm);
      g.bindFramebuffer(g.FRAMEBUFFER, fb); send(back, u, rd, rw, rh); g.bindFramebuffer(g.FRAMEBUFFER, null); send(front, u, d, W, H);
    };
    raf = requestAnimationFrame(draw); const lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(raf); cv.style.display = 'none'; P.current.onFail?.(); }; cv.addEventListener('webglcontextlost', lost);
    return () => { dead = true; cancelAnimationFrame(raf); cv.removeEventListener('webglcontextlost', lost); g.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove(); };
  }, [p.q.W, p.q.H]);
  return <div ref={box} aria-hidden style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', background: '#0C0813'}} />;
});
