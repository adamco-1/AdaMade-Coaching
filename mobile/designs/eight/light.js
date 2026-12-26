/* 4. The wave of light on the finish screen. The two pictures are the real tile of the app: before and after the session. */
{
const load = n => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(i); i.src = `tiles/${n}.webp`; }); K.tiles = {}; for (const n of '0123456d') K.need['t' + n] = load(n).then(i => (K.tiles[n] = i));
const FRAG = `uniform vec4 uT;uniform vec2 uC;uniform float uK,uM,uAmp,uPh,uL;
float fld(vec2 p){if(uM<.5){vec2 c=vec2(uT.x+uT.z*.5,uT.y+uT.w+300.);return length((p-c)*vec2(.86,1.))-mix(215.,300.+uT.w+150.,uK);}
 if(uM<1.5){vec2 q=p-uC;float a=atan(q.y,q.x);return length(q)-uK*470.-sin(a*5.+uPh*.6)*4.*uL;}
 float y=(p.y-uT.y)/uT.w,e=exp(-pow((y-.5)*2.5,2.));return p.x-uT.x-mix(-70.,uT.z+70.,uK)-uAmp*e*(sin(y*30.+uPh)*.6+sin(y*53.-uPh*1.4)*.4);}
vec4 one(sampler2D t,vec2 p){vec2 u=(p-uT.xy)/uT.zw;vec2 i=step(vec2(0.),u)*step(u,vec2(1.));vec4 c=texture2D(t,clamp(u,0.,1.));c.a*=i.x*i.y;return c;}
vec4 tile(vec2 p,float n){return n>.5?one(tB,p):one(tA,p);}
vec3 shade(vec2 p){vec3 bg=vec3(.0902,.0627,.1176);float d=fld(p);vec2 g=vec2(fld(p+vec2(1.,0.))-d,fld(p+vec2(0.,1.))-d);g/=max(length(g),.3);
 float s=step(d,0.),near=exp(-d*d/1500.)*uL;vec3 c=vec3(0.);float al=0.;
 for(int i=0;i<5;i++){float k=float(i)-2.;vec2 o=g*near*(30.*(d<0.?-.55:1.)+k*5.5);vec4 r=tile(p-o*1.16,s),e=tile(p-o,s),b=tile(p-o*.84,s);c+=vec3(mix(bg.r,r.r,r.a),mix(bg.g,e.g,e.a),mix(bg.b,b.b,b.a))*.2;al+=e.a*.2;}
 float A=one(tA,p).a;vec3 li=vec3(1.,.97,.92)*exp(-abs(d)/2.)*.85+vec3(1.,.80,.62)*exp(-pow((d+9.)/11.,2.))*.40+vec3(1.,.48,.62)*exp(-pow((d+27.)/17.,2.))*.30+vec3(.56,.40,.96)*exp(-pow((d+54.)/26.,2.))*.26+vec3(.36,.72,.95)*exp(-pow((d-10.)/9.,2.))*.22;
 li*=uL*(A+.10*exp(-abs(d)/40.));return c+li*(1.-c*.62);}`;
const make = (c, m) => { const {w, h} = c, tw = Math.min(262, w - 60), th = (tw * 730) / 540, T = [(w - tw) / 2, 26, tw, th], G = c.gl(FRAG, ['tA', 'tB']); if (!G.ok) c.root.querySelector('p')?.remove(); else { G.tex(0, K.tiles[4]); G.tex(1, K.tiles.d); } let k = 0, L = 0, amp = 0, ph = 0, C = [w / 2, T[1] + th * 0.6], done = false, busy = false, want = 0;
  const D2 = G.ok ? null : c.canvas(g => { g.drawImage(K.tiles[4], ...T); g.save(); g.beginPath(); if (m === 1) g.arc(C[0], C[1], k * 470, 0, 7); else if (m === 2) g.rect(0, 0, T[0] - 70 + k * (tw + 140), h); else g.rect(0, T[1] + th * (1 - k * 1.2), w, h); g.clip(); g.drawImage(K.tiles.d, ...T); g.restore(); });
  const paint = () => { if (want) return; want = requestAnimationFrame(() => { want = 0; if (c.dead) return; if (G.ok) G.draw({uT: T, uC: C, uK: k, uM: m, uAmp: amp, uPh: ph, uL: L}); else D2.now(); }); }; c.end(() => cancelAnimationFrame(want));
  const say = c.add(`<h4 class="t f mid" style="top:${T[1] + th + 20}px"></h4>`), sub = c.add(`<p class="s mid" style="top:${T[1] + th + 56}px;margin:0"></p>`), S0 = [['One tap <i>to finish.</i>', 'Press the button below.'], ['Hold <i>the tile.</i>', 'Keep your finger still for a second.'], ['Slide <i>across it.</i>', 'From left to right.']][m];
  const tell = a => { c.swap(say, a[0]); sub.textContent = a[1]; }, end = () => { done = true; busy = false; k = 1; L = 0; amp = 0; paint(); tell(['All four, <i>done.</i>', '3,840 kg lifted today']); K.snd.chime(); K.buzz([12, 50, 22]); if (go) c.vis(go, false); c.vis(re, true); }, reset = () => { K.snd.tap(); done = busy = false; k = L = amp = 0; paint(); tell(S0); if (go) c.vis(go, true); c.vis(re, false); };
  const sweep = (from, ms) => { busy = true; K.snd.whoosh(ms / 1000); K.buzz(6); if (K.calm) return end(); c.run(ms, u => { k = K.mix(from, 1, u); const f = K.st(0.86, 1, u); L = Math.min(1, L + 0.12) * (1 - f); amp *= 0.985; ph += 0.09; paint(); }, end, u => (m === 0 ? u * u * (3 - 2 * u) * 0.75 + u * 0.25 : 1 - (1 - u) ** 2.2)); };
  let go = m === 0 ? c.big('Finish session', () => { if (!busy && !done) { K.snd.tap(); sweep(0, 1250); } }) : null; const re = c.ghost('Play it again', reset); re.style.height = '52px'; c.vis(re, false);
  if (m === 1) { const pad = c.pad('Hold to finish the session', ...T); let H = c.hold(pad, 1000, (p, dn) => { if (busy || done) return; k = 0.34 * p ** 1.3; L = K.st(0, 0.15, p); ph += 0.12; paint(); }, () => { if (!done && !busy) { K.snd.pluck(587, 0.12, 1); sweep(k, 760); } H.reset0 = 1; }, {ok: () => !busy && !done, down: e => { if (e.clientX !== undefined) C = c.at(e); K.snd.tone(196, {a: 0.4, d: 0.8, v: 0.08}); K.buzz(); }}); c.on(re, 'click', () => H.reset()); c.on(pad, 'contextmenu', e => e.preventDefault()); }
  if (m === 2) { const pad = c.pad('Slide across to finish the session', ...T); let on = false, tk = null; const bed = K.bed(700, 1.2); c.end(() => bed.stop()); const home = () => { const a = k, l = L; c.run(320, u => { k = a * (1 - u); L = l * (1 - u); amp *= 0.9; paint(); }); };
    c.drag(pad, {start: () => { if (busy || done) return false; on = true; tk = c.tick(dt => { ph += dt * 13; amp += (5 - amp) * dt * 3; paint(); }); }, move: (dx, dy, x, y, vx) => { k = K.clamp((dx + 0) / (tw + 60)); L = K.st(0, 0.08, k); amp = Math.min(34, Math.max(amp, Math.abs(vx) / 26)); bed.level(Math.min(0.8, Math.abs(vx) / 900), 400 + k * 900); }, end: (dx, dy, vx) => { on = false; tk?.(); tk = null; bed.level(0); if (k > 0.34 || vx > 520) sweep(k, 620); else home(); }}); c.key(pad, q => q > 0 && !busy && !done && sweep(0, 1000)); }
  tell(S0); paint(); };
K.ideas.push({id: 'light', short: 'Wave of light', name: 'Wave of light', h: 556, text: 'For the finish screen. Light passes over today’s tile and turns the plan into what your client really did.', opts: [
  {name: 'Sweep', pick: true, text: 'One tap. A curved wave of light rises from the button, bends the tile as it passes and leaves the finished tile behind it.', make: c => make(c, 0)},
  {name: 'From the finger', text: 'Hold the tile. A ring of light grows under the finger, then runs out to every edge. Let go early and it goes back.', make: c => make(c, 1)},
  {name: 'Sound wave', text: 'Slide across the tile. The edge of the light is a sound wave, and it moves as fast as your finger.', make: c => make(c, 2)},
]});
}
