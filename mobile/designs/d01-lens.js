/* 1. Lens. A white page and one ball of glass. The page has a second layer that can only be read through it. */
{
const {mix, st, clamp, DAY} = K, INK = '#17112B';
const FRAG = `uniform vec2 uC,uV;uniform float uR,uMix,uMag,uGlow,uFill,uOn;
vec3 A(vec2 p){return texture2D(uA,p/uRes).rgb;} vec3 B(vec2 p){vec2 q=p/uRes;return (q.x<0.||q.x>1.||q.y<0.||q.y>1.)?vec3(.975,.97,.985):texture2D(uB,q).rgb;}
vec3 hue(float a){vec3 v=vec3(.478,.361,1.),q=vec3(.247,.816,.831),r=vec3(.949,.71,.831),y=vec3(1.,.82,.62);float t=fract(a)*4.;return t<1.?mix(v,q,smoothstep(0.,1.,t)):t<2.?mix(q,r,smoothstep(0.,1.,t-1.)):t<3.?mix(r,y,smoothstep(0.,1.,t-2.)):mix(y,v,smoothstep(0.,1.,t-3.));}
vec3 shade(vec2 p){
  vec2 d=p-uC;float sp=min(length(uV),1.);vec2 dir=sp>.01?normalize(uV):vec2(0.,1.);float s=1.+sp*.12;float al=dot(d,dir);vec2 e=dir*(al/s)+(d-dir*al)*sqrt(s);
  float R=uR,L=length(e),rr=min(L/R,1.);vec3 back=mix(A(p),B(p),uMix);
  back*=mix(vec3(1.),vec3(.80,.76,.90),smoothstep(R*1.55,R*.72,length(d-vec2(0.,R*.3)))*.8*uOn);
  back+=hue(atan(d.y,d.x)/6.283+.1)*exp(-max(L-R,0.)/(R*.16))*.05*uOn;
  vec2 u=L>.001?e/L:vec2(0.);float q=rr*rr*rr;q*=q;float z=sqrt(max(1.-rr*rr,0.));vec3 col=vec3(0.),sum=vec3(0.);float j=(hash(p)-.5)*.1;
  for(int i=0;i<6;i++){float f=(float(i)+.5)/6.+j;vec3 m=clamp(vec3(1.6-3.2*f,1.-abs(f-.5)*2.4,3.2*f-1.6),0.,1.);float b=rr*(uMag-(1.7+(f-.5)*.62)*q*q*(.55+.45*q));col+=B(uC+u*R*b)*m;sum+=m;}
  col/=sum;
  vec3 liq=hue(.5+.18*sin(uTime*.35)+.5*fbm(e/R*1.4+vec2(uTime*.1,0.))+L/R*.25);float ring=smoothstep(.2,.92,rr)*smoothstep(1.,.9,rr);
  col=mix(col,liq,clamp(ring*uGlow+uFill*(.35+.65*smoothstep(0.,1.,rr)),0.,1.)*.92);
  col*=1.-.13*smoothstep(.5,.97,rr)*(.35+.65*clamp(.5+.6*u.y,0.,1.));
  float fr=pow(1.-z,3.);col=mix(col,vec3(1.),fr*.42*(.35+.65*max(dot(u,vec2(-.5,-.86)),0.)));
  vec3 n=vec3(u*rr,z);col+=.9*pow(max(dot(n,normalize(vec3(-.42,-.76,.5))),0.),34.)+.3*pow(max(dot(n,normalize(vec3(.5,.74,.44))),0.),40.);
  col=mix(col,vec3(1.),smoothstep(.945,.985,rr)*.72);
  return mix(back,col,smoothstep(1.+.75/R,1.-.75/R,L/R)*uOn);
}`;
/* the lens on a page: x, y and size are springs, so it can be thrown and caught */
const lens = (c, paint, o) => {
  const G = c.gl(FRAG, ['uA', 'uB']), L = {x: o.x, y: o.y, r: o.r, mix: 0, mag: o.mag ?? 1, glow: o.glow ?? 0.25, fill: 0, on: o.on ?? 1, vx: 0, vy: 0}; let px = L.x, py = L.y;
  L.paint = () => { const a = c.paper(), b = c.paper(); for (const q of [a, b]) { q.g.fillStyle = '#F9F7FD'; q.g.fillRect(0, 0, c.w, c.h); } paint(a.g, b.g); G.tex(0, a.cv); G.tex(1, b.cv); }; L.paint();
  c.tick(dt => { const k = Math.min(1, dt * 14); L.vx += ((L.x - px) / dt / 1500 - L.vx) * k; L.vy += ((L.y - py) / dt / 1500 - L.vy) * k; px = L.x; py = L.y; G.draw({uC: [L.x, L.y], uV: K.calm ? [0, 0] : [L.vx, L.vy], uR: Math.max(4, L.r), uMix: L.mix, uMag: L.mag, uGlow: L.glow, uFill: L.fill, uOn: L.on}); }); L.tex = G.tex; return L;
};
K.add({id: 'lens', name: 'Lens', line: 'A white page with a second page hidden in the glass.', bg: '#F9F7FD', vars: {ink: INK, btn: INK, on: '#fff'},
welcome(c) {
  const {w, h} = c, r0 = Math.min(w * 0.68, 300), y0 = h + r0 - 170, y1 = h * 0.27, s = Math.min(58, w * 0.14), rm = Math.min(w * 0.42, h * 0.23);
  const L = lens(c, (a, b) => { a.type('Stop Starting', w / 2, h * 0.24, s, {c: INK}); a.type('Over.', w / 2, h * 0.24 + s * 1.06, s, {c: INK}); b.type('Start Making', w / 2, h * 0.47, s * 0.92, {c: INK}); b.type('Progress.', w / 2, h * 0.47 + s * 1.24, s * 1.3, {c: '#6B4BFF', it: 1}); }, {x: w / 2, y: y0 + 160, r: r0});
  const hint = c.add('<p class="lay ctr" style="bottom:34px;margin:0;font-weight:500;pointer-events:none">Pull the glass up</p>'); let on = false, X = 0, Y = 0, past = false;
  const pose = () => { const p = (y0 - L.y) / (y0 - y1), up = st(0, 0.45, p); L.r = mix(mix(r0, rm, up), 34, sz.x); L.glow = 0.22 + 0.7 * st(0.02, 0.2, p) * (1 - st(0.4, 0.8, p)); L.mix = st(0.4, 0.9, sz.x); L.mag = mix(1, 0.82, sz.x); hint.style.opacity = clamp(1 - p * 7); };
  const sz = c.spring(0, pose), x = c.spring(w / 2, v => { L.x = v; pose(); }), y = c.spring(L.y, v => { L.y = v; pose(); }, {k: 120, d: 21}); y.to(y0);
  const land = () => { on = true; K.buzz([10, 40, 16]); K.snd.chime(); sz.to(1); x.to(w / 2); y.to(y1); c.after(420, () => { c.show(c.add('<p class="sub lay ctr" style="top:' + (h * 0.47 + s * 1.85) + 'px">Calm coaching, one session at a time.</p>')); c.show(c.btn('Get started', () => c.go('home')), 220); }); };
  c.drag(c.root, {start: (a, b, e) => { if (e.target.closest('button')) return false; X = L.x; Y = L.y; }, move: (dx, dy) => { x.set(X + dx); y.set(Math.min(y0 + 20, Y + dy)); const p = (y0 - L.y) / (y0 - y1) > 0.42; if (p !== past) { past = p; K.buzz(); K.snd.tick(p ? 1.2 : 0.8); } }, end: (dx, dy, vx, vy, far) => { if (on) { x.to(w / 2, vx); y.to(y1, vy); return; } const p = (y0 - L.y) / (y0 - y1); if (p > 0.42 || vy < -600 || far < 7) { if (far < 7) K.snd.whoosh(1); y.v = vy; land(); } else { x.to(w / 2, vx); y.to(y0, vy); } }});
},
home(c) {
  const {w, h} = c, days = [['M', 21, 'Upper body A', 'Done, 3,410 kg lifted'], ['T', 22, 'Lower body A', 'Done, 3,820 kg lifted'], ['W', 23, 'Rest day', 'Muscle was built here'], ['T', 24, 'Upper body B', 'Done, one new best'], ['F', 25, 'Rest day', 'Eight hours of sleep'], ['S', 26, DAY.name, DAY.info], ['S', 27, 'Rest day', 'Tomorrow. Nothing to do']], X = i => w * (0.5 + (i - 3) * 0.128), Y = h * 0.6, R = Math.min(58, w * 0.15);
  c.top(DAY.date, DAY.streak + ' days in a row');
  const T = c.add(`<h1 class="f lay" style="top:${h * 0.16}px;font-size:${Math.min(66, w * 0.165)}px;pointer-events:none"></h1>`), I = c.add(`<p class="sub lay" style="top:${h * 0.16 + Math.min(66, w * 0.165) * 2.25}px;pointer-events:none"></p>`);
  const L = lens(c, (a, b) => { days.forEach((d, i) => { a.type(d[0], X(i), Y - 34, 13, {c: '#8E88A0', ff: 'Onest', w: 500, tr: 0}); a.type(d[1], X(i), Y + 9, 26, {c: d[2] === 'Rest day' ? '#C9C3D8' : '#6D6683'}); const t = d[2] === 'Rest day'; b.type(d[1], X(i), Y + 15, 44, {c: i === 5 ? '#6B4BFF' : INK, it: i === 5}); if (!t && i < 5) { b.fillStyle = '#1BA99B'; b.beginPath(); b.arc(X(i), Y + 34, 3.5, 0, 7); b.fill(); } }); }, {x: X(5), y: Y, r: 8, mag: 0.94, glow: 0.3});
  let at = 5; const set = i => { at = i; const d = days[i]; c.swap(T, d[2].replace(/ (\S+ \S+|\S+)$/, '<br>$1').replace(/Rest<br>day/, 'Rest<br><i>day</i>')); c.swap(I, d[3]); B.textContent = i === 5 ? 'Start session' : 'Back to today'; };
  const x = c.spring(X(5), v => (L.x = v)), y = c.spring(Y, v => (L.y = v)), r = c.spring(8, v => (L.r = v), {k: 170, d: 20}); r.to(R);
  const B = c.btn('Start session', () => (at === 5 ? c.go('session') : (x.to(X(5)), set(5), K.snd.tick())), 'bottom:74px'); set(5); let sx = 0;
  c.drag(c.root, {start: (a, b, e) => { if (e.target.closest('button') || Math.abs(b - Y) > 80) return false; sx = L.x; r.to(R * 1.12); if (Math.abs(a - L.x) > R) { const i = clamp(Math.round((a / w - 0.5) / 0.128 + 3), 0, 6); x.to(X(i)); sx = X(i); if (i !== at) { K.snd.tick(); set(i); } } }, move: dx => { x.set(clamp(sx + dx, X(0) - 10, X(6) + 10)); const i = clamp(Math.round((L.x / w - 0.5) / 0.128 + 3), 0, 6); if (i !== at) { K.buzz(); K.snd.tick(1 + i * 0.05); set(i); } }, end: (a, b, vx) => { r.to(R); x.to(X(at), vx); }});
  c.add(`<p class="cap lay ctr" style="top:${Y + R + 26}px">${DAY.week}. Slide the glass to look back.</p>`); c.nav();
},
session(c) {
  const {w, h} = c, cy = h * 0.4, big = Math.min(190, w * 0.47), y0 = h - 118, r0 = 54; let n = 0;
  c.top(DAY.ex, '<span id="q">Set 1 of 4</span>'); const Q = c.root.querySelector('#q'); const dots = c.add(`<div class="lay" style="top:${h * 0.13}px;display:flex;justify-content:center;gap:10px">${'<i style="width:9px;height:9px;border-radius:9px;background:#D5CFE4;transition:.4s"></i>'.repeat(4)}</div>`);
  const page = (a, b) => { const k = (g, i) => { g.lineWidth = 1.4; g.strokeStyle = '#B9B2CC'; g.type(DAY.kg, w / 2, cy + big * 0.32, big, {c: i ? '#6B4BFF' : '#E6E1F0'}); if (!i) g.strokeText(DAY.kg, w / 2, cy + big * 0.32); g.type('kilograms', w / 2, cy + big * 0.32 + 34, 16, {c: i ? INK : '#8E88A0', ff: 'Onest', w: 500, tr: 0}); g.type(`${DAY.reps} times, slowly`, w / 2, cy + big * 0.32 + 82, 27, {c: i ? INK : '#A9A2BC'}); }; k(a, 0); k(b, 1); };
  const L = lens(c, page, {x: w / 2, y: y0, r: 4, mag: 0.95, glow: 0.55}), hint = c.add('<p class="lay ctr" style="bottom:22px;margin:0;font-weight:500;pointer-events:none">Hold the glass</p>'), RM = Math.min(w * 0.47, h * 0.31), r = c.spring(4, v => { if (!H.p) L.r = v; }, {k: 160, d: 19});
  const H = c.hold(c.root, 1100, p => { const e = 1 - (1 - p) ** 2.2; L.y = mix(y0, cy + 16, e); L.r = mix(r0, RM, e); L.glow = 0.55 - 0.3 * p; hint.style.opacity = 1 - p * 3; }, () => {
    n++; K.snd.pluck(K.snd.N[2 + n * 2], 0.25); dots.children[n - 1].style.cssText += 'background:#6B4BFF;transform:scale(1.35)'; Q.textContent = n < 4 ? `Set ${n + 1} of 4` : 'All four sets';
    if (n < 4) { c.run(620, u => (L.fill = 0.55 * Math.sin(u * Math.PI)), () => c.run(560, u => { L.y = mix(cy + 16, y0, u); L.r = mix(RM, r0, u); L.glow = 0.25 + 0.3 * u; }, () => { hint.style.opacity = 1; hint.textContent = `Hold for set ${n + 1}`; H.reset(); })); return; }
    /* the last set: the glass opens over the whole room */
    const s = Math.min(96, w * 0.235), sp = c.paper(), g = sp.g, gr = g.createLinearGradient(0, 0, w * 0.6, h); gr.addColorStop(0, '#7A5CFF'); gr.addColorStop(0.55, '#B79CFF'); gr.addColorStop(1, '#FFD9C4'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.type('Work', w / 2, h * 0.4, s); g.type('done.', w / 2, h * 0.4 + s, s, {it: 1}); L.done(sp.cv); c.root.querySelector('.top').style.color = '#fff'; dots.style.opacity = 0; hint.remove(); K.snd.chime(); K.snd.whoosh(1.2); const a = L.r, y1 = L.y; c.run(1500, u => { L.r = mix(a, h * 1.05, u * u * (3 - 2 * u)); L.y = mix(y1, h * 0.45, u); L.fill = 0.3 * (1 - u); L.glow = 0.4 * (1 - u); }, () => { L.mix = 1; L.on = 0; c.root.style.setProperty('--ink', '#fff'); c.root.style.setProperty('--btn', '#fff'); c.root.style.setProperty('--on', INK); c.show(c.add(`<p class="sub lay ctr" style="top:${h * 0.4 + s * 1.45}px;color:#fff;opacity:.92">4 sets and ${DAY.total} kg, lifted slowly.</p>`)); c.show(c.btn('Back to homepage', () => c.go('home')), 200); }, u => u);
  }, {tick: p => K.snd.tick(0.8 + p * 0.6), ok: e => !e.target.closest('button')});
  r.to(r0); L.done = cv => { L.tex(1, cv); };
}});
}
