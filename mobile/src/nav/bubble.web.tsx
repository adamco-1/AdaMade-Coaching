import React, {ReactNode, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {useApp} from '../lib/store';
import {hex} from '../lens/stage';
import {play} from '../lib/sound';
import {C, LIGHTS} from '../theme';

/* Homepage, Journey and Progress open inside a bubble that starts where your finger was. Its edge is a sound wave: three soft waves in your
   colours, one behind the other. The page itself is cut along the same line (front), so its words and the edge always agree.
   Adam wants the wave for these three only: every other button uses move() below. */
const FRAG = `precision highp float;uniform vec2 uRes,uPx;uniform float uDpr;uniform vec4 uW,uF;uniform vec3 uPal[4]; /* uW: centre, size. uF: clock, height of the wave, how far it is open, strength */
vec3 pal(float a){float t=fract(a)*4.;return t<1.?mix(uPal[0],uPal[1],smoothstep(0.,1.,t)):t<2.?mix(uPal[1],uPal[2],smoothstep(0.,1.,t-1.)):t<3.?mix(uPal[2],uPal[3],smoothstep(0.,1.,t-2.)):mix(uPal[3],uPal[0],smoothstep(0.,1.,t-3.));}
float lobe(float a,float t,float k){return .55*sin((4.+k)*a+(2.1+k*.5)*t+k*2.)+.45*sin((7.+k)*a-(2.9-k*.4)*t+k);}
float edge(vec2 p){vec2 v=p-uW.xy;return length(v)-uW.z-uF.y*lobe(atan(v.y,v.x),uF.x,0.);}
vec4 over(vec4 a,vec4 b){return b+a*(1.-b.a);}
void main(){vec2 p=vec2(gl_FragCoord.x,uPx.y-gl_FragCoord.y)/uDpr;float e=edge(p);vec2 g=vec2(edge(p+vec2(1.,0.))-e,edge(p+vec2(0.,1.))-e);float m=clamp(length(g),1.,2.4);vec2 n=g/max(length(g),1e-3);e/=m;if(length(p-uW.xy)<uW.z*.45)e=min(e,-60.);
  float up=.45+.55*max(dot(n,vec2(-.5,-.86)),0.),fade=uF.w,bd=min(46.,uW.z*.5);vec4 o=vec4(0.);
  if(e<0.){float x=clamp(1.+e/bd,0.,1.),rim=smoothstep(.25,.95,x)*(1.-smoothstep(.95,1.,x)),w=pow(x,7.)*up*.62*fade;o=vec4(pal(atan(n.y,n.x)/6.283+p.x*.0016)*rim*.40*fade,rim*.10*fade);o=over(o,vec4(vec3(w),w));}
  else{o=vec4(0.,0.,0.,.42*exp(-e/20.));
    float a=atan(p.y-uW.y,p.x-uW.x);for(int k=2;k>0;k--){float f=float(k),e2=length(p-uW.xy)-uW.z*(1.+.05*f)-8.*f-uF.y*1.25*lobe(a,uF.x,f),q=smoothstep(1.,-1.,e2)*.80*fade;vec3 t=k==2?uPal[3]:uPal[2];o=over(o,vec4(t*(.20+.55*exp(min(e2,0.)/16.))*q,.38*q));}
    o.rgb+=pal(atan(n.y,n.x)/6.283)*exp(-e/26.)*.16*fade;}
  float l=.42*exp(-e*e/1.6)*fade;o=over(o,vec4(vec3(mix(.8,1.,up)*l),l));gl_FragColor=o;}`;
const lobe = (a: number, t: number) => 0.55 * Math.sin(4 * a + 2.1 * t) + 0.45 * Math.sin(7 * a - 2.9 * t), ease = (u: number) => 1 - (1 - u ** 1.6) ** 2.2;
/* where the last touch was */
let tap = {x: 0, y: 0, t: -1e9}, host: HTMLElement | null = null, stopNow: (() => void) | null = null;
if (typeof window !== 'undefined') window.addEventListener('pointerdown', e => { tap = {x: e.clientX, y: e.clientY, t: performance.now()}; }, {capture: true, passive: true});
let gl: {g: WebGLRenderingContext; cv: HTMLCanvasElement; u: (n: string) => WebGLUniformLocation | null} | null = null;
const make = () => {
  if (gl && !gl.g.isContextLost()) return gl; gl?.cv.remove(); gl = null; if (!host) return null; const cv = document.createElement('canvas'), g = cv.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false}); if (!g) return null; const p = g.createProgram()!;
  for (const [t, s] of [[g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, FRAG]] as const) { const h = g.createShader(t)!; g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(h)); return null; } g.attachShader(p, h); }
  g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:none'; host.append(cv); const L: Record<string, WebGLUniformLocation | null> = {}; return (gl = {g, cv, u: n => (n in L ? L[n] : (L[n] = g.getUniformLocation(p, n)))});
};
/* el is cut to the inside of the bubble */
export function bubble(el: HTMLElement, done?: () => void) {
  stopNow?.(); const calm = useApp.getState().calm || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm) { const a = el.animate([{opacity: 0}, {opacity: 1}], {duration: 160, easing: 'ease-out'}); a.onfinish = () => done?.(); return; }
  const r = (host || el).getBoundingClientRect(), w = r.width, h = r.height; let x = tap.x - r.left, y = tap.y - r.top; if (performance.now() - tap.t > 1500 || x < 0 || y < 0 || x > w || y > h) { x = w / 2; y = h / 2; }
  const far = Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y)) + 40, G = make(), ms = BUBBLE, R = LIGHTS[useApp.getState().light], P = useApp.getState().light === 'lantern' ? ['#FFA36B', '#FFD9A0', '#FF8FB4', '#A98BFF'] : [R.ramp[3], R.ramp[4], R.ramp[2], R.ramp[3]];
  if (G) { const d = Math.min(2, window.devicePixelRatio || 1); G.cv.width = Math.round(w * d); G.cv.height = Math.round(h * d); G.cv.style.display = 'block'; const {g, u} = G; g.viewport(0, 0, G.cv.width, G.cv.height); g.uniform1f(u('uDpr'), d); g.uniform2f(u('uPx'), G.cv.width, G.cv.height); g.uniform2f(u('uRes'), w, h); g.uniform3fv(u('uPal[0]'), P.flatMap(hex)); }
  play('whoosh', {vol: 0.22, rate: 0.9}); let raf = 0, t0 = 0;
  const frame = (k: number) => { const s = ease(k), rad = 6 + (far - 6) * s, z = Math.max(0, Math.min(1, (k - 0.55) / 0.45)), amp = Math.min(rad * 0.09, 26) * (0.25 + 0.75 * (1 - z * z * (3 - 2 * z))), t = (k * 1050) / 1000, pt: string[] = [];
    for (let i = 0; i < 96; i++) { const a = (i / 96) * Math.PI * 2 - Math.PI, l = Math.max(0, rad + amp * lobe(a, t)); pt.push(`${(x + Math.cos(a) * l).toFixed(1)} ${(y + Math.sin(a) * l).toFixed(1)}`); }
    el.style.clipPath = `path("M${pt.join('L')}Z")`;
    if (G) { const {g, u} = G; g.uniform4f(u('uW'), x, y, rad, 0); g.uniform4f(u('uF'), t, amp, s, 1 - s * s); g.drawArrays(g.TRIANGLES, 0, 3); } };
  const end = () => { cancelAnimationFrame(raf); stopNow = null; if (G) G.cv.style.display = 'none'; el.style.clipPath = ''; done?.(); };
  const go = (n: number) => { if (!t0) t0 = n; const k = Math.min(1, (n - t0) / ms); frame(k); if (k < 1) raf = requestAnimationFrame(go); else end(); }; stopNow = end; frame(0); raf = requestAnimationFrame(go);
}
const BUBBLE = 960;
/* the waves are drawn above the pages and below sheets and messages */
export function BubbleHost() { const r = useRef<HTMLDivElement>(null); useEffect(() => { host = r.current; return () => { gl?.g.getExtension('WEBGL_lose_context')?.loseContext(); gl = null; host = null; }; }, []); return <div ref={r} aria-hidden style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 5}} />; }

/* Every other page, and the rest, moves quietly: deeper comes from the right or from below, back goes the same way out. No wave. */
const CURVE = 'cubic-bezier(.22,1,.36,1)', AWAY = {side: 'translate3d(44px,0,0)', up: 'translate3d(0,44px,0)', fade: 'none'};
export type Way = keyof typeof AWAY;
function move(el: HTMLElement, to: 'in' | 'out', way: Way, done?: () => void) {
  const calm = useApp.getState().calm || matchMedia('(prefers-reduced-motion: reduce)').matches, off = {opacity: 0, transform: calm ? 'none' : AWAY[way]}, on = {opacity: 1, transform: 'none'};
  el.getAnimations().forEach(a => { a.onfinish = null; a.cancel(); });
  el.animate(to === 'in' ? [off, on] : [on, off], {duration: calm ? 160 : to === 'in' ? PAGE.open : PAGE.close, easing: to === 'in' ? CURVE : 'cubic-bezier(.4,0,.7,.6)', fill: to === 'in' ? 'none' : 'forwards'}).onfinish = () => done?.();
}
export const PAGE = {open: 340, close: 240};
const WAY: Record<string, Way> = {Workout: 'up', Plan: 'up', Me: 'side'};
/* every page of the stack is wrapped in this */
let begun = false;
function Layer({children, navigation, way}: {children: ReactNode; navigation: any; way: Way}) {
  const r = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (begun && r.current) move(r.current, 'in', way); begun = true; return navigation.addListener('beforeRemove', (e: any) => { if (/POP|GO_BACK/.test(e.data.action.type) && r.current) move(r.current, 'out', way); }); }, []);
  return <div ref={r} data-page style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', backgroundColor: C.bg}}>{children}</div>;
}
export const layer = (p: any) => <Layer navigation={p.navigation} way={WAY[p.route.name] || 'fade'}>{p.children}</Layer>;
/* the same for a layer inside a page, like the rest. It keeps the last thing it showed until it has gone */
export function Over({on, children}: {on: boolean; children: ReactNode}) {
  const r = useRef<HTMLDivElement>(null), [up, setUp] = useState(on), keep = useRef(children), now = useRef(on); if (on) keep.current = children; now.current = on; if (on && !up) setUp(true);
  useLayoutEffect(() => { if (!r.current) return; if (on) move(r.current, 'in', 'up'); else move(r.current, 'out', 'up', () => { if (!now.current) setUp(false); }); }, [on, up]);
  return up ? <div ref={r} style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', backgroundColor: C.bg, zIndex: 3, pointerEvents: on ? 'auto' : 'none'}}>{keep.current}</div> : null;
}
