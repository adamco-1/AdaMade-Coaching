import React, {useEffect, useRef} from 'react';
import {hx} from '../lib/haptics';
import {Month, pageOf} from '../lib/months';
import {play} from '../lib/sound';
import {squircle} from '../lib/squircle';
import {useSeen} from '../ui/seen';
import type {MonthsP} from './Months';
import {Stage, full} from './Stage.web';
import {Scope, clamp, paper, put} from './kit';

const Y0 = 18; /* the rings stand above the page */
/* The page is flat up to a line. There it rolls up over a cylinder, so you see the foil on its back, and the next month lies under it */
const FRAG = `uniform vec4 uP;uniform float uK;
float box(vec2 p){float r=32.*1.6;vec2 q=abs(p-uP.xy-uP.zw*.5)-uP.zw*.5+r,m=max(q,0.);return pow(pow(m.x,3.5)+pow(m.y,3.5),1./3.5)+min(max(q.x,q.y),0.)-r;}
vec3 foil(vec2 p,float s){float a=p.x*.010+p.y*.006+s*2.;vec3 c=mix(vec3(.23,.11,.24),vec3(.66,.33,.42),smoothstep(-.6,.6,sin(a)));c=mix(c,vec3(1.,.78,.58),smoothstep(.45,1.,sin(a*1.4+1.2)));float l=sin((p.y+sin(p.x*.035)*7.*exp(-pow((p.x-uP.x-uP.z*.5)/90.,2.)))*1.25);return c*(.86+.16*l);}
vec4 shade(vec2 p){float in0=1.-smoothstep(-.7,.7,box(p));vec2 u=clamp((p-uP.xy)/uP.zw,0.,1.);
 vec3 nx=texture2D(tB,u).rgb,cu=texture2D(tA,u).rgb;if(uK<=.0005)return vec4(cu,1.)*in0;if(uK>=.9995)return vec4(nx,1.)*in0;
 float r=mix(20.,46.,smoothstep(0.,.45,uK));vec2 n=normalize(vec2(-.62*(1.-smoothstep(.1,.85,uK)),-1.));vec2 co=uP.xy+uP.zw;float mx=dot(uP.xy-co,n),F=mix(-4.,mx+r+30.,uK),s=dot(p-co,n),d=s-F;
 vec3 c;float a=in0;
 if(d<-r)c=nx*(1.-.55*exp((d+r)/(16.+r*.5)));
 else{float th=asin(clamp(-d/r,-1.,1.));
  if(d<=0.){float t1=th*r;vec2 m1=p+n*((F-t1)-s);c=texture2D(tA,clamp((m1-uP.xy)/uP.zw,0.,1.)).rgb*(1.-.35*sin(th));a=1.-smoothstep(-.7,.7,box(m1));vec3 un=nx*(1.-.5*exp((d+r)/18.));c=mix(un,c,a);a=max(a,in0);}
  else c=cu;
  float t2=(3.14159-(d<=0.?th:0.))*r+(d>0.?d:0.);vec2 m2=p+n*((F-t2)-s);float b2=box(m2),ba=1.-smoothstep(-.7,.7,b2);
  if(d>0.)c*=1.-.42*exp(-max(b2,0.)/14.)*step(0.,b2)*smoothstep(0.,.05,uK);
  float z=d<=0.?cos(th):1.,li=.62+.38*z+.5*pow(max(0.,1.-abs((d+r*.45)/(r*.5))),2.);c=mix(c,foil(m2,uK*1.5)*li,ba);a=max(a,ba);}
 float top=smoothstep(uP.y-1.,uP.y,p.y);return vec4(c,1.)*a*top;}`;
function draw(g: CanvasRenderingContext2D, p: Month, w: number) {
  const {cw, rh, top, h} = pageOf(w), q = g.createLinearGradient(0, 0, w, h), sm = w < 300; q.addColorStop(0, '#2B1F34'); q.addColorStop(1, '#221828'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  const nw = put(g, p.name, 20, 56, sm ? 25 : 30, {ff: 'FrauncesDisplay', al: 'left', tr: -0.026}); if (p.year) put(g, p.year, 28 + nw, 56, sm ? 13 : 15, {ff: 'OnestMedium', al: 'left', c: '#A79BA7'});
  const n = p.H.length, sw = put(g, n === 1 ? 'session' : 'sessions', w - 20, 55, sm ? 13 : 15, {ff: 'Onest', al: 'right', c: '#A79BA7'}); put(g, String(n), w - 27 - sw, 56, sm ? 22 : 26, {ff: 'FrauncesItalic', al: 'right', c: '#FFD3B4'});
  [...'MTWTFSS'].forEach((l, j) => put(g, l, 12 + cw * (j + 0.5), top, 13, {ff: 'OnestMedium', c: '#A79BA7'}));
  for (const d of p.days) { const k = p.lead + d.d - 1, x = 12 + cw * ((k % 7) + 0.5), y = top + 8 + rh * (Math.floor(k / 7) + 0.5), r = Math.min(cw, rh) * 0.43; g.beginPath(); g.arc(x, y, r, 0, 7);
    if (d.k === 't') { const z = g.createLinearGradient(x - r, y + r, x + r, y - r); z.addColorStop(0, '#E08A5E'); z.addColorStop(1, '#FFD9A0'); g.fillStyle = z; g.fill(); } else if (d.k === 'b' || d.k === 's') { g.fillStyle = d.k === 'b' ? 'rgba(255,143,180,.24)' : 'rgba(169,139,255,.24)'; g.fill(); }
    if (d.today) { g.beginPath(); g.arc(x, y, r + (d.k === 't' ? 2.5 : 0), 0, 7); g.strokeStyle = '#FFD3B4'; g.lineWidth = 1.5; g.stroke(); }
    put(g, String(d.d), x, y + 5, 15, {ff: d.k === 't' ? 'OnestSemi' : 'Onest', c: d.k === 't' ? '#1A1020' : d.k === 'f' ? '#6E6070' : '#CDC1C6'}); }
}
/* One sheet of paper for each month. Pull it to the left and the lower corner lifts: the page curls over the rings, and the next month is already there. Pull it to the right to bring the month before back down */
export function Months(o: MonthsP) {
  const {w, M, at} = o, H = pageOf(w).h, h = H + Y0 + 2, box = useRef<HTMLDivElement>(null), seen = useSeen(box, 0.5), now = useRef(o), api = useRef<{go: (i: number) => void; fresh: () => void; enter: () => void} | null>(null); now.current = o; const last = M.length - 1;
  const make = (c: Scope, el: HTMLDivElement) => {
    const [cv, top] = [...el.querySelectorAll('canvas')], pad = box.current!, s = Math.min(2.5, window.devicePixelRatio || 1), T = new Map<number, HTMLCanvasElement>(), end = () => now.current.M.length - 1; let q = 0, a = -1, b = -1, told = now.current.at; const sheet = new Path2D(squircle(w, H, 32));
    /* the pages are drawn when they are needed, and only the near ones are kept */
    const page = (i: number) => { let p = T.get(i); if (!p) { const {cv, g} = paper(w, H, s); draw(g, now.current.M[i], w); T.set(i, (p = cv)); for (const k of T.keys()) if (Math.abs(k - i) > 3) T.delete(k); } return p; };
    const paint = () => { if (!q) q = requestAnimationFrame(() => { q = 0; if (c.dead) return; const i = clamp(Math.floor(pos.x), 0, end()), k = pos.x < 0 ? 0 : clamp(pos.x - i), j = Math.min(end(), i + 1); if (G.ok) { if (i !== a) { a = i; G.tex(0, page(i)); } if (j !== b) { b = j; G.tex(1, page(j)); } G.draw({uP: [0, Y0, w, H], uK: i === end() ? Math.min(0.12, k) : k}); } else flat?.paint(); }); }; c.end(() => cancelAnimationFrame(q));
    const G = c.gl(cv, FRAG, ['tA', 'tB'], () => { a = b = -1; paint(); }), rings = (g: CanvasRenderingContext2D) => { g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const x = 28 + ((w - 56) / 11) * i; g.fillStyle = '#0C0813'; g.beginPath(); g.arc(x, Y0 + 11, 4, 0, 7); g.fill(); const l = g.createLinearGradient(x - 3, 0, x + 3, 0); l.addColorStop(0, '#6B5160'); l.addColorStop(0.45, '#FFE3D0'); l.addColorStop(1, '#8A6470'); g.strokeStyle = l; g.lineWidth = 3; g.beginPath(); g.moveTo(x, Y0 + 10); g.bezierCurveTo(x - 5, Y0 - 4, x - 4, Y0 - 16, x, Y0 - 16); g.bezierCurveTo(x + 4, Y0 - 16, x + 3, Y0 - 4, x, Y0 + 1); g.stroke(); } };
    /* without WebGL the months crossfade */
    const flat = G.ok ? null : c.canvas(top, g => { const i = clamp(Math.floor(pos.x), 0, end()), k = clamp(pos.x - i); g.save(); g.translate(0, Y0); g.clip(sheet); g.translate(0, -Y0); g.drawImage(page(i), 0, Y0, w, H); if (k > 0 && i < end()) { g.globalAlpha = k; g.drawImage(page(i + 1), 0, Y0, w, H); g.globalAlpha = 1; } g.restore(); rings(g); }); if (G.ok) c.canvas(top, rings);
    const pos = c.spring(told, paint, {k: 62, d: 14.5}), go = (n: number, v?: number) => { n = clamp(n, 0, end()); const ch = n !== told; if (Math.abs(n - pos.x) > 1.5) pos.set(n + (n > pos.x ? -1 : 1)); told = n; pos.to(n, v); if (ch) { play('whoosh', {vol: 0.35, rate: 1.4}); c.after(c.calm ? 0 : 420, () => { play('tick', {rate: 0.7, vol: 0.6}); hx.tap(); }); } };
    let s0 = 0, t = 0; const F = w * 0.86; c.drag(pad, {side: true, start: () => { s0 = pos.x; pos.set(pos.x); hx.tick(); }, move: dx => { let v = clamp(s0 - dx / F, s0 - 1, s0 + 1); if (v < 0) v = 0; if (v > end()) v = end() + Math.min(0.1, (v - end()) * 0.25); pos.set(v); const k = Math.floor(v * 10); if (k !== t) { t = k; hx.tick(); } }, end: (_x, _y, vx) => { const v = -vx / F, b = Math.round(s0), n = Math.abs(v) > 0.9 ? b + Math.sign(v) : Math.abs(pos.x - b) > 0.3 ? b + Math.sign(pos.x - b) : b; go(n, v * 0.8); if (told !== now.current.at) now.current.turn(told); },
      tap: (x, y) => { const {cw, rh, top} = pageOf(w), p = now.current.M[told], i = Math.floor((x - 12) / cw), r = Math.floor((y - Y0 - top - 8) / rh), d = r >= 0 && i >= 0 && i < 7 ? p.days[r * 7 + i - p.lead] : undefined; if (d?.h) { hx.tap(); play('tap'); now.current.onDay(d.h); } }});
    c.key(pad, k => { if (!k) return; const n = clamp(told + k, 0, end()); if (n !== told) { go(n); now.current.turn(n); } }); paint();
    return {go(i: number) { if (i !== told) go(i); }, fresh() { T.clear(); a = b = -1; paint(); }, /* the first time that you see it, the month before curls away */ enter() { if (!c.calm && told > 0 && told === end()) { pos.set(told - 0.72); pos.to(told, 0); } }};
  };
  useEffect(() => { api.current?.go(at); }, [at]); useEffect(() => { api.current?.fresh(); }, [M]); useEffect(() => { if (seen) api.current?.enter(); }, [seen]);
  return <div ref={box} role="slider" tabIndex={0} aria-label="Your months. Left and right arrows turn the page" aria-valuemin={0} aria-valuemax={last} aria-valuenow={at} aria-valuetext={`${M[at].name}, ${M[at].H.length} sessions`} style={{width: w, touchAction: 'pan-y', cursor: 'grab', borderRadius: 32}}><Stage w={w} h={h} make={make} api={api}><canvas aria-hidden style={{...full, pointerEvents: 'none'}} /><canvas aria-hidden style={{...full, pointerEvents: 'none'}} /></Stage></div>;
}
