/* 10. Sand. A raked garden in evening light. A set is one ring, raked round a stone. */
{
const {mix, st, clamp, DAY} = K, INK = '#38203F';
/* the sand is a height map drawn with a rake. The shader lights it from the top left and adds the grain and the stones. */
const FRAG = `uniform vec4 uS0,uS1,uS2,uS3;uniform float uWarm,uDusk;
float ht(vec2 p){return texture2D(uH,p/uRes).r;}
float hs(vec2 p){return (ht(p)*2.+ht(p+vec2(1.1,0.))+ht(p-vec2(1.1,0.))+ht(p+vec2(0.,1.1))+ht(p-vec2(0.,1.1)))/6.;}
void stone(inout vec3 c,vec2 p,vec4 s){if(s.z<1.)return;vec2 d=(p-s.xy)/s.z;if(dot(d,d)>6.5)return;d.y*=1.16;float a=atan(d.y,d.x),w=1.+.05*sin(a*2.+s.x)+.035*sin(a*3.+s.y)+.018*sin(a*5.);
  vec2 sd=d-vec2(.42,.46);float sl=length(vec2(dot(sd,vec2(.72,.69))*.72,dot(sd,vec2(-.69,.72))));c*=mix(vec3(1.),vec3(.50,.40,.62),smoothstep(1.18,.62,sl)*.86);
  c*=mix(vec3(1.),vec3(.55,.45,.66),smoothstep(1.24,.98,length(d)/w)*.55);
  float l=length(d)/w;c+=vec3(1.,.62,.45)*s.w*exp(-max(l-1.,0.)*3.6)*.34;
  if(l<1.02){float z=sqrt(max(1.-l*l,0.));z=pow(z,.62);vec3 n=normalize(vec3(d/w*1.05,z*.95));n.xy+=(vec2(fbm(p*.11),fbm(p*.11+9.))-.45)*.3;n=normalize(n);
    float k=max(dot(n,normalize(vec3(-.58,-.62,.62))),0.),sp=hash(floor(p*1.4)),gr=fbm(p*.055+s.xy);vec3 b=mix(vec3(.30,.24,.36),vec3(.55,.46,.58),gr);b*=.93+.14*sp;
    vec3 o=b*(.34+1.02*k)+vec3(1.,.9,.86)*pow(k,14.)*.3+vec3(.55,.40,.75)*pow(1.-z,2.2)*.22;
    o=mix(o,o*vec3(1.5,1.02,.86)+vec3(.62,.27,.16)*(.35+.65*k)+vec3(1.,.7,.5)*pow(1.-l,1.2)*.22,s.w);c=mix(c,o,smoothstep(1.02,.985,l));}}
vec3 shade(vec2 p){
  float h=hs(p),e=1.3;vec2 g=vec2(hs(p+vec2(e,0.))-hs(p-vec2(e,0.)),hs(p+vec2(0.,e))-hs(p-vec2(0.,e)));
  float big=fbm(p*.006),dune=fbm(p*.006+vec2(.03,.03))-big;vec2 gn=(vec2(hash(p),hash(p+3.7))-.5);
  vec3 n=normalize(vec3(-g*4.3-gn*.17-vec2(dune)*1.4,1.));float k=dot(n,normalize(vec3(-.60,-.55,.58)));
  vec3 lo=vec3(.60,.46,.67),mi=vec3(.915,.805,.875),hi=vec3(1.,.945,.92);vec3 c=k<.58?mix(lo,mi,smoothstep(.12,.58,k)):mix(mi,hi,smoothstep(.58,.92,k));
  c*=mix(.66,1.,smoothstep(.12,.5,h));c*=.965+.07*hash(floor(p*1.5)+.5);c+=step(.9975,hash(floor(p*1.2)))*.16;
  c=mix(c,c*vec3(1.04,.955,.93),smoothstep(0.,1.,p.y/uRes.y)*.6);c=mix(c,c*vec3(1.06,.93,.86)+vec3(.05,.01,0.),uWarm);
  stone(c,p,uS0);stone(c,p,uS1);stone(c,p,uS2);stone(c,p,uS3);
  vec2 q=p/uRes-.5;return c*(1.-dot(q,q)*.22);
}`;
const garden = (c, stones = []) => {
  const {w, h} = c, G = c.gl(FRAG, ['uH']), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), Z = [0, 0, 0, 0], u = {uWarm: 0, uDusk: 0}; [0, 1, 2, 3].forEach(i => (u['uS' + i] = stones[i] || Z)); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round';
  const S = {g, cv, u, dirty: true, line(path, width, col, a = 1) { g.globalAlpha = a; g.lineWidth = width; g.strokeStyle = col; g.beginPath(); path(g); g.stroke(); g.globalAlpha = 1; S.dirty = true; },
    /* a rake: smooth the ground first, then one groove and one ridge for every tooth */
    rake(x0, y0, x1, y1, teeth = 7, gap = 9) { const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, cx = Math.cos(a), cy = Math.sin(a), W = teeth * gap; g.lineCap = 'butt'; S.line(q => { q.moveTo(x0, y0); q.lineTo(x1, y1); }, W + 4, '#808080', 0.92); g.lineCap = 'round'; for (let i = 0; i < teeth; i++) { const o = (i - (teeth - 1) / 2) * gap; S.line(q => { q.moveTo(x0 + cx * (o + gap / 2), y0 + cy * (o + gap / 2)); q.lineTo(x1 + cx * (o + gap / 2), y1 + cy * (o + gap / 2)); }, 3, '#a8a8a8', 0.8); S.line(q => { q.moveTo(x0 + cx * o, y0 + cy * o); q.lineTo(x1 + cx * o, y1 + cy * o); }, 3.6, '#4a4a4a'); } },
    ring(x, y, r, a0, a1, teeth = 3, gap = 8) { const arc = (q, R) => { q.ellipse(x, y, R, R * 0.93, 0, a0, a1); }; S.line(q => arc(q, r), teeth * gap + 2, '#808080'); for (let i = 0; i < teeth; i++) { const o = r + (i - (teeth - 1) / 2) * gap; S.line(q => arc(q, o + gap / 2), 3, '#a8a8a8', 0.8); S.line(q => arc(q, o), 3.6, '#4a4a4a'); } },
    rows(y0, y1, gap = 11) { for (let y = y0; y < y1; y += gap) { const f = q => { q.moveTo(-4, y); for (let x = 0; x <= w + 8; x += 12) q.lineTo(x, y + Math.sin(x * 0.012 + y * 0.004) * 7); }; S.line(f, 3.4, '#565656', 0.85); g.save(); g.translate(0, gap / 2); S.line(f, 3, '#9c9c9c', 0.7); g.restore(); } },
    carve(t, x, y, size, {it, a = 1} = {}) { g.save(); g.globalAlpha = a; g.font = `${it ? 'italic ' : ''}520 ${size}px Fraunces`; try { g.letterSpacing = size * -0.02 + 'px'; } catch {} g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#9d9d9d'; g.strokeText(t, x, y); g.fillStyle = '#262626'; g.fillText(t, x, y); g.restore(); S.dirty = true; }, smooth(a, y = 0, H = h) { g.globalAlpha = a; g.fillStyle = '#808080'; g.fillRect(0, y, w, H); g.globalAlpha = 1; S.dirty = true; }, save() { const b = document.createElement('canvas'); b.width = w; b.height = h; b.getContext('2d').drawImage(cv, 0, 0); return b; }, load(b) { g.globalAlpha = 1; g.drawImage(b, 0, 0); S.dirty = true; }};
  c.tick(() => { if (S.dirty) { G.tex(0, cv); S.dirty = false; } S.each?.(); G.draw(u); }); return S;
};
K.add({id: 'sand', name: 'Sand', line: 'Rake a ring round the stone for every set.', pick: true, bg: '#E9D2DD', vars: {ink: INK, btn: INK, on: '#FFF3EC'},
welcome(c) {
  const {w, h} = c, s = Math.min(66, w * 0.166), y = h * 0.36, S = garden(c), hint = c.add('<p class="lay ctr" style="bottom:44px;margin:0;font-weight:600">Rake it away</p>'), bed = K.bed(2600, 0.5); c.end(() => bed.stop()); S.carve('Stop Starting', w / 2, y, s); S.carve('Over.', w / 2, y + s * 1.05, s); c.show(hint, 700); let px, py, dist = 0, on = false;
  c.drag(c.root, {start: (x, yy, e) => { if (on || e.target.closest('button')) return false; px = x; py = yy; }, move: (dx, dy, x, yy, vx, vy) => { if (on) return; const d = Math.hypot(x - px, yy - py); if (d < 5) return; S.rake(px, py, x, yy); if (Math.abs(yy - y) < s * 1.7) dist += d; px = x; py = yy; bed.level(clamp(Math.hypot(vx, vy) / 900) * 0.9, 1900 + Math.hypot(vx, vy)); if (Math.random() < 0.3) K.buzz(3); if (dist > w * 1.9) win(); }, end: (dx, dy, vx, vy, far) => { bed.level(0); if (on) return; if (far < 7 || dist > w * 1.15) win(); }});
  const win = () => { if (on) return; on = true; hint.remove(); bed.level(0.35, 1400); K.buzz([10, 40, 16]); K.snd.whoosh(1.1); const b = S.save(); let k = 0; c.run(900, u => { S.load(b); S.smooth(u); S.u.uWarm = u * 0.5; }, () => { bed.level(0); K.snd.chime(); const z = S.save(); c.run(1100, u => { S.load(z); S.carve('Start Making', w / 2, y, s * 0.96, {a: clamp(u * 1.5)}); S.carve('Progress.', w / 2, y + s * 1.22, s * 1.3, {it: 1, a: clamp(u * 1.6 - 0.6)}); }, null, u => u); c.show(c.add(`<p class="sub lay ctr" style="top:${y + s * 1.85}px;opacity:.86">Calm coaching, one session at a time.</p>`), 800); c.show(c.btn('Get started', () => c.go('home')), 1000); }); };
},
home(c) {
  const {w, h} = c, s = Math.min(62, w * 0.157, h * 0.088), t0 = h * 0.095 + s * 2.22 + 34, t1 = h - 138, gh = t1 - t0, m = Math.min(w, gh * 1.02), P = [[0.2, 0.24, 0.062, 'Mon', 'Upper body A'], [0.76, 0.2, 0.072, 'Tue', 'Lower body A'], [0.22, 0.78, 0.067, 'Thu', 'Upper body B'], [0.62, 0.68, 0.142, 'Today', '']], st4 = P.map((p, i) => [p[0] * w, t0 + p[1] * gh, p[2] * m, i === 3 ? 0.55 : 0]), S = garden(c, st4);
  S.rows(t0 + 12, t1 - 4); st4.forEach((q, i) => { const n = i === 3 ? 1 : 3; for (let k = 0; k < n; k++) S.ring(q[0], q[1], q[2] + 15 + k * 17, 0, 7, 2, 8.5); }); S.smooth(1, 0, t0);
  c.top(DAY.date, DAY.streak + ' days'); c.words(c.add(`<h1 class="f lay" style="top:${h * 0.095}px;font-size:${s}px"></h1>`), 'Lower<br>body B', {d: 120}); c.show(c.add(`<p class="sub lay" style="top:${h * 0.095 + s * 2.22}px;opacity:.86">${DAY.info}</p>`), 340);
  const T = st4[3], r0 = T[2], pr = c.spring(1, v => { S.u.uS3 = [T[0], T[1], r0 * v, 0.55 + (1 - v) * 3]; }, {k: 260, d: 20}), go = () => { K.snd.thud(); K.buzz(14); pr.x = 0.93; pr.to(1); c.after(260, () => c.go('session')); };
  st4.slice(0, 3).forEach((q, i) => { const b = c.add(`<button style="position:absolute;left:${q[0] - 34}px;top:${q[1] - 34}px;width:68px;height:68px;border-radius:50%" aria-label="${P[i][4]}, done"></button>`); c.on(b, 'click', () => { K.snd.tone(150 + i * 40, {d: 0.18, v: 0.3}); K.buzz(); c.toast(`${P[i][3]}, ${P[i][4]}. Done, three rings.`); }); });
  const b = c.add(`<button style="position:absolute;left:${T[0] - r0 - 8}px;top:${T[1] - r0 - 8}px;width:${r0 * 2 + 16}px;height:${r0 * 2 + 16}px;border-radius:50%;color:#FFF3EC;font:600 16px Onest;text-shadow:0 1px 5px rgba(70,20,50,.6)">Today</button>`); c.on(b, 'pointerdown', () => pr.to(0.95)); c.on(b, 'pointerup', () => pr.to(1)); c.on(b, 'click', go); c.show(c.btn('Start session', go, 'bottom:64px'), 460); c.nav('bottom:8px');
},
session(c) {
  const {w, h} = c, x = w / 2, y = h * 0.38, r = w * 0.135, S = garden(c, [[x, y, r, 0.12]]), Rg = i => r + 25 + i * 29, bed = K.bed(2300, 0.5); c.end(() => bed.stop()); let n = 0, base = S.save(), pp = 0;
  c.top(DAY.ex, '<span id="q">Set 1 of 4</span>'); const Q = c.root.querySelector('#q'), N = c.add(`<div class="lay ctr" style="top:${h * 0.7}px"><p class="f" style="font-size:${Math.min(76, w * 0.19)}px">${DAY.kg}<span style="font-size:.42em"> kg</span></p><p class="sub" style="margin-top:2px;opacity:.86">${DAY.reps} times. Slow on the way down.</p></div>`), hint = c.add('<p class="lay ctr" style="bottom:30px;margin:0;font-weight:600">Hold to rake a ring</p>'), A0 = -Math.PI / 2;
  const H = c.hold(c.root, 1500, (p, dn) => { if (n > 3) return; const e = p * p * (3 - 2 * p); S.load(base); if (e > 0.002) S.ring(x, y, Rg(n), A0, A0 + e * Math.PI * 2, 3, 8); bed.level(dn ? 0.75 : p > 0 ? 0.3 : 0, 1700 + Math.sin(e * 6.28) * 500 + n * 200); S.u.uS0 = [x, y, r * (1 - p * 0.02), 0.12 + (n + e) * 0.17]; hint.style.opacity = 1 - p * 2; }, () => {
    S.load(base); S.ring(x, y, Rg(n), 0, 7, 3, 8); base = S.save(); n++; bed.level(0); K.snd.tone(130 + n * 32, {d: 1.4, v: 0.26}); K.snd.pluck(K.snd.N[1 + n * 2], 0.14, 1.8); if (n < 4) { c.swap(Q, `Set ${n + 1} of 4`); hint.textContent = ['', 'Breathe, then the next ring', 'Halfway', 'The last ring'][n]; hint.style.opacity = 1; c.after(350, () => H.reset()); return; }
    /* the rings keep travelling until they reach the edge of the garden */
    H.lock(); hint.remove(); c.hide(N, 320); c.root.querySelector('.top').remove(); K.snd.whoosh(2); K.snd.chime(); bed.level(0.7, 1500); let k = 4; const clear = () => { g2.save(); g2.translate(x, h * 0.66); g2.scale(1, 0.46); const o = g2.createRadialGradient(0, 0, w * 0.2, 0, 0, w * 0.6); o.addColorStop(0, 'rgba(128,128,128,1)'); o.addColorStop(0.55, 'rgba(128,128,128,.85)'); o.addColorStop(1, 'rgba(128,128,128,0)'); g2.fillStyle = o; g2.fillRect(-w, -w, w * 2, w * 2); g2.restore(); }, g2 = S.g, max = Math.ceil((h * 0.75) / 29); c.run(2300, u => { while (k < 4 + u * (max - 4)) { S.ring(x, y, Rg(k), 0, 7, 3, 8); k++; clear(); } S.u.uWarm = u * 0.7; S.u.uS0 = [x, y, r * (1 + 0.1 * u), 0.8 + 0.2 * u]; }, () => bed.level(0), u => u); const s = Math.min(76, w * 0.19); c.after(900, () => { c.words(c.add(`<h1 class="f lay ctr" style="top:${h * 0.6}px;font-size:${s}px;white-space:nowrap"></h1>`), 'Work <i>done.</i>', {gap: 160}); c.show(c.add(`<p class="sub lay ctr" style="top:${h * 0.6 + s * 1.28}px;opacity:.9">4 sets and ${DAY.total} kg, lifted slowly.</p>`), 500); c.show(c.btn('Back to homepage', () => c.go('home')), 700); });
  }, {ok: e => !e.target.closest('button')});
}});
}
