import React, {useEffect, useRef} from 'react';
import {hx} from '../lib/haptics';
import {Mile, dayOf} from '../lib/miles';
import {play} from '../lib/sound';
import type {PinP} from './Pin';
import {Stage, full} from './Stage.web';
import {Scope, clamp, hex, mix, paper} from './kit';

/* The pin is a real solid in light: a rounded shape of gold with glass between its lines. One ray for each point finds it */
const FRAG = `uniform vec2 uC;uniform float uR,uA,uB,uN,uLit;uniform vec3 uX,uY,uW;
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sh(vec2 p){float a=6.28318/uN,t=atan(p.x,-p.y);t=mod(t+a*.5,a)-a*.5;vec2 q=length(p)*vec2(sin(t),cos(t));float rr=.24,r=.96*cos(a*.5)-rr*.62,e=r*tan(a*.5),y=q.y-r,x=max(abs(q.x)-e,0.);return (y<0.&&x<=0.?y:length(vec2(x,max(y,0.))))-rr;}
float de(vec3 p){vec2 w=vec2(sh(p.xy)+.04,abs(p.z)-.075+.04);return min(max(w.x,w.y),0.)+length(max(w,0.))-.04;}
vec3 ramp(float t){return t<.5?mix(uX,uY,t*2.):mix(uY,uW,t*2.-1.);}
vec3 env(vec3 d){float h=d.y*.5+.5;vec3 c=mix(vec3(.012,.01,.018),mix(uX,vec3(.16),.35)*.55,smoothstep(.0,.8,h));
 float k=smoothstep(.52,.9,sin(d.x*2.6+d.y*1.7+.7)*.5+.5);c+=mix(uY,vec3(1.),.45)*k*.62;
 c+=mix(uW,vec3(1.),.5)*1.5*smoothstep(.80,.97,dot(d,normalize(vec3(-.55,.75,.55))));c+=vec3(1.)*1.6*smoothstep(.955,.99,dot(d,normalize(vec3(-.5,.62,.62))));c+=uW*.55*smoothstep(.86,.99,dot(d,normalize(vec3(.8,.1,.5))));return c;}
vec4 tx(vec2 u,float b){return b>.5?texture2D(tB,u):texture2D(tA,u);}
vec4 shade(vec2 p){vec2 u=(p-uC)/uR;u.y=-u.y;float ed=smoothstep(0.,40.,min(min(p.x,uRes.x-p.x),min(p.y,uRes.y-p.y)));vec4 bg=vec4((uY*.16+uW*.03)*exp(-dot(u,u)*1.1)*uLit*ed,0.);bg.rgb+=(hash(p)-.5)/200.*ed*step(.01,bg.r);
 if(dot(u,u)>1.75)return bg;vec3 ro=vec3(0.,0.,4.2),rd=normalize(vec3(u,-4.2));
 mat2 ay=r2(uA),ax=r2(uB);ro.yz=ax*ro.yz;rd.yz=ax*rd.yz;ro.xz=ay*ro.xz;rd.xz=ay*rd.xz;
 float t=2.9,d=0.;for(int i=0;i<46;i++){d=de(ro+rd*t);if(d<.0012||t>5.8)break;t+=d*.92;}
 if(d>.012)return bg;vec3 q=ro+rd*t;vec2 e=vec2(.0025,0.);vec3 n=normalize(vec3(de(q+e.xyy)-de(q-e.xyy),de(q+e.yxy)-de(q-e.yxy),de(q+e.yyx)-de(q-e.yyx)));
 float face=smoothstep(.75,.95,abs(n.z)),b=step(q.z,0.);vec2 uv=vec2(b>.5?-q.x:q.x,-q.y)*.48+.5;vec4 T=tx(uv,b);
 vec2 g=vec2(0.);for(int i=1;i<=2;i++){float h=.0035*float(i);g+=vec2(tx(uv+vec2(h,0.),b).r-tx(uv-vec2(h,0.),b).r,tx(uv+vec2(0.,h),b).r-tx(uv-vec2(0.,h),b).r)*.5;}
 vec3 nn=n;nn.xy-=vec2(b>.5?-g.x:g.x,-g.y)*face*mix(1.15,.42,b);
 float en=T.g*face*(1.-b);if(en>.01)nn=mix(nn,n+vec3(sin(q.x*5.+q.y*3.)*.05,cos(q.y*6.)*.05,0.),en);
 nn=normalize(nn);vec3 r=reflect(rd,nn);r.xz=r.xz*ay;r.yz=r.yz*ax;vec3 N=nn;N.xz=N.xz*ay;N.yz=N.yz*ax;
 vec3 E=env(r),metal=mix(mix(uY,uW,.55),vec3(.86,.80,.74),.34);vec3 col=E*metal*1.5+metal*(.05+.20*max(dot(N,normalize(vec3(-.4,.7,.6))),0.));col*=.72+.5*T.r*face*(1.-b)+.28*(1.-face);
 /* the words on the back are polished: a clean light metal, with only a soft edge */
 col=mix(col*mix(1.,.74,b*face),mix(uW,vec3(1.),.5)*(.82+.3*max(dot(N,normalize(vec3(-.4,.7,.6))),0.))+E*.12,T.r*face*b);
 vec3 ena=ramp(T.b);float f=pow(1.-abs(dot(N,vec3(0.,0.,1.))),3.);ena=ena*(.55+.5*max(dot(N,normalize(vec3(-.4,.7,.6))),0.))+E*(.16+.5*f);col=mix(col,ena,en);
 vec3 st=vec3(.105,.085,.125)*(.7+1.0*max(dot(N,normalize(vec3(-.4,.7,.6))),0.))+E*.05+T.r*face*mix(.03,.2,b);col=mix(st,col,uLit);col=col/(1.+col*.18);
 return mix(bg,vec4(col,1.),1.-smoothstep(.002,.012,d));}`;
const S = 512, Q = 2, arts = new Map<string, HTMLCanvasElement>();
/* what is struck into it. Red is height, green says glass, blue is the colour of the glass */
function art(m: Mile, i: number, back: boolean) {
  const key = `${i}${back}${m.at}${m.left}`, had = arts.get(key); if (had) return had; const {cv, g} = paper(S, S, Q); g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.translate(S / 2, S / 2);
  if (!back) { const sy = 34 - i * 13; g.fillStyle = 'rgb(0,255,6)'; g.fillRect(-S, -S, S * 2, S * 2); for (const [r, b] of [[168, 52], [118, 104]]) { g.fillStyle = `rgb(0,255,${b})`; g.beginPath(); g.arc(0, sy, r, 0, 7); g.fill(); g.strokeStyle = 'rgb(230,0,0)'; g.lineWidth = 6; g.stroke(); } g.fillStyle = 'rgb(0,255,235)'; g.beginPath(); g.arc(0, sy, 70, 0, 7); g.fill(); g.lineWidth = 8; g.stroke();
    [[52, 165, 26, 0.4], [96, 88, 20, 2.2], [140, 24, 16, 4.1]].forEach(([y, b, a, ph]) => { g.fillStyle = `rgb(0,255,${b})`; g.beginPath(); g.moveTo(-S, S); for (let x = -S / 2; x <= S / 2; x += 4) g.lineTo(x, y + Math.sin(x * 0.022 + ph) * a * Math.exp(-((x / 190) ** 2))); g.lineTo(S, S); g.fill(); g.strokeStyle = 'rgb(230,0,0)'; g.lineWidth = 8; g.stroke(); }); }
  else { const type = (t: string, y: number, s: number, ff: string) => { g.fillStyle = '#f00'; g.textAlign = 'center'; g.font = `${s}px ${ff}`; while (g.measureText(t).width > 330) { s *= 0.94; g.font = `${s}px ${ff}`; } g.fillText(t, 0, y); }, d = m.at ? new Date(m.at) : null;
    g.font = '28px OnestSemi'; g.fillStyle = '#d00'; g.textAlign = 'center'; const w = [...m.name].map(q => g.measureText(q).width + 2.8), r = 142; let a = -w.reduce((x, y) => x + y, 0) / r / 2; [...m.name].forEach((q, j) => { a += w[j] / r / 2; g.save(); g.rotate(a); g.fillText(q, 0, -r); g.restore(); a += w[j] / r / 2; });
    type(d ? d.toLocaleDateString('en-GB', {day: 'numeric', month: 'long'}) : 'Not yet', 8, 54, 'FrauncesItalic'); type(d ? String(d.getFullYear()) : m.left, 58, 38, 'FrauncesDisplay'); g.strokeStyle = '#d00'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); for (let x = -58; x <= 58; x += 2) g.lineTo(x, 104 + Math.sin(x * 0.16) * 13 * Math.exp(-((x / 34) ** 2))); g.stroke(); }
  arts.set(key, cv); return cv;
}
export function Pin(p: PinP) {
  const {w, h, m, i} = p, api = useRef<{show: (m: Mile, i: number) => void; face: (b: boolean) => void} | null>(null), now = useRef(p); now.current = p; const box = useRef<HTMLButtonElement>(null);
  const make = (c: Scope, el: HTMLDivElement) => {
    const [cv, cp] = [...el.querySelectorAll('canvas')], pad = box.current!, R = Math.min(124, h * 0.44, w * 0.36), cx = w / 2, cy = h / 2; let cur = now.current.m, ci = now.current.i, back = now.current.back, q = 0;
    const paint = () => { if (!q) q = requestAnimationFrame(() => { q = 0; if (c.dead) return; if (G.ok) G.draw({uC: [cx, cy], uR: R, uA: a.x, uB: rock.x, uN: cur.sides, uLit: cur.at ? 1 : 0, uX: hex(cur.cols[0]), uY: hex(cur.cols[1]), uW: hex(cur.cols[2])}); else flat?.paint(); }); }; c.end(() => cancelAnimationFrame(q));
    const G = c.gl(cv, FRAG, ['tA', 'tB'], () => paint()), flat = G.ok ? null : c.canvas(cp, g => { const k = Math.cos(a.x), z = g.createLinearGradient(-R, -R, R, R), C = cur.at ? cur.cols : ['#2A2232', '#3A3044', '#4A4054']; g.translate(cx, cy); g.scale(Math.max(0.04, Math.abs(k)), 1); z.addColorStop(0, C[2]); z.addColorStop(0.5, C[1]); z.addColorStop(1, C[0]); g.fillStyle = z; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.fillStyle = cur.at ? '#1A1020' : '#CDC1C6'; g.textAlign = 'center'; g.font = `${k > 0 ? 58 : 21}px FrauncesDisplay`; g.fillText(k > 0 ? cur.big : cur.at ? dayOf(cur.at) : 'Not yet', 0, k > 0 ? 20 : 7); }); cp.style.display = G.ok ? 'none' : 'block';
    const a = c.spring(back ? Math.PI : 0, paint, {k: 46, d: 7.5}), rock = c.spring(0, paint, {k: 90, d: 7}), load = () => { if (G.ok) { G.tex(0, art(cur, ci, false)); G.tex(1, art(cur, ci, true)); } };
    const land = (v: number) => { const n = Math.round((a.x + v * 0.22) / Math.PI), was = back; back = n % 2 !== 0; a.to(n * Math.PI, v); if (was !== back) { c.after(c.calm ? 0 : 220, () => { play('pluck', {rate: 1.335, vol: 0.45}); hx.tap(); }); now.current.turn(back); } };
    let a0 = 0, was = 0; const flip = () => land((back ? 1 : -1) * 15);
    c.drag(pad, {side: true, start: () => { a0 = a.x; a.set(a.x); hx.tick(); }, move: (dx, dy) => { a.set(a0 - dx / (R * 0.72)); rock.set(clamp(dy / 260, -0.4, 0.4)); const f = Math.round(a.x / Math.PI); if (f !== was) { was = f; hx.tick(); play('tick', {rate: 1.4, vol: 0.4}); } }, end: (_x, _y, vx) => { rock.to(0); land(-vx / (R * 0.72)); }, tap: () => { hx.soft(); flip(); }});
    c.key(pad, k => land(k ? -k * 15 : (back ? 1 : -1) * 15)); c.on(pad, 'click', (e: MouseEvent) => { if (e.detail === 0) flip(); });
    /* it arrives with a small turn, so that you see it is solid */
    load(); if (!c.calm && !back) { a.set(-0.75); a.to(0, 0); } else paint();
    return {face(b: boolean) { if (b !== back) flip(); },
      /* another pin comes with a turn, and changes while you see its edge */
      show(m: Mile, i: number) { if (i === ci && m.at === cur.at && m.left === cur.left) return; const same = i === ci; if (c.calm || same) { cur = m; ci = i; load(); if (!same) { back = false; a.set(0); } paint(); return; } const a1 = a.x, edge = Math.round(a.x / Math.PI) * Math.PI - Math.PI / 2; ci = i; back = false; a.set(a1); c.run(230, u => a.set(mix(a1, edge, u)), () => { cur = m; load(); a.set(Math.PI * 0.5); a.to(0, -6); c.after(240, () => { play(m.at ? 'pluck' : 'tick', {rate: m.at ? 0.75 + i * 0.12 : 0.6, vol: 0.6}); hx.tap(); }); }, u => u * u); }};
  };
  useEffect(() => { api.current?.show(m, i); }, [m, i]); useEffect(() => { api.current?.face(p.back); }, [p.back]);
  return <Stage w={w} h={h} make={make} api={api}><canvas aria-hidden style={{...full, pointerEvents: 'none'}} /><canvas aria-hidden style={{...full, pointerEvents: 'none', display: 'none'}} /><button ref={box} aria-label={`${m.name}. ${p.back ? (m.at ? `Reached on ${dayOf(m.at)}` : m.left) : 'Turn it over to see the date'}`} style={{position: 'absolute', left: w / 2 - 140, top: 0, width: 280, height: h, border: 0, background: 'none', cursor: 'grab', touchAction: 'pan-y', borderRadius: 60}} /></Stage>;
}
