/* The Lens app in Lantern. Glass is on the welcome screen, the schedule, the rest clock, the finish, Journey and Progress.
   Tabs, buttons and the sets are plain. st.log, st.rest and st.wave say which of the four options is on. */
{
const {mix, st: ss, clamp, TILE, WEEK, TODAY, hex} = K, PI = Math.PI;
const T = (K.T = {bg: '#0C0813', ink: '#EFE6E4', mute: '#A79BA7', faint: '#2E2433', line2: '#6E6070', acc: '#FFC9A3', hand: '#FFD9BE', s1: '#231A2A', s2: '#110C18', shade: '#000000', btn: '#FFD3B4', on: '#1A1020', lamp: '#FFB48A', pal: ['#FFA36B', '#FFD9A0', '#FF8FB4', '#A98BFF'], win: [[0, '#3A1B3A'], [0.55, '#A2526A'], [1, '#FFC08E']]});
const TABS = ['home', 'journey', 'progress'], LABEL = ['Homepage', 'Journey', 'Progress'];
const ICON = [ /* one pen, filled when chosen */
  g => { g.moveTo(-9, -1); g.lineTo(0, -9); g.lineTo(9, -1); g.lineTo(9, 7); g.quadraticCurveTo(9, 9, 7, 9); g.lineTo(-7, 9); g.quadraticCurveTo(-9, 9, -9, 7); g.closePath(); },
  g => { g.moveTo(-7, 10); g.lineTo(-7, -9); g.bezierCurveTo(-2, -13, 2, -5, 8, -9); g.lineTo(8, 2); g.bezierCurveTo(2, 6, -2, -2, -7, 2); },
  g => { for (const [x, y] of [[-7, 1], [0, -4], [7, -9]]) g.roundRect(x - 2.4, y, 4.8, 9 - y, 2.4); },
];
K.SCR = {};

K.app = (root, {log = 0, rest = 0, wave = 0, onscreen} = {}) => {
  const w = root.clientWidth, h = root.clientHeight, dpr = Math.min(2.5, devicePixelRatio || 1);
  const cv = K.el('<canvas class="gl" aria-hidden="true"></canvas>'); root.append(cv); const R = Glass(cv, w, h, dpr);
  if (!R) { root.append(K.el('<p class="lay ctr" style="top:40%;color:#fff">This page draws with WebGL 2, and it is switched off in this browser.</p>')); return {dead: true, st: {}, end() {}, set() {}, show() {}}; }
  const st = {log, rest, wave, secs: 60, done: false, day: TODAY, ses: K.session()}, base = K.scope(root, () => {}), A = base.paper(dpr), B = base.paper(dpr), img = new Image(); let cur = null, layer = null, wipe = null, alive = true;
  /* everything the shader needs to know, in plain names */
  const S = {w: [0, 0, 0, 0], f: [0, 0, 0, 0], v: [0, 0], keep: 1e5}, reset = () => Object.assign(S, {mix: 0, ball: {x: w / 2, y: -300, r: 1, kind: 0, mag: 0.94, glow: 0.25, fill: 0, level: 2}, tiles: [], ch: TILE.H, cr: 38, side: null, lamp: null}); reset();
  let bx = 0, by = 0, lx = w / 2, ly = h * 0.3, lp = 0; const col = {}, c3 = c => (col[c] ||= hex(c));
  const U = () => {
    const b = S.ball, H = [], C = [], D = [], E = [], BB = [], t = S.tiles; for (let i = 0; i < 3; i++) { const q = t[i]; if (!q || q.a < 0.01) { H.push(1, 0, 0, 0, 1, 0, 0, 0, 1); C.push(0, 0, 0, 0); D.push(0, 0, 0, 0); E.push(1, 0, 0, 0); BB.push(0, 0, 0, 0); continue; } const P = Glass.pose(q, TILE.W, S.ch), d = WEEK[q.i], m = q.blur * 14 + 3; H.push(...P.m); C.push(q.i, q.a, q.blur, q.lit); D.push(q.tx, q.ty, q.write, P.back); E.push(q.s, d.fig, d.nw || 200, 0); BB.push(P.bb[0] - m, P.bb[1] - m, P.bb[2] + m, P.bb[3] + m); }
    return {uV: S.v, uSide: t.length > 1 ? [1, S.side?.[0] || 0, S.side?.[1] || h] : [0, 0, 1], uDark: 1, uMix: S.mix, uKeep: S.keep, uCell: TILE.CELL, uS1: c3(T.s1), uS2: c3(T.s2), uInk: c3(T.ink), uAcc: c3(T.acc), uHand: c3(T.hand), uLampC: c3(T.lamp), uShade: c3(T.shade), 'uPal[0]': T.pal.flatMap(c3), uCs: [TILE.W, S.ch, S.cr], uLamp: [lx, ly, lp, Math.min(w * 0.62, 250)],
      'uG[0]': [b.x, b.y, b.r, b.r, 0, 0, 0, 0, 0, 0, 0, 0], 'uP[0]': [b.kind, 1, 0, b.pw || 0, 0, 0, 0, 0, 0, 0, 0, 0], uBall: [b.mag, b.glow, b.fill, b.level], 'uH[0]': H, 'uC[0]': C, 'uD[0]': D, 'uE[0]': E, 'uBb[0]': BB, uW: S.w, uWv: S.f, uAim: S.aim || 0};
  };
  base.tick(dt => { if (!alive) return; const b = S.ball, k = Math.min(1, dt * 14); if (!K.calm) S.v = [S.v[0] + ((b.x - bx) / dt / 1500 - S.v[0]) * k, S.v[1] + ((b.y - by) / dt / 1500 - S.v[1]) * k].map(v => (Math.abs(v) < 0.004 ? 0 : v)); bx = b.x; by = b.y;
    /* the lamp follows the glass, a little later */
    const L = S.lamp || (b.kind ? [b.x, b.y, 1] : [w / 2, h * 0.3, 0.7]), q = K.calm ? 1 : Math.min(1, dt * 9); lx += (L[0] - lx) * q; ly += (L[1] - ly) * q; lp += (L[2] - lp) * q; if (Math.abs(L[0] - lx) + Math.abs(L[1] - ly) < 0.05) { lx = L[0]; ly = L[1]; } if (Math.abs(L[2] - lp) < 0.002) lp = L[2];
    R.draw(U(), dt); });

  /* ---- shared parts of a screen ---- */
  const paint = f => { for (const q of [A, B]) { q.g.fillStyle = T.bg; q.g.fillRect(0, 0, w, h); } f?.(A.g, B.g); R.tex(0, A.cv); R.tex(1, B.cv); };
  const plates = () => { R.tex(2, K.front2d(st.done), 1); R.tex(3, K.inside(st.done), 1); };
  const says = (g, t, x, y, s, o = {}) => g.type(t, x, y, s, {c: T.ink, ...o}), small = (g, t, x, y, o = {}) => g.type(t, x, y, o.s || 14.5, {c: T.mute, ff: 'Onest', w: 500, tr: 0, ...o});
  const tabX = i => w / 2 + (i - 1) * Math.min(116, w * 0.295);
  const tabs = (a, b, i) => LABEL.forEach((n, k) => { const x = tabX(k), y = h - 43; for (const g of [a, b]) { const c = k === i ? T.ink : T.mute; g.save(); g.translate(x, y - 8); g.beginPath(); ICON[k](g); g.strokeStyle = g.fillStyle = c; g.lineWidth = 1.9; g.lineJoin = g.lineCap = 'round'; if (k === i) g.fill(); g.stroke(); g.restore(); g.type(n, x, y + 15.5, 12, {c, ff: 'Onest', w: k === i ? 600 : 500, tr: 0}); } });
  const nav = (c, i) => { const n = c.add(`<nav class="tabs" aria-label="Pages">${LABEL.map((t, k) => `<button style="left:${tabX(k) - 48}px" ${k === i ? 'aria-current="page"' : ''}>${t}</button>`).join('')}</nav>`); [...n.children].forEach((b, k) => c.on(b, 'click', () => { if (k === i) return; K.snd.tap(); K.buzz(); show(TABS[k], {from: [tabX(k), h - 43]}); })); return n; };
  const button = (c, t, f, bottom) => { const b = c.btn(t, () => f(b), `left:50%;right:auto;width:${Math.min(w - 48, 300)}px;transform:translateX(-50%);bottom:${bottom}px`); return b; };
  const topline = (g, l, r) => { small(g, l, 24, 46, {al: 'left'}); r && small(g, r, w - 24, 46, {al: 'right'}); };
  /* a tile that you can tilt with a finger. It remembers how it was let go */
  const tilt = (c, o) => { const q = {tx: 0.34, ty: -0.1, lift: 0}, sx = c.spring(q.tx, v => { q.tx = v; o(); }, {k: 120, d: 13}), sy = c.spring(q.ty, v => { q.ty = v; o(); }, {k: 120, d: 13}), sl = c.spring(0, v => { q.lift = v; o(); }, {k: 200, d: 20}); q.to = (x, y, l = 0) => { sx.to(clamp(x, -1.2, 1.2)); sy.to(clamp(y, -1.2, 1.2)); sl.to(l); }; q.kick = v => { sx.v += v; }; q.rest = () => q.to(0.34, -0.1, 0); q.from = (x, y) => { sx.set(x); sy.set(y); }; return q; };
  const T3 = (q, x, y, s, i, more) => ({i, x, y, s, rx: -q.ty * 0.27, ry: q.tx * 0.31, tx: q.tx, ty: q.ty, a: 1, blur: 0, lit: 1, write: 1, ...more});
  const back = (c, to = 'home') => { const b = c.add('<button class="x" aria-label="Back to homepage"><svg viewBox="0 0 24 24"><path d="M14.500 6l-6 6 6 6"/></svg></button>'); c.on(b, 'click', () => { K.snd.tap(); K.buzz(); show(to, {from: [32, 41]}); }); return b; };
  const app = {w, h, S, R, st, T, paint, plates, says, small, tabs, nav, button, topline, tilt, T3, back, show: (...a) => show(...a)};

  /* ---- moving between screens: the bubble ---- */
  const anim = (ms, f, done) => { let t = 0; wipe?.(); const x = base.tick(dt => { t += (dt * 1000) / ms; f(Math.min(1, t)); if (t >= 1) { x(); wipe = null; done?.(); } }); wipe = x; };
  const fade = ms => { S.w = [0, 0, 0, 1]; anim(ms, u => (S.w = [1 - (1 - u) ** 2, 0, 0, 1]), () => { S.w = [0, 0, 0, 0]; }); };
  const px = v => v.toFixed(1), clear = e => { e.style.clipPath = e.style.maskImage = e.style.webkitMaskImage = ''; };
  const show = (n, o = {}) => {
    const had = !!cur; if (!alive || (had && n === st.scr && !o.again)) return; if (had) { wipe?.(); wipe = null; if (S.w[3] === 1) S.w = [0, 0, 0, 0]; R.snap(U()); } cur?.stop();
    root.querySelectorAll('.layer.old').forEach(e => e.remove()); const ol = layer; if (ol) { ol.inert = true; ol.classList.add('old'); clear(ol); }
    S.w = [0, 0, 0, 0]; reset(); layer = K.el(`<div class="layer" data-scr="${n}"></div>`); root.append(layer); const c = K.scope(layer, show); c.w = w; c.h = h; cur = c; st.scr = n; K.SCR[n](c, app); K.round(layer);
    const me = layer; if (had && !K.calm && !o.plain) {
      const [x, y] = o.from || [w / 2, h / 2], far = Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y)), k = st.wave, ms = (o.ms || 1) * K.WAVES[k].ms, end = () => { S.w = [0, 0, 0, 0]; clear(me); ol?.remove(); };
      K.snd.wave(k);
      anim(ms, u => { const q = K.front(k, u, x, y, far, w, h, ms); S.w = q.w; S.f = q.f; S.aim = q.aim || 0;
        if (k === 1) { const r = q.w[2]; me.style.maskImage = me.style.webkitMaskImage = `radial-gradient(circle at ${x}px ${y}px,#000 ${px(Math.max(0, r - 44))}px,transparent ${px(r + 6)}px)`; if (ol) ol.style.maskImage = ol.style.webkitMaskImage = `radial-gradient(circle at ${x}px ${y}px,transparent ${px(Math.max(0, r - 6))}px,#000 ${px(r + 44)}px)`; }
        else { me.style.clipPath = `polygon(${q.pts(16).map(p => px(p[0]) + 'px ' + px(p[1]) + 'px').join()})`; if (ol) ol.style.clipPath = `path(evenodd,"M0 0H${w}V${h}H0ZM${q.pts(k === 3 ? -30 : -1).map(p => px(p[0]) + ' ' + px(p[1])).join('L')}Z")`; } }, end);
    } else if (had) { ol.animate([{opacity: 1}, {opacity: 0}], {duration: 150, easing: 'ease-out', fill: 'forwards'}).onfinish = () => ol.remove(); layer.animate([{opacity: 0}, {opacity: 1}], {duration: 220, easing: 'ease-out'}); fade(K.calm ? 160 : 220); }
    onscreen?.(n, st);
  };
  const api = {st, S, R, U, show, get cur() { return cur; }, dead: false,
    /* one of the four options changes. The screen it belongs to opens again */
    set(k, v, o) { st[k] = v; const scr = {log: 'session', rest: 'rest'}[k]; if (scr) show(scr, {again: 1, ...o}); },
    end() { alive = false; cur?.stop(); base.stop(); R.end(); root.replaceChildren(); }};
  root.style.background = T.bg; for (const [k, v] of Object.entries({ink: T.ink, btn: T.btn, on: T.on, acc: T.acc, faint: T.faint, mute: T.mute, s1: T.s1, line2: T.line2, bg: T.bg})) root.style.setProperty('--' + k, v);
  api.ready = Promise.all([document.fonts.load('480 20px Fraunces'), document.fonts.load('italic 480 20px Fraunces'), document.fonts.load('500 14px Onest'), document.fonts.load('600 14px Onest'), document.fonts.load('18px Hand'), new Promise(r => { img.onload = r; img.onerror = r; img.src = 'art/figures.webp'; })]).then(() => { if (!alive) return; if (img.naturalWidth) R.tex(4, img, 1); plates(); });
  return api;
};

/* the first screen: one gesture tells the story */
K.SCR.welcome = (c, {w, h, S, T, st, paint, says, button, show}) => {
  const r0 = Math.min(w * 0.68, 300), y0 = h + r0 - 170, y1 = h * 0.27, s = Math.min(58, w * 0.14), rm = Math.min(w * 0.42, h * 0.23), L = S.ball; Object.assign(L, {kind: 2, x: w / 2, y: y0 + 160, r: r0, mag: 1});
  paint((a, b) => { says(a, 'Stop Starting', w / 2, h * 0.24, s); says(a, 'Over.', w / 2, h * 0.24 + s * 1.06, s); says(b, 'Start Making', w / 2, h * 0.47, s * 0.92); says(b, 'Progress.', w / 2, h * 0.47 + s * 1.24, s * 1.3, {c: T.acc, it: 1}); });
  const hint = c.add('<p class="lay ctr" style="bottom:34px;margin:0;font-weight:500;pointer-events:none">Pull the glass up</p>'); let on = false, X = 0, Y = 0, past = false;
  const pose = () => { const p = (y0 - L.y) / (y0 - y1), up = ss(0, 0.45, p); L.r = mix(mix(r0, rm, up), 34, sz.x); L.glow = 0.22 + 0.7 * ss(0.02, 0.2, p) * (1 - ss(0.4, 0.8, p)); S.mix = ss(0.4, 0.9, sz.x); L.mag = mix(1, 0.82, sz.x); hint.style.opacity = clamp(1 - p * 7); };
  const sz = c.spring(0, pose), x = c.spring(w / 2, v => { L.x = v; pose(); }), y = c.spring(L.y, v => { L.y = v; pose(); }, {k: 120, d: 21}); y.to(y0);
  const land = () => { on = true; K.buzz([10, 40, 16]); K.snd.chime(); sz.to(1); x.to(w / 2); y.to(y1); c.after(420, () => { c.show(c.add(`<p class="sub lay ctr" style="top:${h * 0.47 + s * 1.85}px">Calm coaching, one session at a time.</p>`)); c.show(button(c, 'Get started', () => { st.day = TODAY; show('home', {from: [w / 2, h - 56]}); }, 28), 220, 0); }); };
  const k = c.add('<button class="ghost" style="left:0;right:0;bottom:0;height:120px">Pull the glass up</button>'); c.on(k, 'click', e => { if (e.detail === 0 && !on) { land(); k.remove(); } });
  c.drag(c.root, {start: (a, b, e) => { if (e.target.closest('.btn')) return false; X = L.x; Y = L.y; }, move: (dx, dy) => { x.set(X + dx); y.set(Math.min(y0 + 20, Y + dy)); const p = (y0 - L.y) / (y0 - y1) > 0.34; if (p !== past) { past = p; K.buzz(); K.snd.tick(p ? 1.2 : 0.8); } }, end: (dx, dy, vx, vy, far) => { if (on) { x.to(w / 2, vx); y.to(y1, vy); return; } const p = (y0 - L.y) / (y0 - y1); if (p > 0.34 || vy < -600 || far < 7) { if (far < 7) K.snd.whoosh(1); y.v = vy; k.remove(); land(); } else { x.to(w / 2, vx); y.to(y0, vy); } }});
  c.debug = {land};
};

/* today: one foil tile for each day, and the week below it. They move as one. Tap a tile to look inside */
K.SCR.home = (c, {w, h, S, T, st, paint, topline, small, tabs, nav, button, tilt, T3, show}) => {
  const step = w * 0.128, X = i => w * 0.5 + (i - 3) * step, R0 = Math.min(34, w * 0.088), Y = h - 140 - 22 - R0, top0 = 68, bot = Y - 62, k = Math.min((bot - top0) / TILE.H, (w * 0.78) / TILE.W, 1.16), TH = TILE.H * k, cy = (top0 + bot) / 2, gap = w * 0.5 + TILE.W * k * 0.36 - 28, L = S.ball;
  S.side = [top0 - 10, bot + 14]; const n = st.done ? 13 : 12;
  paint((a, b) => { for (const g of [a, b]) topline(g, 'December', `${n} days in a row`);
    WEEK.forEach((d, i) => { const did = d.fig >= 0 && (d.done || (st.done && i === TODAY)); small(a, d.l, X(i), Y - 41, {s: 13}); a.type(d.n, X(i), Y + 8, 25, {c: i === TODAY ? T.ink : T.mute}); b.type(d.n, X(i), Y + 11, 34, {c: T.acc, it: 1}); if (did) for (const [g, r, cl] of [[a, 2.4, T.acc], [b, 2.8, T.hand]]) { g.fillStyle = cl; g.beginPath(); g.arc(X(i), Y + 21, r, 0, 7); g.fill(); } });
    tabs(a, b, 0); });
  let at = -1, mode = '', s0 = 0, hush = true, hov = 0; const wr = Array(7).fill(0), run = {}, inn = {v: K.calm ? 1 : 0};
  const q = tilt(c, () => pose()), s = c.spring(st.day, () => pose()), fl = c.spring(0, () => pose(), {k: 90, d: 15});
  const lit = i => (WEEK[i].done || (st.done && i === TODAY) ? 1 : i === TODAY ? 0.42 : 0.26);
  const pose = () => { if (!s || !fl) return; const v = s.x, m = Math.round(v); S.tiles = [m - 1, m + 1, m].map(i => { if (i < 0 || i > 6) return null; const f = i - v, af = Math.abs(f), me = i === m; return {...T3(q, w / 2 + f * gap, cy + (1 - inn.v) * 26, k * (1 - 0.1 * Math.min(1, af)) * (1 + (me ? 0.045 * q.lift : 0)), i, {}), ry: (me ? q.tx * 0.31 + fl.x * PI : 0) - f * 0.72, rx: me ? -q.ty * 0.27 : 0, tx: me ? q.tx - f * 1.2 : -f, ty: me ? q.ty : 0, a: (1 - ss(1.15, 1.7, af)) * inn.v, blur: ss(0.22, 1, af), lit: lit(i), write: wr[i]}; });
    Object.assign(L, {kind: 2, x: X(v), y: Y, r: R0, mag: 0.94, glow: 0.25}); S.lamp = [mix(X(v), w / 2, 0.35), mix(Y, cy, 0.42), 0.8]; };
  const write = i => { if (run[i] || wr[i] >= 1) return; run[i] = 1; c.run(1250, u => { wr[i] = u; pose(); }, null, u => u); };
  const say = c.add('<p class="vh" aria-live="polite"></p>'), info = i => { const d = {...WEEK[i], ...(st.done && WEEK[i].after)}; return `${d.day}. ${d.t}. ${d.big} ${d.unit}. ${d.note}`; };
  const going = st.ses.ex.some(e => e.log.length) && !st.done, go = button(c, '', () => (at !== TODAY ? jump(TODAY) : show(st.done ? 'progress' : 'session', {from: [w / 2, h - 112]})), 84);
  const set = i => { if (i === at) return; if (!hush) { K.buzz(); K.snd.tick(0.95 + i * 0.05); } at = i; st.day = i; const t = i !== TODAY ? 'Back to today' : st.done ? 'See your progress' : going ? 'Carry on' : 'Start session'; if (go.textContent !== t) { go.textContent = t; if (!hush && !K.calm) go.animate([{color: 'transparent'}, {}], {duration: 260, easing: 'ease-out'}); } slider.setAttribute('aria-valuenow', i + 1); slider.setAttribute('aria-valuetext', info(i)); };
  const settle = i => { set(i); c.after(K.calm ? 0 : 260, () => { if (at === i) { write(i); say.textContent = info(i); } }); }, jump = (i, v) => { if (fl.t) fl.to(0); s.to(i, v); K.snd.tick(1); settle(i); };
  const turn = c.add(`<button class="ghost" style="left:${(w - TILE.W * k) / 2}px;width:${TILE.W * k}px;top:${cy - TH / 2}px;height:${TH}px;outline-offset:4px;border-radius:52px">Look inside the tile</button>`), slider = c.add(`<div class="ghost" role="slider" tabindex="0" aria-label="Day" aria-valuemin="1" aria-valuemax="7" style="left:12px;right:12px;top:${Y - 54}px;height:94px"></div>`);
  c.on(slider, 'keydown', e => { const d = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); jump(clamp(at + d, 0, 6)); } }); const flip = () => { fl.to(fl.t ? 0 : 1); K.snd.whoosh(0.35); K.buzz(); }; c.on(turn, 'click', e => { if (e.detail === 0) flip(); });
  const lean = (x, y, z, l) => q.to(-((x - w / 2) / (TILE.W * k / 2)) * z, -((y - cy) / (TH / 2)) * z, l);
  c.drag(c.root, {
    start: (x, y, e) => { if (e.target.closest('.btn,nav')) return false; s0 = s.x; if (Math.abs(y - Y) < 50) { mode = 'strip'; if (Math.abs(x - X(s.x)) > R0 + 4) { const i = clamp(Math.round((x - X(0)) / step), 0, 6); jump(i); s0 = i; } return; } if (Math.abs(y - cy) > TH / 2 + 12) return false; mode = 'tile'; lean(x, y, 0.7, -0.5); },
    move: (dx, dy, x, y) => { if (mode === 'strip') { s.set(clamp(s0 + dx / step, -0.25, 6.25)); set(clamp(Math.round(s.x), 0, 6)); return; } if (mode === 'tile' && Math.hypot(dx, dy) > 8) { if (Math.abs(dx) >= Math.abs(dy)) { mode = 'swipe'; s0 = s.x + dx / gap; if (fl.t) fl.to(0); } else mode = 'tilt'; } if (mode === 'tilt') lean(x, y, 0.95, 1);
      if (mode === 'swipe') { s.set(clamp(s0 - dx / gap, -0.3, 6.3)); q.to(clamp(-dx / 160, -0.8, 0.8), 0, 0); set(clamp(Math.round(s.x), 0, 6)); } },
    end: (dx, dy, vx, vy, far) => { const m = mode; mode = ''; q.rest(); if (m === 'strip') { const i = far < 7 ? s.t : clamp(Math.round(s.x + (vx / step) * 0.10), 0, 6); s.to(i, vx / step); settle(i); } if (m === 'swipe') { const g = clamp(-vx / gap, -9, 9), off = s.x - Math.round(s.x), i = clamp(Math.round(s.x + clamp(g * 0.16, -0.62, 0.62) + (Math.abs(g) < 0.6 ? Math.sign(off) * (dx * off < 0 ? 0.2 : 0) : 0)), 0, 6); s.to(i, g); q.kick(clamp(vx / 260, -5, 5)); settle(i); } if (m === 'tile' && far < 8) flip(); }});
  /* with a mouse, the tile leans towards the pointer */
  c.on(c.root, 'pointermove', e => { if (e.pointerType !== 'mouse' || mode || e.buttons) return; const [x, y] = c.at(e); if (Math.abs(x - w / 2) < TILE.W * k / 2 && Math.abs(y - cy) < TH / 2) { hov = 1; lean(x, y, 0.7, 0.3); } else if (hov) { hov = 0; q.rest(); } });
  nav(c, 0); set(Math.round(s.x)); settle(at); hush = false; pose(); if (!K.calm) { q.from(-0.9, 0.5); q.rest(); c.run(620, u => { inn.v = u; pose(); }); }
  c.debug = {jump, s, flip};
};

/* the reward: today's tile turns to foil */
K.SCR.finish = (c, {w, h, S, T, st, paint, plates, button, tilt, T3, show}) => {
  const s = Math.min(58, w * 0.148), k = Math.min((h - 268) / TILE.H, (w * 0.76) / TILE.W, 1.14), cy = 152 + (h - 262) / 2; st.day = TODAY; S.lamp = [w / 2, cy, 0.7]; if (!st.done) { st.done = true; K.tally(st.ses); plates(); }
  paint((a, b) => { for (const g of [a, b]) { const l = g.createLinearGradient(0, 0, w * 0.25, h); T.win.forEach(([o, q]) => l.addColorStop(o, q)); g.fillStyle = l; g.fillRect(0, 0, w, h); const m = g.type('Work ', -999, 0, s), n = g.type('done.', -999, 0, s, {it: 1}), x = (w - m - n) / 2; g.type('Work ', x, 96, s, {al: 'left'}); g.type('done.', x + m, 96, s, {al: 'left', it: 1}); g.type('This tile is yours. It joins your week.', w / 2, 126, 15, {ff: 'Onest', w: 500, tr: 0}); } });
  const v = {in: K.calm ? 1 : 0, lit: 0.1, w: 0}, q = tilt(c, () => pose()), pose = () => { S.tiles = [T3(q, w / 2, cy + (1 - v.in) * 40, k * (0.9 + 0.1 * v.in) * (1 + 0.045 * q.lift), TODAY, {a: ss(0, 0.6, v.in), lit: v.lit, write: v.w})]; }; pose();
  c.after(K.calm ? 0 : 420, () => { q.from(-1.1, 0.7); q.rest(); c.run(800, u => { v.in = u; pose(); }); c.after(420, () => { K.snd.pluck(K.snd.N[9], 0.1, 2); K.buzz([8, 60, 14]); c.run(1500, u => { v.lit = 0.1 + 0.9 * u; pose(); }); c.after(500, () => c.run(1100, u => { v.w = u; pose(); }, null, u => u)); }); });
  c.drag(c.root, {start: (x, y, e) => { if (e.target.closest('.btn')) return false; }, move: (dx, dy, x, y) => q.to(-(x - w / 2) / (TILE.W * k / 2) * 0.95, -(y - cy) / (TILE.H * k / 2) * 0.95, 1), end: () => q.rest()});
  const b = button(c, 'Put it in your week', () => show('home', {from: [w / 2, h - 60]}), 32); b.style.setProperty('--btn', '#fff'); b.style.setProperty('--on', '#17112B'); c.show(b, 900, 0);
};

/* sixteen weeks. The second page holds what each week held */
K.SCR.journey = (c, {w, h, S, T, st, paint, topline, small, tabs, nav}) => {
  const NOW = 10, PH = [['Foundations', 'Learn the shapes, slowly.'], ['Building', 'A little more each week.'], ['Strength', 'Heavier, still calm.'], ['Finish strong', 'Bring it all together.']], y0 = 238, y1 = h - 128, X = i => w / 2 + ((i % 4) - 1.5) * Math.min(86, w * 0.22), Y = i => mix(y0, y1, ((i / 4) | 0) / 3), R0 = Math.min(47, w * 0.12), L = S.ball;
  paint((a, b) => { for (const g of [a, b]) topline(g, 'December', '16 weeks'); for (let i = 0; i < 16; i++) { const n = i + 1, x = X(i), y = Y(i); a.type(n, x, y + 9, 28, {c: n === NOW ? T.ink : n < NOW ? T.mute : T.line2}); b.type(n, x, y + 6, 42, {c: n > NOW ? T.mute : T.acc, it: n === NOW}); small(b, n < NOW ? '4 of 4' : n === NOW ? (st.done ? '4 of 4' : '3 of 4') : 'to come', x, y + 24, {s: 12, w: 600, c: T.ink}); } tabs(a, b, 1); });
  const hd = c.add('<h1 class="f lay" style="top:76px;font-size:46px"></h1>'), sb = c.add('<p class="sub lay" style="top:132px" aria-live="polite"></p>'); Object.assign(L, {kind: 2, x: X(NOW - 1), y: Y(NOW - 1), r: 8, mag: 0.86, glow: 0.25}); let at = -1, ox = 0, oy = 0;
  const set = i => { if (i === at) return; if (at >= 0) { K.buzz(); K.snd.tick(0.9 + i * 0.02); } at = i; c.swap(hd, `Week <i>${i + 1}</i>`); c.swap(sb, PH[(i / 4) | 0].join('. ')); area.setAttribute('aria-valuenow', i + 1); area.setAttribute('aria-valuetext', `Week ${i + 1}, ${PH[(i / 4) | 0][0]}`); };
  const x = c.spring(L.x, v => (L.x = v)), y = c.spring(L.y, v => (L.y = v)), r = c.spring(8, v => (L.r = v), {k: 170, d: 20}), area = c.add(`<div class="ghost" role="slider" tabindex="0" aria-label="Week" aria-valuemin="1" aria-valuemax="16" style="left:0;right:0;top:${y0 - 50}px;bottom:70px"></div>`), near = (a, b) => { let m = 0, d = 1e9; for (let i = 0; i < 16; i++) { const e = Math.hypot(a - X(i), b - Y(i)); if (e < d) { d = e; m = i; } } return m; };
  r.to(R0); set(NOW - 1); c.on(area, 'keydown', e => { const d = {ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4}[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); const i = clamp(at + d, 0, 15); set(i); x.to(X(i)); y.to(Y(i)); } });
  c.drag(area, {start: (a, b) => { r.to(R0 * 1.1); const i = near(a, b); if (Math.hypot(a - L.x, b - L.y) > R0) { x.to(X(i)); y.to(Y(i)); set(i); ox = X(i); oy = Y(i); } else { ox = L.x; oy = L.y; } }, move: (dx, dy) => { x.set(clamp(ox + dx, 20, w - 20)); y.set(clamp(oy + dy, y0 - 30, y1 + 20)); set(near(L.x, L.y)); }, end: (a, b, vx, vy) => { r.to(R0); x.to(X(at), vx); y.to(Y(at), vy); }}); nav(c, 1);
};

/* what the weeks added up to: ten pills, and the lens to read one */
K.SCR.progress = (c, {w, h, S, T, paint, topline, small, tabs, nav}) => {
  const KG = [14, 16, 16, 18, 20, 20, 22, 24, 26, 28], n = KG.length, bot = h - 128, tall = Math.min(h * 0.42, 300), gap = (w - 124) / (n - 1), X = i => 62 + i * gap, Tp = i => bot - (KG[i] / 28) * tall, bw = 15, R0 = Math.min(50, w * 0.128), L = S.ball;
  paint((a, b) => { for (const g of [a, b]) topline(g, 'Goblet squat', '10 weeks'); KG.forEach((v, i) => { const pill = (g, cl, wd) => { g.fillStyle = cl; g.beginPath(); g.roundRect(X(i) - wd / 2, Tp(i), wd, bot - Tp(i), wd / 2); g.fill(); }; pill(a, T.faint, bw); small(a, i + 1, X(i), bot + 24, {s: 12.5}); pill(b, T.acc, bw + 3); b.type(v, X(i), Tp(i) - 11, 23, {c: T.ink}); small(b, i + 1, X(i), bot + 24, {s: 12.5, c: T.ink, w: 600}); }); tabs(a, b, 2); });
  const hd = c.add('<div class="f lay big" style="top:72px"><span id="n"></span><small>kg</small></div>'), num = hd.querySelector('#n'), sb = c.add('<p class="sub lay" style="top:154px" aria-live="polite"></p>'); let at = -1, ox = 0;
  const top = v => { const i = clamp(Math.floor(v), 0, n - 2), f = clamp(v - i), e = f * f * (3 - 2 * f); return mix(Tp(i), Tp(i + 1), e); }, put = v => Object.assign(L, {kind: 2, x: X(v), y: top(clamp(v, 0, n - 1)) - 13, r: r ? r.x : 8, mag: 0.84, glow: 0.25});
  const set = i => { if (i === at) return; if (at >= 0) { K.buzz(); K.snd.tick(0.9 + i * 0.04); } at = i; c.roll(num, KG[i]); const d = KG[i] - KG[0]; sb.textContent = i ? `Week ${i + 1}. ${d} kg more than your first week.` : 'Week 1. This is where you began.'; area.setAttribute('aria-valuenow', i + 1); area.setAttribute('aria-valuetext', `Week ${i + 1}, ${KG[i]} kilograms`); };
  const area = c.add('<div class="ghost" role="slider" tabindex="0" aria-label="Week" aria-valuemin="1" aria-valuemax="10" style="left:0;right:0;top:190px;bottom:74px"></div>'), r = c.spring(8, () => put(s.x), {k: 170, d: 20}), s = c.spring(n - 1, put);
  c.on(area, 'keydown', e => { const d = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); const i = clamp(at + d, 0, n - 1); set(i); s.to(i); } });
  c.drag(area, {start: a => { r.to(R0 * 1.08); const i = clamp(Math.round((a - X(0)) / gap), 0, n - 1); if (Math.abs(a - X(s.x)) > R0) { s.to(i); set(i); ox = i; } else ox = s.x; }, move: dx => { s.set(clamp(ox + dx / gap, -0.2, n - 0.8)); set(clamp(Math.round(s.x), 0, n - 1)); }, end: (a, b, vx) => { r.to(R0); const i = clamp(Math.round(s.x + (vx / gap) * 0.09), 0, n - 1); set(i); s.to(i, vx / gap); }}); set(n - 1); put(n - 1); r.to(R0); nav(c, 2);
};
}
