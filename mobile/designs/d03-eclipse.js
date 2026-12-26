/* 3. Eclipse. The day starts dark. Every set moves the moon a little further off the sun. */
{
const {mix, st, clamp, DAY} = K;
const FRAG = `uniform vec2 uS;uniform float uR,uM,uPow,uRing,uSeed,uBurst,uFill;
vec3 fire(float v){vec3 a=vec3(.10,.03,.20),b=vec3(.42,.20,.78),c=vec3(.93,.52,.66),d=vec3(1.,.84,.72),e=vec3(1.,.985,.95);v=clamp(v,0.,1.)*4.;vec3 o=mix(vec3(0.),a,smoothstep(0.,.6,v));o=mix(o,b,smoothstep(.4,1.3,v));o=mix(o,c,smoothstep(1.2,2.2,v));o=mix(o,d,smoothstep(2.1,3.1,v));return mix(o,e,smoothstep(3.,4.,v));}
vec3 shade(vec2 p){
  vec2 q=(p-uS)/uR;float l=length(q),a=atan(q.y,q.x),t=uTime;
  vec2 mo=vec2(uM*2.2,-uM*.62);float ml=length(q-mo),moon=smoothstep(1.012,.994,ml/1.015);
  /* rays: long, slow and never the same twice */
  vec2 n=normalize(q+1e-4);float ray=fbm(n*2.6+vec2(t*.05,-t*.03)+l*.35)*fbm(n*5.2-t*.04+l*.2)*2.6;
  float open=clamp(uM,0.,1.);float cor=exp(-max(l-1.,0.)*mix(3.4,1.5,open))*(.42+.9*ray)+exp(-max(l-1.,0.)*.9)*.17*(1.+open);
  float rimd=abs(ml-1.015),inner=exp(-max(l-1.,0.)*26.)*.8;
  float v=(cor+inner)*uPow*step(.0001,uPow);
  float disc=smoothstep(1.006,.994,l);float limb=sqrt(max(1.-l*l*.92,0.));float sun=disc*(.8+.2*limb)*uPow;
  v=mix(v,sun,disc);
  /* the moon hides what is behind it, but light creeps round its edge */
  float side=clamp(dot(normalize(q-mo+1e-4),normalize(-mo+1e-4)),0.,1.);
  v=mix(v,(.012+exp(-rimd*30.)*.10*side*open)*uPow,moon);
  /* the last bead of light before the sun is free */
  vec2 bd=normalize(vec2(-2.2,.62))*1.;float bead=exp(-length(q-bd)*7.)*st0(uM)*uPow;v+=bead*1.4+exp(-abs(q.y-bd.y-(q.x-bd.x)*.0)*60.)*exp(-abs(q.x-bd.x)*3.)*st0(uM)*.5*uPow;
  /* seed and shock ring, for the first second */
  v+=uSeed*(exp(-l*22.)*1.6+exp(-l*5.)*.3);v+=uBurst*exp(-pow((l-uRing)/.05,2.))*(.5+ray);
  vec3 c=fire(v);
  vec2 g=floor(p/3.);float star=step(.9985,hash(g))*hash(g+3.)*(.5+.5*sin(t*.5+hash(g)*30.));c+=star*.5*(1.-open)*smoothstep(1.2,2.4,l)*uPow;
  return mix(c,vec3(1.,.93,.88),smoothstep(uFill*4.2,uFill*4.2-.9,l)*step(.001,uFill));
}`.replace('vec3 shade', 'float st0(float m){return smoothstep(.02,.09,m)*smoothstep(.34,.12,m);}\nvec3 shade');
const sky = (c, o) => { const g = c.gl(FRAG), u = {uS: [c.w / 2, c.h * 0.3], uR: Math.min(c.w * 0.3, c.h * 0.17), uM: 0, uPow: 1, uRing: 0, uSeed: 0, uBurst: 0, uFill: 0, ...o}; c.tick(() => g.draw(u)); return u; };
/* one day as a tiny eclipse: 0 dark, 1 full sun, null rest */
const phase = (v, on) => `<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">${v === null ? '<circle cx="17" cy="17" r="3" fill="#fff" opacity=".28"/>' : v ? '<circle cx="17" cy="17" r="10" fill="#FFDCC8"/><circle cx="17" cy="17" r="13.500" fill="none" stroke="#F2A8B8" stroke-opacity=".45"/>' : `<circle cx="17" cy="17" r="10.5" fill="#0B0510" stroke="${on ? '#FFDCC8' : 'rgba(255,255,255,.4)'}" stroke-width="${on ? 2 : 1.2}"/>`}</svg>`;
K.add({id: 'eclipse', name: 'Eclipse', line: 'Every set moves the moon off your sun.', bg: '#000', vars: {ink: '#FFF6F1', btn: '#FFE3D4', on: '#1A0B1E'},
welcome(c) {
  const {w, h} = c, u = sky(c, {uS: [w / 2, h * 0.36], uPow: 0, uR: Math.min(w * 0.3, h * 0.17)}), s = Math.min(56, w * 0.14), y = h * 0.36 + u.uR * 1.75;
  c.run(900, k => (u.uSeed = k), () => { K.snd.whoosh(1.2); c.run(1500, k => { u.uRing = k * 3; u.uBurst = (1 - k) * 0.9; u.uSeed = 1 - Math.min(1, k * 1.6); u.uPow = st(0.15, 1, k); }); });
  const T = c.add(`<h1 class="f lay ctr" style="top:${y}px;font-size:${s}px"></h1>`), hint = c.add('<p class="lay ctr" style="bottom:46px;margin:0;font-weight:500;opacity:.85">Slide the moon away</p>'); c.words(T, 'Stop Starting<br>Over.', {d: 1300}); c.show(hint, 2100); let m0 = 0, on = false; const m = c.spring(0, v => (u.uM = v), {k: 110, d: 21});
  c.drag(c.root, {start: (a, b, e) => { if (on || e.target.closest('button')) return false; m0 = m.x; }, move: dx => { m.set(clamp(m0 + Math.abs(dx) / (w * 0.66), 0, 1)); T.style.opacity = 1 - st(0.15, 0.5, m.x); hint.style.opacity = 0.85 - m.x * 3; }, end: (dx, dy, vx, vy, far) => { if (m.x > 0.42 || Math.abs(vx) > 700 || far < 7) { on = true; m.to(1); K.buzz([10, 40, 16]); K.snd.chime(); c.after(260, () => { T.style.opacity = 1; c.words(T, 'Start Making<br><i>Progress.</i>'); hint.remove(); c.show(c.btn('Get started', () => c.go('home')), 620); }); } else { m.to(0); T.style.opacity = 1; hint.style.opacity = 0.85; } }});
},
home(c) {
  const {w, h} = c, u = sky(c, {uS: [w / 2, h * 0.27], uPow: 0}), s = Math.min(58, w * 0.145); c.run(1400, k => (u.uPow = k)); c.top(K.MARK(32), DAY.streak + ' days of light');
  const y = h * 0.27 + u.uR * 1.62; c.words(c.add(`<h1 class="f lay ctr" style="top:${y}px;font-size:${s}px"></h1>`), DAY.name, {d: 300}); c.show(c.add(`<p class="sub lay ctr" style="top:${y + s * 1.22}px">${DAY.info}</p>`), 520);
  const D = [['M', 1], ['T', 1], ['W', null], ['T', 1], ['F', null], ['S', 0], ['S', null]]; c.show(c.add(`<div class="lay" style="top:${y + s * 1.22 + 48}px;display:flex;justify-content:space-between" role="img" aria-label="This week: three sessions done, one to go today">${D.map((d, i) => `<span class="ctr" style="width:36px"><small style="font-size:13px;opacity:${i === 5 ? 1 : 0.55};display:block;margin-bottom:2px">${d[0]}</small>${phase(d[1], i === 5)}</span>`).join('')}</div>`), 640);
  c.show(c.btn('Start session', () => c.go('session'), 'bottom:72px'), 760); c.nav();
},
session(c) {
  const {w, h} = c, u = sky(c, {uS: [w / 2, h * 0.36], uR: Math.min(w * 0.36, h * 0.2)}), y = h * 0.36 + u.uR * 1.5; let n = 0, m0 = 0, busy = false;
  c.top(DAY.ex, '<span id="q">Set 1 of 4</span>'); const Q = c.root.querySelector('#q'), N = c.add(`<div class="lay ctr" style="top:${y}px"><p class="f" style="font-size:${Math.min(88, w * 0.22)}px">${DAY.kg}<span style="font-size:.4em"> kg</span></p><p class="sub" style="margin-top:4px">${DAY.reps} times. Slow on the way down.</p></div>`), hint = c.add('<p class="lay ctr" style="bottom:44px;margin:0;font-weight:500">Slide to log the set</p>');
  const m = c.spring(0, v => (u.uM = v), {k: 130, d: 23}), bed = K.bed(420); c.end(() => bed.stop());
  c.drag(c.root, {start: (a, b, e) => { if (busy || n > 3 || e.target.closest('button')) return false; m0 = m.x; }, move: (dx, dy, x, y1, vx) => { const g = Math.abs(dx) / (w * 0.55); m.set(m0 + (g < 1 ? g : 1 + (g - 1) * 0.15) * 0.25); bed.level(clamp(Math.abs(vx) / 900), 300 + g * 400); hint.style.opacity = 1 - g; }, end: (dx, dy, vx) => { bed.level(0); if (Math.abs(dx) / (w * 0.55) > 0.6 || Math.abs(vx) > 800) { n++; busy = true; K.buzz([12, 40, 18]); K.snd.pluck(K.snd.N[1 + n * 2], 0.26, 2); m.to(n * 0.25, 1.2); c.run(700, k => (u.uPow = 1 + 0.5 * Math.sin(k * Math.PI)), () => (busy = false)); if (n < 4) { c.swap(Q, `Set ${n + 1} of 4`); hint.style.opacity = 1; hint.textContent = ['', 'First light. Slide again', 'Halfway', 'One more'][n]; } else fin(); } else { m.to(m0); hint.style.opacity = 1; } }});
  const fin = () => { K.snd.chime(); K.snd.whoosh(1.8); c.hide(N, 400); hint.remove(); Q.textContent = ''; c.after(700, () => { c.run(1900, k => (u.uFill = k * 1.25), null, k => k * k * (3 - 2 * k)); c.after(900, () => { c.root.style.setProperty('--ink', '#2A0F2C'); c.root.style.setProperty('--btn', '#2A0F2C'); c.root.style.setProperty('--on', '#FFE9DD'); c.root.querySelector('.top').remove(); const s = Math.min(96, w * 0.24); c.words(c.add(`<h1 class="f lay ctr" style="top:${h * 0.3}px;font-size:${s}px"></h1>`), 'Work<br><i>done.</i>', {gap: 160}); c.show(c.add(`<p class="sub lay ctr" style="top:${h * 0.3 + s * 2.4}px">4 sets and ${DAY.total} kg. The sun is yours.</p>`), 500); c.show(c.btn('Back to homepage', () => c.go('home')), 800); }); }); };
}});
}
