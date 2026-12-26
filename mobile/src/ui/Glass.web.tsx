import React, {memo, useEffect, useRef} from 'react';
import type {SharedValue} from 'react-native-reanimated';
import {F} from '../theme';
import {Stage, UNI, lines, pose, webFrag} from '../lib/glass';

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
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; el.prepend(cv);
    const pr = g.createProgram()!; for (const [t, src] of [[g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, webFrag]] as const) { const h = g.createShader(t)!; g.shaderSource(h, src); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(h)); cv.remove(); P.current.onFail?.(); return; } g.attachShader(pr, h); }
    g.linkProgram(pr); g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const q = P.current.q, full = Math.min(3, window.devicePixelRatio || 1); let d = Math.min(2, full), raf = 0, last = 0, slow = 0, n = 0, dead = false, t0 = performance.now(), lx = P.current.x.value, ly = P.current.y.value, vx = 0, vy = 0;
    const loc: Record<string, WebGLUniformLocation | null> = {}; for (const k of [...Object.keys(UNI), 'uDpr', 'uPx']) loc[k] = g.getUniformLocation(pr, k);
    const size = () => { cv.width = Math.round(q.W * d); cv.height = Math.round(q.H * d); g.viewport(0, 0, cv.width, cv.height); g.uniform1f(loc.uDpr, d); g.uniform2f(loc.uPx, cv.width, cv.height); };
    const tex = g.createTexture(); const put = () => { if (dead) return; g.bindTexture(g.TEXTURE_2D, tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, paint(q, Math.max(2, full))); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); };
    size(); put(); document.fonts?.ready.then(put);
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw); const dt = last ? now - last : 16; last = now;
      /* a phone that cannot keep up gets fewer pixels, never fewer frames */
      if (n++ > 20 && dt < 200) { slow = slow * 0.92 + (dt > 24 ? 1 : 0) * 0.08; if (slow > 0.6 && d > 0.8) { d = Math.max(0.75, d * 0.75); slow = 0; n = 0; size(); } }
      const c = P.current, x = c.x.value, y = c.y.value, k = Math.min(1, dt / 70); vx += (((x - lx) / Math.max(8, dt)) * 0.5 - vx) * k; vy += (((y - ly) / Math.max(8, dt)) * 0.5 - vy) * k; lx = x; ly = y;
      const u = pose(c.q, x, y, c.calm ? 0 : vx, c.calm ? 0 : vy, c.s.value, c.enter.value, (now - t0) / 1000 + 4, c.calm);
      for (const key in u) { const v = u[key as keyof typeof UNI]; if (typeof v === 'number') g.uniform1f(loc[key], v); else if (v.length === 2) g.uniform2fv(loc[key], v); else g.uniform3fv(loc[key], v); }
      g.drawArrays(g.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(draw); const lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(raf); cv.style.display = 'none'; P.current.onFail?.(); }; cv.addEventListener('webglcontextlost', lost);
    return () => { dead = true; cancelAnimationFrame(raf); cv.removeEventListener('webglcontextlost', lost); g.getExtension('WEBGL_lose_context')?.loseContext(); cv.remove(); };
  }, [p.q.W, p.q.H]);
  return <div ref={box} aria-hidden style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', background: '#0C0813'}} />;
});
