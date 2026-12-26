/* 4. Tide. Water rises with your work. Words bend and turn white under the surface. */
{
const {mix, st, clamp, DAY} = K, INK = '#1A1440', N = 64;
const FRAG = `uniform float uL,uDeep,uTilt;
float H(float x){return (texture2D(uW,vec2(clamp(x/uRes.x,0.,1.)*(63./64.)+.5/64.,.5)).r-.5)*90.;}
float surf(float x){float t=uTime;return uL+H(x)+2.6*sin(x*.017+t*.7)+1.7*sin(x*.031-t*.53);}
vec3 T(vec2 p){vec2 q=p/uRes;return (q.x<0.||q.x>1.||q.y<0.||q.y>1.)?vec3(0.):texture2D(uT,q).rgb;}
vec3 shade(vec2 p){
  float s=surf(p.x),d=p.y-s,t=uTime;vec3 ink=vec3(.10,.078,.25);
  vec3 air=mix(vec3(.985,.972,1.),vec3(.955,.925,.992),p.y/uRes.y);
  vec3 up=T(p);air=mix(air,mix(ink,vec3(.42,.29,1.),up.b),clamp(up.r,0.,1.));
  air*=1.-.10*exp(-max(-d,0.)/26.);
  if(d<-1.)return air;
  float k=smoothstep(0.,46.,d),nx=(surf(p.x+3.)-surf(p.x-3.))/6.;
  vec2 o=vec2(sin(p.y*.045+t*1.1)*5.+sin(p.y*.021-t*.8)*5.-nx*26.*exp(-d/60.),sin(p.x*.03+t*.9)*3.-10.*exp(-d/30.))*k;
  float dep=clamp(d/uRes.y,0.,1.);vec3 a=vec3(.40,.88,.88),b=vec3(.36,.42,1.),e=vec3(.27,.13,.72);vec3 w=mix(a,b,smoothstep(0.,.32,dep));w=mix(w,e,smoothstep(.22,.95,dep));w=mix(w,w*w*1.05,uDeep*.35);
  float ca=fbm(vec2(p.x*.018+t*.10,p.y*.03-t*.06)+fbm(p*.012+t*.04)*2.);float ray=smoothstep(.45,.9,ca)*exp(-d/220.);w+=vec3(.55,.62,.6)*ray*.55;
  w+=vec3(.9,.7,.95)*.22*exp(-length((p-vec2(uRes.x*.78,s+60.))/vec2(170.,120.)));
  float r=T(p+o*1.12).g,g=T(p+o).g,bl=T(p+o*.88).g;w=mix(w,vec3(1.),vec3(r,g,bl)*.97);
  /* the skin of the water */
  w+=vec3(1.)*(exp(-abs(d-1.5)/1.3)*.85+exp(-max(d,0.)/9.)*.28);
  return mix(air,w,smoothstep(-.8,.8,d));
}`;
/* a row of springs, each pulled by its neighbours: touch one and the wave travels */
const sea = (c, level) => {
  const G = c.gl(FRAG, ['uT', 'uW']), a = new Float32Array(N), v = new Float32Array(N), cv = document.createElement('canvas'); cv.width = N; cv.height = 1; const g = cv.getContext('2d'), im = g.createImageData(N, 1), u = {uL: level, uDeep: 0, uTilt: 0};
  const S = {u, at: x => { const f = clamp(x / c.w) * (N - 1), i = Math.floor(f); return u.uL + mix(a[i], a[Math.min(N - 1, i + 1)], f - i); }, slope: x => (S.at(x + 14) - S.at(x - 14)) / 28,
    push(x, f, r = 4) { const i = (x / c.w) * N; for (let k = 0; k < N; k++) v[k] += f * Math.exp(-(((k - i) / r) ** 2)); }, paint(f) { const p = c.paper(); p.g.fillStyle = '#000'; p.g.fillRect(0, 0, c.w, c.h); p.g.globalCompositeOperation = 'lighter'; f(p.g); G.tex(0, p.cv); }};
  c.tick(dt => { if (!K.calm) for (let s = 0; s < 4; s++) { const q = dt / 4; for (let k = 0; k < N; k++) { const l = a[Math.max(0, k - 1)], r = a[Math.min(N - 1, k + 1)]; v[k] += ((l + r - 2 * a[k]) * 900 - a[k] * 9 - v[k] * 1.5) * q; } for (let k = 0; k < N; k++) a[k] = clamp(a[k] + v[k] * q, -42, 42); } for (let k = 0; k < N; k++) { im.data[k * 4] = 127.5 + a[k] * 2.83; im.data[k * 4 + 3] = 255; } g.putImageData(im, 0, 0); G.tex(1, cv); S.each?.(dt); G.draw(u); });
  return S;
};
K.add({id: 'tide', name: 'Tide', line: 'Water rises with your work, and words float in it.', bg: '#F7F2FE', vars: {ink: INK, btn: INK, on: '#fff'},
welcome(c) {
  const {w, h} = c, s = Math.min(58, w * 0.145), S = sea(c, h + 40), y0 = h * 0.8, y1 = h * 0.1; let L0 = 0, on = false;
  S.paint(g => { g.type('Stop Starting', w / 2, h * 0.21, s, {c: '#f00'}); g.type('Over.', w / 2, h * 0.21 + s * 1.05, s, {c: '#f00'}); g.type('Start Making', w / 2, h * 0.52, s, {c: '#0f0'}); g.type('Progress.', w / 2, h * 0.52 + s * 1.2, s * 1.28, {c: '#0f0', it: 1}); });
  const L = c.spring(h + 40, v => (S.u.uL = v), {k: 60, d: 13}); L.to(y0); const hint = c.add(`<p class="lay ctr" style="bottom:44px;margin:0;font-weight:600;color:${INK};pointer-events:none">Draw the water up</p>`); c.show(hint, 900); const bed = K.bed(500); c.end(() => bed.stop());
  c.drag(c.root, {start: (x, y, e) => { if (e.target.closest('button')) return false; L0 = L.x; S.push(x, 130); K.snd.pluck(300, 0.06, 0.4); }, move: (dx, dy, x, y, vx, vy) => { if (!on) { L.set(clamp(L0 + dy, h * 0.2, h * 0.9)); hint.style.opacity = 1 - (y0 - L.x) / 90; } S.push(x, clamp((vx + vy) * 0.05, -60, 60), 3); bed.level(clamp(Math.hypot(vx, vy) / 1200), 350 + Math.abs(vx) * 0.4); }, end: (dx, dy, vx, vy, far) => { bed.level(0); if (on) return; if ((y0 - L.x) / (y0 - y1) > 0.32 || vy < -800 || far < 7) { on = true; hint.style.opacity = 0; L.to(y1, vy); K.buzz([10, 40, 16]); K.snd.chime(); K.snd.whoosh(1.1); c.after(700, () => { c.root.style.setProperty('--btn', '#fff'); c.root.style.setProperty('--on', INK); c.show(c.add(`<p class="sub lay ctr" style="top:${h * 0.52 + s * 1.75}px;color:#fff;opacity:.92">Calm coaching, one session at a time.</p>`)); c.show(c.btn('Get started', () => c.go('home')), 220); }); } else { L.to(y0, vy); hint.style.opacity = 1; } }});
},
home(c) {
  const {w, h} = c, s = Math.min(76, w * 0.19), lvl = h * 0.565, S = sea(c, h * 0.9), y = h * 0.235;
  S.paint(g => { for (const col of ['#f00', '#0f0']) { g.type('Lower', 24, y, s, {c: col, al: 'left'}); g.type('body B', 24, y + s * 1.02, s, {c: col, al: 'left'}); } g.type('10', w - 20, h * 0.845, Math.min(210, w * 0.52), {c: 'rgba(0,255,0,.2)', al: 'right'}); });
  const L = c.spring(h * 0.9, v => (S.u.uL = v), {k: 50, d: 12}); L.to(lvl); c.top(DAY.date); c.show(c.add(`<p class="sub lay" style="top:${y + s * 1.02 + 22}px">${DAY.info}</p>`), 300);
  c.add(`<div class="lay" style="top:${lvl + 100}px;color:#fff"><p class="f" style="font-size:27px">${DAY.streak} days in a row</p><p class="sub" style="margin-top:6px;opacity:.9;max-width:24ch">${DAY.week}. The water is as high as your week.</p></div>`);
  /* the button floats: it rides the wave and tips with it */
  const B = c.btn('Start session', () => c.go('session'), `bottom:auto;top:0;left:44px;right:44px;will-change:transform`); B.style.transition = 'none'; let ty = lvl, rot = 0; S.each = dt => { const k = Math.min(1, dt * 7); ty += (S.at(w / 2) - 30 - ty) * k; rot += (clamp(S.slope(w / 2) * 34, -7, 7) - rot) * k; B.style.transform = `translateY(${ty}px) rotate(${rot}deg)`; };
  const bed = K.bed(500); c.end(() => bed.stop()); c.drag(c.root, {start: (x, yy, e) => { if (e.target.closest('button')) return false; S.push(x, 150); K.snd.pluck(260 + x, 0.05, 0.4); }, move: (dx, dy, x, yy, vx, vy) => { S.push(x, clamp((Math.abs(vx) + vy) * 0.05, -70, 70), 3); bed.level(clamp(Math.hypot(vx, vy) / 1200)); }, end: () => bed.level(0)}); c.after(900, () => S.push(w / 2, 120, 6)); c.nav('color:#fff');
},
session(c) {
  const {w, h} = c, big = Math.min(230, w * 0.58), S = sea(c, h * 0.86), lv = i => mix(h * 0.86, h * 0.13, i / 4); let n = 0;
  S.paint(g => { for (const col of ['#f00', '#0f0']) { g.type(DAY.kg, w / 2, h * 0.52, big, {c: col}); g.type(`kilograms, ${DAY.reps} times`, w / 2, h * 0.52 + 42, 17, {c: col, ff: 'Onest', w: 500, tr: 0}); } });
  c.top(DAY.ex, '<span id="q">Set 1 of 4</span>'); const Q = c.root.querySelector('#q'), hint = c.add('<p class="lay ctr" style="bottom:36px;margin:0;font-weight:600;color:#1A1440">Hold to pour a set</p>'), L = c.spring(lv(0), v => (S.u.uL = v), {k: 60, d: 12}), bed = K.bed(420, 1.2); c.end(() => bed.stop()); let X = w / 2;
  const H = c.hold(c.root, 1300, (p, dn) => { if (n > 3) return; L.set(mix(lv(n), lv(n + 1), p)); if (dn) { S.push(X + (Math.random() - 0.5) * 30, 26, 2); bed.level(0.9, 380 + p * 520 + n * 120); } else bed.level(0); hint.style.opacity = 1 - p * 2; }, () => {
    n++; bed.level(0); K.snd.pluck(K.snd.N[1 + n * 2], 0.26, 2); S.push(X, 260, 8); if (n < 4) { c.swap(Q, `Set ${n + 1} of 4`); hint.textContent = ['', 'Rest, then pour again', 'Halfway up', 'Last one'][n]; hint.style.opacity = 1; hint.style.color = n > 0 ? '#fff' : INK; c.after(500, () => H.reset()); return; }
    H.lock(); hint.remove(); K.snd.chime(); K.snd.whoosh(1.8); c.root.querySelector('.top').style.color = '#fff'; L.k = 26; L.d = 10; L.to(-60); c.run(1400, k => (S.u.uDeep = k)); c.after(620, () => { const s = Math.min(100, w * 0.25); S.paint(g => { g.type('Work', w / 2, h * 0.42, s, {c: '#0f0'}); g.type('done.', w / 2, h * 0.42 + s, s, {c: '#0f0', it: 1}); }); c.root.querySelector('.top').remove(); c.root.style.setProperty('--btn', '#fff'); c.root.style.setProperty('--on', INK); c.show(c.add(`<p class="sub lay ctr" style="top:${h * 0.42 + s * 1.5}px;color:#fff;opacity:.94">4 sets and ${DAY.total} kg. High tide.</p>`), 300); c.show(c.btn('Back to homepage', () => c.go('home')), 700); });
  }, {down: e => { X = e.clientX ? c.at(e)[0] : w / 2; }, ok: e => !e.target.closest('button')});
}});
}
