/* 2. Edge. A black room. The rim of the phone is the progress bar. */
{
const {mix, st, clamp, DAY} = K;
/* along(p) = how far round the rim a point is, 0 at the bottom middle, 1 at the top middle, the same on both sides */
const FRAG = `uniform vec2 uHalf,uTouch;uniform vec3 uCol,uCol2,uA,uB,uD;uniform float uRad,uP,uBase,uFlood,uSeed,uPull,uSplit,uPow,uV1,uV2,uV3;
float box(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
float along(vec2 q,vec2 b,float r){vec2 c=b-r;float x=abs(q.x),y=q.y,a=1.5708*r,P=2.*c.x+2.*c.y+2.*a,s;
  if(x>c.x&&y>c.y)s=c.x+r*atan(x-c.x,y-c.y);else if(x>c.x&&y<-c.y)s=c.x+a+2.*c.y+r*atan(-(y+c.y),x-c.x);
  else if(x-b.x>abs(y)-b.y)s=c.x+a+c.y-y;else s=y>0.?x:c.x+2.*a+2.*c.y+c.x-x;return clamp(s/P,0.,1.);}
float glow(float d,float w){return exp(-abs(d)/1.5)*1.15+exp(-abs(d)/(10.*w))*.62+exp(-abs(d)/(46.*w))*.3;}
vec3 shade(vec2 p){
  vec2 q=p-uRes*.5;float t=uTime;float d=box(q,uHalf,uRad),s=along(q,uHalf,uRad);
  /* away from the rim, light spreads by angle, so there is no crease in the middle */
  s=mix(s,atan(abs(q.x)/uHalf.x,q.y/uHalf.y)/3.14159,smoothstep(0.,64.,-d));
  float br=.93+.07*sin(t*.63);
  /* the rim leans towards the finger */
  float near=exp(-dot(p-uTouch,p-uTouch)/16000.)*uPull;d+=near*22.*exp(-abs(d)/40.);
  float fl=.82+.36*fbm(vec2(s*9.,t*.35));
  vec3 c=vec3(0.);
  if(uSplit<.5){
    float in_=clamp(-d/90.,0.,1.),lit=smoothstep(uP+.012+in_*.16,uP-.012-in_*.1,s)*step(.0005,uP),tip=exp(-pow((s-uP)/.018,2.))*step(.002,uP)*(1.-step(.995,uP));
    vec3 hot=mix(uCol,uCol2,smoothstep(0.,1.,s));
    c+=hot*glow(d,1.+uSeed)*fl*max(uBase,lit)*uPow*br;
    c+=mix(hot,vec3(1.),.75)*exp(-abs(d)/1.7)*lit*uPow*.8;
    c+=mix(hot,vec3(1.),.6)*tip*(exp(-abs(d)/5.)*1.4+exp(-abs(d)/30.)*.5);
  }else{
    /* three arcs: the floor is Train, the left wall is Breathe, the right wall is Protein */
    float w=clamp(-d/90.,0.,1.),k=s<.215?0.:q.x<0.?1.:2.,f=k<.5?.5+.5*sign(q.x)*s/.215:(s-.215)/.785,v=k<.5?uV1:k<1.5?uV2:uV3;vec3 h=k<.5?uA:k<1.5?uB:uD;
    float gap=k<.5?.05:.022,in_=smoothstep(gap,gap+.02+w*.3,f)*smoothstep(1.-gap,1.-gap-.02-w*.12,f),lit=smoothstep(v+.012+w*.12,v-.012-w*.12,f)*step(.001,v);
    c+=h*in_*(glow(d,1.)*fl*lit*br+exp(-abs(d)/1.2)*.3)*uPow;c+=mix(h,vec3(1.),.7)*exp(-abs(d)/1.6)*lit*in_*.75*uPow;
  }
  /* the seed: a point of light before there is a rim */
  c+=mix(uCol2,vec3(1.),.6)*uSeed*(exp(-length(q)/3.)*1.6+exp(-length(q)/26.)*.5);
  float in2=smoothstep(uFlood*max(uRes.x,uRes.y)*.62-40.,uFlood*max(uRes.x,uRes.y)*.62-120.,-d);
  vec3 full=mix(uCol2,vec3(1.,.985,.97),smoothstep(-40.,uFlood*380.,-d)*.6+.4);
  return uFlood>.001?mix(c,full,clamp(1.-smoothstep(uFlood*uRes.y*.6-160.,uFlood*uRes.y*.6,-d),0.,1.)):c;
}`;
const V = K.hex('#7A5CFF'), Q = K.hex('#3FD0D4'), P = K.hex('#F2B5D4'), G = K.hex('#FFD59A'), W = [1, 1, 1];
const rim = (c, o) => { const g = c.gl(FRAG), u = {uHalf: [c.w / 2 - 5, c.h / 2 - 5], uRad: Math.min(52, c.w * 0.13), uCol: V, uCol2: Q, uA: V, uB: Q, uD: P, uP: 0, uBase: 0, uFlood: 0, uSeed: 0, uPull: 0, uTouch: [c.w / 2, c.h], uSplit: 0, uPow: 1, uV1: 0, uV2: 0, uV3: 0, ...o}; c.tick(() => g.draw(u)); return u; };
K.add({id: 'edge', name: 'Edge', line: 'The rim of the phone fills with light as you work.', bg: '#000', vars: {ink: '#F6F2FF', btn: '#fff', on: '#0B0812'},
welcome(c) {
  const {w, h} = c, u = rim(c, {uHalf: [3, 3], uRad: 3, uPow: 0, uBase: 1, uSeed: 0}), s = Math.min(58, w * 0.145);
  const T = c.add(`<h1 class="f lay ctr" style="top:${h * 0.24}px;font-size:${s}px"></h1>`), hint = c.add('<p class="lay ctr" style="bottom:52px;margin:0;font-weight:500;opacity:.8">Press and hold</p>'); c.show(hint, 1500);
  c.run(1400, k => (u.uSeed = k)); c.words(T, 'Stop Starting<br>Over.', {d: 500});
  const H = c.hold(c.root, 1500, p => { const e = 1 - (1 - p) ** 3, a = p < 0.001 ? 0 : 1; u.uPow = Math.min(1, p * 6) * 0.95; const z = mix(3, 1, 1) * 1; u.uHalf = [mix(z, w / 2 - 5, e), mix(z, h / 2 - 5, e ** 1.25)]; u.uRad = Math.min(u.uHalf[0], u.uHalf[1], mix(90, Math.min(52, w * 0.13), p)); u.uSeed = 1 - e * a; T.style.opacity = 1 - st(0.1, 0.6, p); T.style.filter = p > 0.05 ? `blur(${p * 14}px)` : ''; hint.style.opacity = 0.8 - p * 2; }, () => { K.snd.chime(); u.uSeed = 0; T.style.filter = ''; T.style.top = h * 0.34 + 'px'; T.style.opacity = 1; c.words(T, 'Start Making<br><i>Progress.</i>'); hint.remove(); c.run(900, k => (u.uPow = 1.7 - 0.8 * k)); c.show(c.add(`<p class="sub lay ctr" style="top:${h * 0.34 + s * 2.4}px">Calm coaching, one session at a time.</p>`), 420); c.show(c.btn('Get started', () => c.go('home'), 'bottom:44px;left:32px;right:32px'), 640); }, {down: () => K.snd.whoosh(1.3), tick: p => K.snd.pluck(130 + p * 160, 0.07, 0.5), ok: e => !e.target.closest('button')});
},
home(c) {
  const {w, h} = c, u = rim(c, {uSplit: 1, uPow: 0}), s = Math.min(70, w * 0.175); c.run(1400, k => { u.uPow = k; u.uV1 = 0.12 * k; u.uV2 = k; u.uV3 = 0.66 * k; });
  const row = (t, v, col, css) => c.show(c.add(`<div style="position:absolute;${css}"><p class="cap" style="opacity:.7">${t}</p><p class="f" style="font-size:25px;color:${col};margin-top:3px">${v}</p></div>`), 500);
  row('Breathe', 'Done', '#6FE0DF', `left:34px;top:${h * 0.075 + 14}px`); row('Protein', '96 of 145 g', '#F7C6DD', `right:34px;top:${h * 0.075 + 14}px;text-align:right`);
  c.words(c.add(`<h1 class="f lay ctr" style="top:${h * 0.3}px;font-size:${s}px"></h1>`), 'Lower<br>body B', {d: 150}); c.show(c.add(`<p class="sub lay ctr" style="top:${h * 0.3 + s * 2.3}px">${DAY.info}</p>`), 420);
  c.show(c.add(`<p class="cap lay ctr" style="bottom:150px">Train, 0 of 15 sets. ${DAY.streak} days in a row.</p>`), 560); c.show(c.btn('Start session', () => c.go('session'), 'bottom:76px;left:32px;right:32px'), 520); c.nav('bottom:20px');
},
session(c) {
  const {w, h} = c, cols = [[V, Q], [Q, K.hex('#8FE3CF')], [K.hex('#B79CFF'), P], [P, G]], u = rim(c, {uP: 0, uBase: 0.05, uCol: V, uCol2: Q}), big = Math.min(200, w * 0.5); let n = 0;
  const top = c.add(`<div class="lay ctr" style="top:52px"><p class="f" style="font-size:27px">${DAY.ex}</p><p class="cap" style="margin-top:5px"></p></div>`), sub = top.lastElementChild; sub.textContent = 'Set 1 of 4';
  const N = c.add(`<div class="lay ctr" style="top:${h * 0.29}px"><p class="f" style="font-size:${big}px;line-height:1">${DAY.kg}</p><p class="sub" style="margin-top:6px">kilograms, ${DAY.reps} times</p></div>`), hint = c.add('<p class="lay ctr" style="bottom:58px;margin:0;font-weight:500">Hold anywhere to log</p>'), num = N.firstElementChild; c.show(N, 100);
  const H = c.hold(c.root, 1300, (p, dn) => { u.uP = 1 - (1 - p) ** 1.6; u.uPull = p * (dn ? 1 : 0.4); num.style.transform = `scale(${1 + p * 0.05})`; hint.style.opacity = 1 - p * 2.4; u.uPow = 1 + p * 0.25; }, () => {
    n++; u.uPull = 0; K.snd.pluck(K.snd.N[1 + n * 2], 0.26, 2); if (n < 4) { c.run(900, k => { u.uPow = 2.1 - 1.1 * k; }, () => { const [a, b] = cols[n]; c.run(700, k => (u.uPow = 1 - k), () => { u.uCol = a; u.uCol2 = b; u.uBase = 0.05 + n * 0.09; H.reset(); u.uPow = 0; c.run(500, k => (u.uPow = k)); c.swap(sub, `Set ${n + 1} of 4`); hint.style.opacity = 1; hint.textContent = ['', 'Again, when you are ready', 'Halfway. Hold for set 3', 'Last one'][n]; }); }); return; }
    H.lock(); K.snd.chime(); K.snd.whoosh(1.6); c.hide(N, 500); c.hide(top, 400); hint.remove(); u.uCol2 = P; c.run(2000, k => (u.uFlood = k * 1.12), null, k => k * k * (3 - 2 * k)); c.after(1050, () => { c.root.style.setProperty('--ink', '#1B1230'); c.root.style.setProperty('--btn', '#1B1230'); c.root.style.setProperty('--on', '#fff'); const s = Math.min(96, w * 0.24); c.words(c.add(`<h1 class="f lay ctr" style="top:${h * 0.32}px;font-size:${s}px"></h1>`), 'Work<br><i>done.</i>', {gap: 160}); c.show(c.add(`<p class="sub lay ctr" style="top:${h * 0.32 + s * 2.4}px">4 sets and ${DAY.total} kg, lifted slowly.</p>`), 500); c.show(c.btn('Back to homepage', () => c.go('home'), 'bottom:44px;left:32px;right:32px'), 800); });
  }, {down: e => { u.uTouch = e.clientX ? c.at(e) : [w / 2, h * 0.7]; }, tick: p => { K.snd.pluck(110 + p * 220, 0.06, 0.4); }, ok: e => !e.target.closest('button')});
  c.on(c.root, 'pointermove', e => { u.uTouch = c.at(e); });
}});
}
