/* The Lens app. One working app with two dials: how much glass (st.lv, 1 to 10) and which light (st.th). */
{
const {mix, st: ss, clamp, TILE, WEEK, TODAY} = K, PI = Math.PI;
const fill = (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
const grad = (g, w, h, a) => { const q = g.createLinearGradient(0, 0, w * 0.25, h); a.forEach(([o, c]) => q.addColorStop(o, c)); g.fillStyle = q; g.fillRect(0, 0, w, h); };
const hex = K.hex;
/* four lights for the same app */
K.THEMES = {
  light: {name: 'Light', line: 'The page is paper. The glass bends it.', bg: '#F9F7FD', paint: (g, w, h) => fill(g, w, h, '#F9F7FD'), ink: '#17112B', mute: '#6D6683', faint: '#D9D3E8', line2: '#938BAA', acc: '#6B4BFF', hand: '#5638E0', s1: '#FFFFFF', s2: '#EFEAFB', shade: '#BDB3DC', btn: '#17112B', on: '#FFFFFF', dark: 0, pal: ['#6B4BFF', '#12A8AE', '#EE6FB0', '#FF9E5E'], win: [[0, '#6F50FA'], [0.55, '#A78BFF'], [1, '#FFC7B0']]},
  ink: {name: 'Ink', line: 'True black. The bright edge shows you where the glass is.', bg: '#000000', paint: (g, w, h) => fill(g, w, h, '#000000'), ink: '#F6F3FC', mute: '#A39CB5', faint: '#2C2839', line2: '#6A6280', acc: '#B9A2FF', hand: '#CDBEFF', s1: '#1B1826', s2: '#0B0911', shade: '#000000', btn: '#FFFFFF', on: '#0B0911', dark: 1, pal: ['#8E6BFF', '#35DCD6', '#FF9FD0', '#FFCFA0'], win: [[0, '#2A1A78'], [0.55, '#5A3FD0'], [1, '#C98BB8']]},
  lantern: {name: 'Lantern', line: 'The glass is the lamp. What is near it gets the light.', bg: '#0C0813', paint: (g, w, h) => fill(g, w, h, '#0C0813'), ink: '#EFE6E4', mute: '#9C909C', faint: '#2E2433', line2: '#6E6070', acc: '#FFC9A3', hand: '#FFD9BE', s1: '#231A2A', s2: '#110C18', shade: '#000000', btn: '#FFD3B4', on: '#1A1020', dark: 1, lamp: '#FFB48A', pal: ['#FFA36B', '#FFD9A0', '#FF8FB4', '#A98BFF'], win: [[0, '#3A1B3A'], [0.55, '#A2526A'], [1, '#FFC08E']]},
  dusk: {name: 'Dusk', line: 'An evening sky, so the glass always has colour to bend.', bg: '#1B1046', paint: (g, w, h) => { grad(g, w, h, [[0, '#0D0828'], [0.36, '#2A1866'], [0.64, '#5E3098'], [0.82, '#8C4590'], [0.93, '#5A2A70'], [1, '#371A52']]); }, ink: '#FBF6FF', mute: '#CFC2E6', faint: '#5A4592', line2: '#9A86CC', acc: '#FFC4DA', hand: '#FFD6E4', s1: '#2B1B63', s2: '#140C38', shade: '#0A0420', btn: '#FFFFFF', on: '#1B1046', dark: 1, pal: ['#A98BFF', '#5CE1E6', '#FF9FCB', '#FFC79A'], win: [[0, '#1B1046'], [0.5, '#7A3FA8'], [1, '#FFB08E']]},
};
K.LEVELS = [
  ['Hello', 'The welcome screen, and nowhere else.', 'welcome'], ['Finish', 'It opens over the tile you just earned.', 'finish'], ['Schedule', 'A small lens slides across your week.', 'home'], ['Sets', 'Hold the glass to log each set.', 'session'], ['Rest', 'It breathes with you between sets.', 'rest'],
  ['Look inside', 'Hold a tile to see every exercise.', 'home'], ['Results', 'It reads your chart and your 16 weeks.', 'progress'], ['Tabs', 'A drop of glass moves between tabs.', 'home'], ['Buttons', 'The main button is glass too.', 'home'], ['Everywhere', 'The whole screen. Pages open through it.', 'home'],
];
const TABS = ['home', 'journey', 'progress'], LABEL = ['Homepage', 'Journey', 'Progress'];
const ICON = [ /* one pen, filled when chosen */
  (g, on) => { g.moveTo(-9, -1); g.lineTo(0, -9); g.lineTo(9, -1); g.lineTo(9, 7); g.quadraticCurveTo(9, 9, 7, 9); g.lineTo(-7, 9); g.quadraticCurveTo(-9, 9, -9, 7); g.closePath(); },
  g => { g.moveTo(-7, 10); g.lineTo(-7, -9); g.bezierCurveTo(-2, -13, 2, -5, 8, -9); g.lineTo(8, 2); g.bezierCurveTo(2, 6, -2, -2, -7, 2); },
  g => { for (const [x, y] of [[-7, 1], [0, -4], [7, -9]]) { g.roundRect(x - 2.4, y, 4.8, 9 - y, 2.4); } },
];

K.app = (root, {level = 7, theme = 'light', onscreen} = {}) => {
  const w = root.clientWidth, h = root.clientHeight, dpr = Math.min(2.5, devicePixelRatio || 1);
  const cv = K.el('<canvas class="gl" aria-hidden="true"></canvas>'); root.append(cv); const R = Glass(cv, w, h, dpr);
  if (!R) { root.append(K.el('<p class="lay ctr" style="top:40%;color:#fff">This page draws with WebGL 2, and it is switched off in this browser.</p>')); return {dead: true, end() {}, level() {}, theme() {}, show() {}}; }
  const st = {lv: level, th: theme, done: false, tab: 'home', day: TODAY}, base = K.scope(root, () => {}), A = base.paper(dpr), B = base.paper(dpr), img = new Image(); let T = K.THEMES[theme], cur = null, layer = null, wipe = null, alive = true;
  /* everything the shader needs to know, in plain names */
  const S = {}; const reset = () => Object.assign(S, {mix: 0, ball: {x: w / 2, y: -300, r: 1, kind: 0, mag: 0.94, glow: 0.25, fill: 0, level: 2, hw: 0}, btn: {kind: 0, x: 0, y: 0, hw: 0, hh: 0}, tiles: [], ch: TILE.H, cr: 38, lamp: null}); reset();
  S.tab = {x: 0, y: h - 43, hw: 46, hh: 25, kind: 0}; S.w = [0, 0, 0, 0]; S.v = [0, 0]; S.keep = 1e5;
  const tabX = i => w / 2 + (i - 1) * Math.min(116, w * 0.295); let bx = 0, by = 0, lx = w / 2, ly = h * 0.3, lp = 0;
  const col = {}; const c3 = c => (col[c] ||= hex(c));
  const U = () => {
    const b = S.ball, H = [], C = [], D = [], E = [], BB = [], t = S.tiles; for (let i = 0; i < 3; i++) { const q = t[i]; if (!q || q.a < 0.01) { H.push(1, 0, 0, 0, 1, 0, 0, 0, 1); C.push(0, 0, 0, 0); D.push(0, 0, 0, 0); E.push(1, 0, 0, 0); BB.push(0, 0, 0, 0); continue; } const P = Glass.pose(q, TILE.W, S.ch), d = WEEK[q.i], m = q.blur * 14 + 3; H.push(...P.m); C.push(q.i, q.a, q.blur, q.lit); D.push(q.tx, q.ty, q.write, P.back); E.push(q.s, d.fig, d.nw || 200, 0); BB.push(P.bb[0] - m, P.bb[1] - m, P.bb[2] + m, P.bb[3] + m); }
    return {uV: S.v, uSide: t.length > 1 ? [1, S.side?.[0] || 0, S.side?.[1] || h] : [0, 0, 1], uDark: T.dark, uXray: st.lv >= 6 ? 1 : 0, uMix: S.mix, uEdge: st.lv >= 10 ? 1 : 0, uKeep: S.keep, uCell: TILE.CELL, uS1: c3(T.s1), uS2: c3(T.s2), uInk: c3(T.ink), uAcc: c3(T.acc), uHand: c3(T.hand), uLampC: c3(T.lamp || '#000000'), uShade: c3(T.shade), uOut: c3('#0E0A17'), 'uPal[0]': T.pal.flatMap(c3), uCs: [TILE.W, S.ch, S.cr], uLamp: [lx, ly, T.lamp ? lp : 0, Math.min(w * 0.62, 250)],
      'uG[0]': [b.x, b.y, b.hw || b.r, b.hh || b.r, S.tab.x, S.tab.y, S.tab.hw, S.tab.hh, S.btn.x, S.btn.y, S.btn.hw, S.btn.hh], 'uP[0]': [b.kind, 1, 0, b.pw || 0, S.tab.kind, 1, 0.10, 0.28, S.btn.kind, 0, T.dark ? 0.35 : 0.42, 0.22], uBall: [b.mag, b.glow, b.fill, b.level], 'uH[0]': H, 'uC[0]': C, 'uD[0]': D, 'uE[0]': E, 'uBb[0]': BB, uW: S.w};
  };
  base.tick((dt) => { if (!alive) return; const b = S.ball, k = Math.min(1, dt * 14); if (!K.calm) { S.v = [S.v[0] + ((b.x - bx) / dt / 1500 - S.v[0]) * k, S.v[1] + ((b.y - by) / dt / 1500 - S.v[1]) * k].map(v => (Math.abs(v) < 0.004 ? 0 : v)); } bx = b.x; by = b.y;
    /* the lamp follows the glass, a little later */
    if (T.lamp) { const L = S.lamp || (b.kind ? [b.x, b.y, 1] : [w / 2, h * 0.3, 0.7]), q = K.calm ? 1 : Math.min(1, dt * 9); lx += (L[0] - lx) * q; ly += (L[1] - ly) * q; lp += (L[2] - lp) * q; if (Math.abs(L[0] - lx) + Math.abs(L[1] - ly) < 0.05) { lx = L[0]; ly = L[1]; } if (Math.abs(L[2] - lp) < 0.002) lp = L[2]; }
    R.draw(U(), dt); });

  /* ---- shared parts of a screen ---- */
  const paint = f => { for (const q of [A, B]) T.paint(q.g, w, h); f?.(A.g, B.g); R.tex(0, A.cv); R.tex(1, B.cv); };
  const plates = () => { R.tex(2, K.front(st.done), 1); R.tex(3, K.inside(st.done), 1); };
  const says = (g, t, x, y, s, o = {}) => g.type(t, x, y, s, {c: T.ink, ...o}), small = (g, t, x, y, o = {}) => g.type(t, x, y, o.s || 14.5, {c: T.mute, ff: 'Onest', w: 500, tr: 0, ...o});
  const tabs = (a, b, i) => { LABEL.forEach((n, k) => { const x = tabX(k), y = h - 43, one = (g, c, on, wd) => { g.save(); g.translate(x, y - 8); g.beginPath(); ICON[k](g, on); g.strokeStyle = g.fillStyle = c; g.lineWidth = 1.9; g.lineJoin = g.lineCap = 'round'; if (on) g.fill(); g.stroke(); g.restore(); g.type(n, x, y + 15.5, 12, {c, ff: 'Onest', w: wd, tr: 0}); }; const on = k === i && st.lv < 8; one(a, on ? T.ink : T.mute, on, on ? 600 : 500); one(b, T.acc, true, 600); }); };
  const nav = (c, i) => {
    const n = c.add(`<nav class="tabs" aria-label="Pages">${LABEL.map((t, k) => `<button style="left:${tabX(k) - 48}px" ${k === i ? 'aria-current="page"' : ''}>${t}</button>`).join('')}</nav>`), go = k => { if (k === i) return; K.snd.tap(); K.buzz(); st.tab = TABS[k]; show(TABS[k], {tab: 1, from: [tabX(k), h - 43]}); };
    S.tab.kind = st.lv >= 8 ? 2 : 0; if (st.lv >= 8) tx.to(tabX(i)); let was = i, x0 = 0;
    c.drag(n, {start: x => { x0 = tx.x; if (st.lv >= 8) { tw.to(1); } was = i; }, move: (dx, dy, x) => { if (st.lv < 8 || Math.abs(dx) < 6) return; tx.set(clamp(x0 + dx, tabX(0) - 8, tabX(2) + 8)); const k = clamp(Math.round((tx.x - w / 2) / (tabX(2) - tabX(1)) + 1), 0, 2); if (k !== was) { was = k; K.buzz(); K.snd.tick(1 + k * 0.1); } }, tap: x => go(clamp(Math.round((x - w / 2) / (tabX(2) - tabX(1)) + 1), 0, 2)), end: (dx, dy, vx, vy, far) => { tw.to(0); if (st.lv >= 8 && far > 7) { if (was === i) tx.to(tabX(i), vx); else go(was); } }});
    [...n.children].forEach((b, k) => c.on(b, 'click', e => { if (e.detail === 0) go(k); })); return n;
  };
  const tx = base.spring(tabX(0), v => { S.tab.x = v; }, {k: 210, d: 23}), tw = base.spring(0, v => { S.tab.hw = 46 + 5 * v; S.tab.hh = 25 + 3 * v; }, {k: 260, d: 22}); S.tab.x = tabX(0);
  /* the main button. At level 9 it is a pill of glass, and the tile runs under it */
  const button = (c, t, f, bottom, glass) => { const b = c.btn(t, () => f(b), `left:50%;right:auto;width:${Math.min(w - 48, 300)}px;transform:translateX(-50%);bottom:${bottom}px`); if (glass && st.lv >= 9) { b.classList.add('gls'); const p = c.spring(0, v => Object.assign(S.btn, {hw: Math.min(w - 48, 300) / 2 * (1 - 0.03 * v), hh: 28 * (1 - 0.05 * v)}), {k: 300, d: 20}); Object.assign(S.btn, {kind: 3, x: w / 2, y: h - bottom - 28, hw: Math.min(w - 48, 300) / 2, hh: 28}); c.on(b, 'pointerdown', () => p.to(1)); c.on(window, 'pointerup', () => p.to(0)); } return b; };
  const topline = (g, l, r) => { small(g, l, 24, 46, {al: 'left'}); r && small(g, r, w - 24, 46, {al: 'right'}); };
  /* a tile that you can tilt with a finger. It remembers how it was let go */
  const tilt = (c, o) => { const q = {tx: 0.34, ty: -0.1, lift: 0}, sx = c.spring(q.tx, v => { q.tx = v; o(); }, {k: 120, d: 13}), sy = c.spring(q.ty, v => { q.ty = v; o(); }, {k: 120, d: 13}), sl = c.spring(0, v => { q.lift = v; o(); }, {k: 200, d: 20}); q.to = (x, y, l = 0) => { sx.to(clamp(x, -1.2, 1.2)); sy.to(clamp(y, -1.2, 1.2)); sl.to(l); }; q.kick = v => { sx.v += v; }; q.rest = () => q.to(0.34, -0.1, 0); q.from = (x, y) => { sx.set(x); sy.set(y); }; return q; };
  const T3 = (q, x, y, s, i, more) => ({i, x, y, s, rx: -q.ty * 0.27, ry: q.tx * 0.31, tx: q.tx, ty: q.ty, a: 1, blur: 0, lit: 1, write: 1, ...more});
  const lift = [0.045];

  const SCR = {
    /* the first screen: one gesture tells the story */
    welcome(c) {
      const r0 = Math.min(w * 0.68, 300), y0 = h + r0 - 170, y1 = h * 0.27, s = Math.min(58, w * 0.14), rm = Math.min(w * 0.42, h * 0.23), L = S.ball; S.tab.kind = 0; Object.assign(L, {kind: 2, x: w / 2, y: y0 + 160, r: r0, mag: 1, hw: 0});
      paint((a, b) => { says(a, 'Stop Starting', w / 2, h * 0.24, s); says(a, 'Over.', w / 2, h * 0.24 + s * 1.06, s); says(b, 'Start Making', w / 2, h * 0.47, s * 0.92); says(b, 'Progress.', w / 2, h * 0.47 + s * 1.24, s * 1.3, {c: T.acc, it: 1}); });
      const hint = c.add('<p class="lay ctr" style="bottom:34px;margin:0;font-weight:500;pointer-events:none">Pull the glass up</p>'); let on = false, X = 0, Y = 0, past = false;
      const pose = () => { const p = (y0 - L.y) / (y0 - y1), up = ss(0, 0.45, p); L.r = mix(mix(r0, rm, up), 34, sz.x); L.glow = 0.22 + 0.7 * ss(0.02, 0.2, p) * (1 - ss(0.4, 0.8, p)); S.mix = ss(0.4, 0.9, sz.x); L.mag = mix(1, 0.82, sz.x); hint.style.opacity = clamp(1 - p * 7); };
      const sz = c.spring(0, pose), x = c.spring(w / 2, v => { L.x = v; pose(); }), y = c.spring(L.y, v => { L.y = v; pose(); }, {k: 120, d: 21}); y.to(y0);
      const land = () => { on = true; K.buzz([10, 40, 16]); K.snd.chime(); sz.to(1); x.to(w / 2); y.to(y1); c.after(420, () => { c.show(c.add(`<p class="sub lay ctr" style="top:${h * 0.47 + s * 1.85}px">Calm coaching, one session at a time.</p>`)); c.show(button(c, 'Get started', () => { st.day = TODAY; show('home', {from: [w / 2, h - 56]}); }, 28), 220, 0); }); };
      const k = c.add('<button class="ghost" style="left:0;right:0;bottom:0;height:120px">Pull the glass up</button>'); c.on(k, 'click', e => { if (e.detail === 0 && !on) { land(); k.remove(); } });
      c.drag(c.root, {start: (a, b, e) => { if (e.target.closest('.btn')) return false; X = L.x; Y = L.y; }, move: (dx, dy) => { x.set(X + dx); y.set(Math.min(y0 + 20, Y + dy)); const p = (y0 - L.y) / (y0 - y1) > 0.34; if (p !== past) { past = p; K.buzz(); K.snd.tick(p ? 1.2 : 0.8); } }, end: (dx, dy, vx, vy, far) => { if (on) { x.to(w / 2, vx); y.to(y1, vy); return; } const p = (y0 - L.y) / (y0 - y1); if (p > 0.34 || vy < -600 || far < 7) { if (far < 7) K.snd.whoosh(1); y.v = vy; k.remove(); land(); } else { x.to(w / 2, vx); y.to(y0, vy); } }});
      c.debug = {land};
    },

    /* today: the week at the top, and one foil tile for each day. They move as one */
    home(c) {
      const lv = st.lv, step = w * 0.128, X = i => w * 0.5 + (i - 3) * step, Y = 122, R0 = Math.min(34, w * 0.088), over = lv >= 9 ? 34 : 0, foot = 154, topY = Y + R0 + 18, room = h - foot - topY, k = Math.min(room / TILE.H, (w * 0.76) / TILE.W, 1.14), TH = TILE.H * k, cy = topY + (room - TH) / 2 + TH / 2, gap = w * 0.5 + TILE.W * k * 0.36 - 28;
      S.ch = TILE.H + over / k; const cyy = cy + over / 2; S.side = [topY - 10, h - foot + 26]; c.key = {X, Y, cy, gap};
      paint((a, b) => { topline(a, 'December', `${st.done ? 13 : 12} days in a row`); topline(b, 'December', `${st.done ? 13 : 12} days in a row`);
        WEEK.forEach((d, i) => { const rest = d.fig < 0, did = !rest && (d.done || (st.done && i === TODAY)); small(a, d.l, X(i), Y - 43, {s: 13}); a.type(d.n, X(i), Y + 8, 25, {c: i === TODAY ? T.ink : T.mute}); if (did) { a.fillStyle = T.acc; a.beginPath(); a.arc(X(i), Y + 21, 2.4, 0, 7); a.fill(); }
          if (lv < 3) { b.fillStyle = T.acc; b.fillRect(X(i) - step / 2, Y - 30, step + 1, 60); b.type(d.n, X(i), Y + 8, 25, {c: T.dark ? T.on : '#fff'}); } else { b.type(d.n, X(i), Y + 11, 34, {c: T.acc, it: 1}); if (did) { b.fillStyle = T.hand; b.beginPath(); b.arc(X(i), Y + 21, 2.8, 0, 7); b.fill(); } } });
        tabs(a, b, 0); });
      let at = -1, mode = '', s0 = 0, px = 0, py = 0, timer = 0, flipped = false, hush = true; const wr = Array(7).fill(0), run = {}, inn = {v: K.calm ? 1 : 0};
      const q = tilt(c, () => pose()), s = c.spring(st.day, v => pose()), fl = c.spring(0, () => pose(), {k: 90, d: 15}), free = c.spring(0, () => pose(), {k: 190, d: 24}), fx = c.spring(w / 2, () => pose(), {k: 420, d: 38}), fy = c.spring(cy, () => pose(), {k: 420, d: 38});
      const lit = i => (WEEK[i].done || (st.done && i === TODAY) ? 1 : i === TODAY ? 0.42 : 0.26);
      const pose = () => { if (!s) return; const v = s.x, m = Math.round(v), L = S.ball; S.tiles = [m - 1, m + 1, m].map(i => { if (i < 0 || i > 6) return null; const f = i - v, af = Math.abs(f), me = i === m; return {...T3(q, w / 2 + f * gap, cyy + (1 - inn.v) * 26, k * (1 - 0.1 * Math.min(1, af)) * (1 + (me ? lift[0] * q.lift : 0)), i, {}), ry: (me ? q.tx * 0.31 + fl.x * PI : 0) - f * 0.72, rx: me ? -q.ty * 0.27 : 0, tx: me ? q.tx - f * 1.2 : -f, ty: me ? q.ty : 0, a: (1 - ss(1.15, 1.7, af)) * inn.v, blur: ss(0.22, 1, af), lit: lit(i), write: wr[i]}; });
        const gx = X(v), u = free.x; L.kind = lv >= 3 ? 2 : 1; L.x = mix(gx, fx.x, u); L.y = mix(Y, fy.x, u); L.r = lv >= 3 ? mix(R0, Math.min(74, w * 0.19), u) : 21; L.mag = mix(0.94, 0.98, u); L.glow = 0.25; S.lamp = u > 0.02 ? null : [mix(gx, w / 2, 0.35), mix(Y, cy, 0.42), 0.8]; };
      const write = i => { if (run[i] || wr[i] >= 1) return; run[i] = 1; c.run(1250, u => { wr[i] = u; pose(); }, null, u => u); };
      const say = c.add('<p class="vh" aria-live="polite"></p>'), info = i => { const d = {...WEEK[i], ...(st.done && WEEK[i].after)}; return `${d.day}. ${d.t}. ${d.big} ${d.unit}. ${d.note}`; };
      const go = button(c, 'Start session', () => (at !== TODAY ? jump(TODAY) : show(st.done ? 'progress' : 'session', {from: [w / 2, h - 112]})), 84, true);
      const set = i => { if (i === at) return; if (!hush) { K.buzz(); K.snd.tick(0.95 + i * 0.05); } at = i; st.day = i; const t = i !== TODAY ? 'Back to today' : st.done ? 'See your progress' : 'Start session'; if (go.textContent !== t) { go.textContent = t; if (!hush && !K.calm) go.animate([{color: 'transparent'}, {}], {duration: 260, easing: 'ease-out'}); } slider.setAttribute('aria-valuenow', i + 1); slider.setAttribute('aria-valuetext', info(i)); };
      const settle = i => { set(i); c.after(K.calm ? 0 : 260, () => { if (at === i) { write(i); say.textContent = info(i); } }); }, jump = (i, v) => { if (fl.t) { fl.to(0); } s.to(i, v); K.snd.tick(1); settle(i); };
      const slider = c.add(`<div class="ghost" role="slider" tabindex="0" aria-label="Day" aria-valuemin="1" aria-valuemax="7" style="left:12px;right:12px;top:${Y - 56}px;height:96px"></div>`), turn = c.add(`<button class="ghost" style="left:${(w - TILE.W * k) / 2}px;width:${TILE.W * k}px;top:${cy - TH / 2}px;height:${TH}px;outline-offset:4px;border-radius:52px">Turn the tile over</button>`);
      c.on(slider, 'keydown', e => { const d = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); jump(clamp(at + d, 0, 6)); } }); const flip = () => { fl.to(fl.t ? 0 : 1); K.snd.whoosh(0.35); K.buzz(); }; c.on(turn, 'click', e => { if (e.detail === 0) flip(); });
      const look = (x, y, on = true) => { if (on && mode !== 'look') { mode = 'look'; K.buzz(12); if (lv >= 6) { K.snd.pluck(K.snd.N[5], 0.09, 0.9); if (free.x < 0.05) { fx.set(X(s.x)); fy.set(Y); } free.to(1); } } const hx = (x - w / 2) / (TILE.W * k / 2), hy = (y - cy) / (TH / 2); q.to(-hx * 0.95, -hy * 0.95, 1); fx.to(x); fy.to(clamp(y - 52, 40, h)); };
      c.drag(c.root, {
        start: (x, y, e) => { if (e.target.closest('.btn,nav')) return false; s0 = s.x; px = x; py = y; peek = 0; clearTimeout(timer);
          if (Math.abs(y - Y) < 46) { mode = 'strip'; if (Math.abs(x - X(s.x)) > R0 + 4) { const i = clamp(Math.round((x - X(0)) / step), 0, 6); jump(i); s0 = i; } return; }
          if (Math.abs(y - cy) > TH / 2 + 12) return false; mode = 'tile'; const hx = (x - w / 2) / (TILE.W * k / 2), hy = (y - cy) / (TH / 2); if (Math.abs(hx) < 1) q.to(-hx * 0.7, -hy * 0.7, -0.5); timer = c.after(230, () => { if (mode === 'tile') look(px, py); }); },
        move: (dx, dy, x, y) => { px = x; py = y; if (mode === 'strip') { if (lv >= 6 && dy > 40) { look(x, y); return; } s.set(clamp(s0 + dx / step, -0.25, 6.25)); set(clamp(Math.round(s.x), 0, 6)); return; }
          if (mode === 'look') { look(x, y); return; } if (mode === 'tile' && Math.hypot(dx, dy) > 8) { clearTimeout(timer); if (Math.abs(dx) >= Math.abs(dy)) { mode = 'swipe'; s0 = s.x + dx / gap; if (fl.t) fl.to(0); } else look(x, y); }
          if (mode === 'swipe') { s.set(clamp(s0 - dx / gap, -0.3, 6.3)); q.to(clamp(-dx / 160, -0.8, 0.8), 0, 0); set(clamp(Math.round(s.x), 0, 6)); } },
        end: (dx, dy, vx, vy, far) => { clearTimeout(timer); const m = mode; mode = ''; q.rest(); if (m === 'strip') { const i = far < 7 ? s.t : clamp(Math.round(s.x + (vx / step) * 0.10), 0, 6); s.to(i, vx / step); settle(i); } if (m === 'look') { free.to(0); if (lv >= 6) K.snd.tick(0.8); } if (m === 'swipe') { const go = clamp(-vx / gap, -9, 9), off = s.x - Math.round(s.x), i = clamp(Math.round(s.x + clamp(go * 0.16, -0.62, 0.62) + (Math.abs(go) < 0.6 ? Math.sign(off) * (dx * off < 0 ? 0.2 : 0) : 0)), 0, 6); s.to(i, go); q.kick(clamp(vx / 260, -5, 5)); settle(i); } if (m === 'tile' && far < 8) flip(); }});
      /* with a mouse, the tile leans towards the pointer */
      c.on(c.root, 'pointermove', e => { if (e.pointerType !== 'mouse' || mode || e.buttons) return; const [x, y] = c.at(e), hx = (x - w / 2) / (TILE.W * k / 2), hy = (y - cy) / (TH / 2); if (Math.abs(hx) < 1 && Math.abs(hy) < 1) { hov = 1; q.to(-hx * 0.7, -hy * 0.7, 0.3); } else if (hov) { hov = 0; q.rest(); } }); let hov = 0;
      nav(c, 0); set(Math.round(s.x)); settle(at); hush = false; pose();
      if (!K.calm) { q.from(-0.9, 0.5); q.rest(); c.run(620, u => { inn.v = u; pose(); }); }
      /* the hint for level 6 plays once: the glass visits the tile, and comes home */
      let peek = 0; if (lv === 6 && !K.calm && !st.peeked) { st.peeked = 1; peek = 1; c.after(1300, () => { if (!peek) return; fx.set(X(s.x)); fy.set(Y); fx.to(w * 0.40); fy.to(cy - TH * 0.12); free.to(1); c.after(900, () => peek && fy.to(cy + TH * 0.16)); c.after(2100, () => peek && free.to(0)); }); }
      c.debug = {jump, s};
    },

    /* one exercise. Below level 4 you hold a plain button, from level 4 you hold the glass */
    session(c) {
      const cy = h * 0.40, big = Math.min(196, w * 0.48), y0 = h - 118, r0 = 54, L = S.ball, glass = st.lv >= 4, RM = Math.min(w * 0.47, h * 0.31); let n = 0, H, resting = 0; S.tab.kind = 0; st.tab = 'home';
      topline_dom(c, 'Goblet squat', '<span id="q">Set 1 of 3</span>'); const Q = c.root.querySelector('#q'), dots = c.add(`<div class="dots lay" style="top:${h * 0.125}px">${'<i></i>'.repeat(3)}</div>`);
      const page = () => paint((a, b) => { const one = (g, i) => { g.lineWidth = 1.3; g.strokeStyle = T.dark ? T.line2 : '#B9B2CC'; g.type('28', w / 2, cy + big * 0.32, big, {c: i ? T.acc : T.faint}); if (!i) g.strokeText('28', w / 2, cy + big * 0.32); small(g, 'kilograms', w / 2, cy + big * 0.32 + 29, {s: 16, c: i ? T.ink : T.mute}); says(g, '8 times, slowly', w / 2, cy + big * 0.32 + 64, 24, {c: i ? T.ink : T.mute}); }; one(a, 0); one(b, 1); });
      const back = c.add('<button class="x" aria-label="Back to homepage"><svg viewBox="0 0 24 24"><path d="M14.500 6l-6 6 6 6"/></svg></button>'); c.on(back, 'click', () => { K.snd.tap(); show('home', {from: [40, 46]}); });
      page(); const hint = glass ? c.add('<p class="lay ctr" style="bottom:22px;margin:0;font-weight:500;pointer-events:none">Hold the glass</p>') : null, bar = glass ? null : c.add('<button class="btn hold" style="left:24px;right:24px;bottom:40px"><i></i><span>Hold to finish set 1</span></button>'), area = glass ? c.add('<button class="ghost" style="left:0;right:0;top:90px;bottom:0">Hold to finish the set</button>') : bar;
      const r = c.spring(glass ? 4 : 0, v => { if (H && !H.p && !resting && glass) L.r = v; }, {k: 160, d: 19});
      const f = p => { const e = 1 - (1 - p) ** 2.2; if (glass) { Object.assign(L, {kind: 2, x: w / 2, hw: 0, y: mix(y0, cy + 16, e), r: mix(r0, RM, e), mag: 0.95, glow: 0.55 - 0.3 * p, fill: 0, level: 2}); hint.style.opacity = 1 - p * 3; } else { const hh = Math.max(0.5, (big * 0.80 * p) / 2 + 0.5); Object.assign(L, {kind: p > 0.001 ? 1 : 0, x: w / 2, y: cy + big * 0.36 - hh, r: hh, hw: w * 2, hh}); bar.firstElementChild.style.transform = `scaleX(${p})`; } S.lamp = [w / 2, mix(h * 0.62, cy, e), 0.55 + 0.6 * p]; };
      const next = () => { resting = 0; c.root.querySelectorAll('.time').forEach(e => e.remove()); c.root.querySelector('.ring')?.remove(); Q.textContent = `Set ${n + 1} of 3`; turn(page); if (glass) { const a = L.r, b = L.y, fl = L.fill; hint.textContent = `Hold for set ${n + 1}`; c.run(560, u => { L.y = mix(b, y0, u); L.r = mix(a, r0, u); L.fill = fl * (1 - u); L.glow = 0.55; }, () => { L.level = 2; hint.style.opacity = 1; H.reset(); f(0); }); } else { bar.style.visibility = ''; bar.lastElementChild.textContent = `Hold to finish set ${n + 1}`; H.reset(); } };
      H = c.hold(area, 1100, f, () => {
        n++; K.snd.pluck(K.snd.N[2 + n * 2], 0.25); dots.children[n - 1].classList.add('on'); Q.textContent = n < 3 ? 'Rest' : 'All three sets';
        if (n < 3) { rest(); return; } st.done = true; plates(); K.snd.chime(); K.snd.whoosh(1.2); c.after(K.calm ? 50 : 260, () => show('finish', {glass: st.lv >= 2, from: [w / 2, cy + 16], r0: glass ? RM : 0, ms: 1300}));
      }, {tick: p => K.snd.tick(0.8 + p * 0.6)});
      /* rest: from level 5 the glass is the clock. It empties while it breathes, four seconds in and six out */
      let skip = 0; const rest = () => { resting = 1; let t0 = 0, last = -1; const RR = Math.min(w * 0.335, h * 0.215), pg = st.lv >= 5 && glass; if (glass && !pg) { c.run(420, u => { L.r = mix(RM, 0, u); }); }
        turn(() => paint((a, b) => { for (const g of [a, b]) { says(g, 'Breathe.', w / 2, h * 0.71, 34, {it: 1}); small(g, 'Tap when you are ready', w / 2, h * 0.71 + 34, {s: 15}); } })); const time = c.add(`<div class="time f" role="timer" style="top:${cy + 16}px;color:${T.ink}">1:30</div>`), wet = pg ? c.add(`<div class="time f" aria-hidden="true" style="top:${cy + 16}px;color:${T.dark ? '#150E1E' : '#fff'}">1:30</div>`) : null, a = L.r; c.show(time, 200, 0); wet && c.show(wet, 200, 0);
        /* the time changes colour at the waterline: the same wave as in glass.js */
        const line = () => { const R1 = L.r || 1, s0 = mix(1.12, -1.12, L.level) * R1, tm = R.time, top = [], N = 28, hw = Math.min(w / 2, 130); for (let i = 0; i <= N; i++) { const x = mix(-hw, hw, i / N), y = s0 + R1 * 0.035 * Math.sin((x / R1) * 5 + tm * 1.1) + R1 * 0.02 * Math.sin((x / R1) * 9 - tm * 1.7); top.push(`${(w / 2 + x).toFixed(1)}px ${clamp(y + 37, -20, 94).toFixed(1)}px`); } wet.style.clipPath = `polygon(${top.join()},${w / 2 + hw}px 94px,${w / 2 - hw}px 94px)`; time.style.clipPath = `polygon(${top.join()},${w / 2 + hw}px -20px,${w / 2 - hw}px -20px)`; }; if (!glass) { bar.style.visibility = 'hidden'; L.kind = 0; }
        const ring = pg ? null : c.add(`<svg class="ring" viewBox="-100 -100 200 200" style="top:${cy + 16 - RR}px;width:${RR * 2}px;height:${RR * 2}px" aria-hidden="true"><circle r="96" style="stroke:${T.faint}"/><circle r="96" pathLength="1" style="stroke:${T.acc};stroke-dasharray:1;stroke-dashoffset:0" transform="rotate(-90)"/></svg>`); ring && c.show(ring, 100, 0);
        if (hint) hint.style.opacity = 0; const stop = c.tick(dt => { if (!resting) { stop(); return; } t0 += dt + skip; skip = 0; const left = Math.max(0, 90 - t0), q = Math.ceil(left), b = t0 % 10, br = b < 4 ? ss(0, 4, b) : 1 - ss(4, 10, b), grow = clamp(t0 / 0.7); if (q !== last) { last = q; time.textContent = `${(q / 60) | 0}:${String(q % 60).padStart(2, '0')}`; if (wet) wet.textContent = time.textContent; }
          if (pg) { const e = 1 - (1 - grow) ** 3; L.r = mix(a, RR * (1 + (K.calm ? 0 : 0.06) * br), e); L.y = cy + 16; L.fill = 0.95 * e; L.level = mix(1.02, 0.02, t0 / 90); L.glow = 0.3 + 0.2 * br; L.pw = br * 0.8; S.lamp = [w / 2, cy, 0.7 + 0.35 * br]; line(); } else ring.lastElementChild.style.strokeDashoffset = t0 / 90; if (left <= 0) go(); });
        const tap = c.add('<button class="ghost" style="left:0;right:0;top:90px;bottom:0;z-index:4">Start the next set</button>'), go = () => { if (!resting) return; tap.remove(); K.snd.tap(); K.buzz(); L.pw = 0; next(); }; c.after(350, () => c.on(tap, 'click', go)); };
      f(0); if (glass) { L.r = 4; r.to(r0); }
      c.debug = {rest: () => { n = 1; dots.children[0].classList.add('on'); Q.textContent = 'Rest'; H.lock(); L.r = RM; L.y = cy + 16; rest(); }, f, skip: v => (skip = v)};
    },

    /* the reward: today's tile turns to foil */
    finish(c) {
      const s = Math.min(58, w * 0.148), k = Math.min((h - 150 - 118) / TILE.H, (w * 0.76) / TILE.W, 1.14), over = st.lv >= 9 ? 34 : 0, cy = 152 + (h - 150 - 112 - 0) / 2; S.tab.kind = 0; st.tab = 'home'; st.day = TODAY; S.ch = TILE.H + over / k; S.ball.kind = 0; S.lamp = [w / 2, cy, 0.7]; if (!st.done) { st.done = true; plates(); }
      paint((a, b) => { for (const g of [a, b]) { grad(g, w, h, T.win); const m = g.type('Work ', -999, 0, s), n = g.type('done.', -999, 0, s, {it: 1}), x = (w - m - n) / 2; g.type('Work ', x, 96, s, {al: 'left'}); g.type('done.', x + m, 96, s, {al: 'left', it: 1}); g.type('This tile is yours. It joins your week.', w / 2, 126, 15, {ff: 'Onest', w: 500, tr: 0}); } });
      const v = {in: K.calm ? 1 : 0, lit: 0.1, w: 0}, q = tilt(c, () => pose()), pose = () => { S.tiles = [T3(q, w / 2, cy + over / 2 + (1 - v.in) * 40, k * (0.9 + 0.1 * v.in) * (1 + 0.045 * q.lift), TODAY, {a: ss(0, 0.6, v.in), lit: v.lit, write: v.w})]; }; pose();
      c.after(K.calm ? 0 : 420, () => { q.from(-1.1, 0.7); q.rest(); c.run(800, u => { v.in = u; pose(); }); c.after(420, () => { K.snd.pluck(K.snd.N[9], 0.1, 2); K.buzz([8, 60, 14]); c.run(1500, u => { v.lit = 0.1 + 0.9 * u; pose(); }); c.after(500, () => c.run(1100, u => { v.w = u; pose(); }, null, u => u)); }); });
      c.drag(c.root, {start: (x, y, e) => { if (e.target.closest('.btn')) return false; }, move: (dx, dy, x, y) => q.to(-(x - w / 2) / (TILE.W * k / 2) * 0.95, -(y - cy) / (TILE.H * k / 2) * 0.95, 1), end: () => q.rest()});
      const b = button(c, 'Put it in your week', () => show('home', {from: [w / 2, h - 60]}), 32, true); b.style.setProperty('--btn', '#fff'); b.style.setProperty('--on', '#17112B'); b.style.setProperty('--ink', '#fff'); c.show(b, 900, 0);
    },

    /* sixteen weeks. The second page holds what each week held */
    journey(c) {
      const glass = st.lv >= 7, NOW = 10, PH = [['Foundations', 'Learn the shapes, slowly.'], ['Building', 'A little more each week.'], ['Strength', 'Heavier, still calm.'], ['Finish strong', 'Bring it all together.']], y0 = 238, y1 = h - 128, X = i => w / 2 + ((i % 4) - 1.5) * Math.min(86, w * 0.22), Y = i => mix(y0, y1, ((i / 4) | 0) / 3), R0 = Math.min(47, w * 0.12);
      paint((a, b) => { topline(a, 'December', '16 weeks'); topline(b, 'December', '16 weeks'); for (let i = 0; i < 16; i++) { const n = i + 1, x = X(i), y = Y(i); a.type(n, x, y + 9, 28, {c: n === NOW ? T.ink : n < NOW ? T.mute : T.line2}); if (glass) { b.type(n, x, y + 6, 42, {c: n > NOW ? T.mute : T.acc, it: n === NOW}); small(b, n < NOW ? '4 of 4' : n === NOW ? (st.done ? '4 of 4' : '3 of 4') : 'to come', x, y + 24, {s: 12, w: 600, c: T.ink}); } else { b.fillStyle = T.acc; b.fillRect(x - 40, y - 40, 80, 80); b.type(n, x, y + 9, 28, {c: T.dark ? T.on : '#fff'}); } } tabs(a, b, 1); });
      const hd = c.add('<h1 class="f lay" style="top:76px;font-size:46px"></h1>'), sb = c.add('<p class="sub lay" style="top:132px" aria-live="polite"></p>'), L = S.ball; Object.assign(L, {kind: glass ? 2 : 1, x: X(NOW - 1), y: Y(NOW - 1), r: 8, mag: 0.86, glow: 0.25}); let at = -1, ox = 0, oy = 0;
      const set = i => { if (i === at) return; if (at >= 0) { K.buzz(); K.snd.tick(0.9 + i * 0.02); } at = i; c.swap(hd, `Week <i>${i + 1}</i>`); c.swap(sb, PH[(i / 4) | 0].join('. ')); area.setAttribute('aria-valuenow', i + 1); area.setAttribute('aria-valuetext', `Week ${i + 1}, ${PH[(i / 4) | 0][0]}`); };
      const x = c.spring(L.x, v => (L.x = v)), y = c.spring(L.y, v => (L.y = v)), r = c.spring(8, v => (L.r = v), {k: 170, d: 20}), area = c.add(`<div class="ghost" role="slider" tabindex="0" aria-label="Week" aria-valuemin="1" aria-valuemax="16" style="left:0;right:0;top:${y0 - 50}px;bottom:70px"></div>`), near = (a, b) => { let m = 0, d = 1e9; for (let i = 0; i < 16; i++) { const e = Math.hypot(a - X(i), b - Y(i)); if (e < d) { d = e; m = i; } } return m; }, R1 = glass ? R0 : 24;
      r.to(R1); set(NOW - 1); c.on(area, 'keydown', e => { const d = {ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4}[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); const i = clamp(at + d, 0, 15); set(i); x.to(X(i)); y.to(Y(i)); } });
      c.drag(area, {start: (a, b) => { r.to(R1 * 1.1); const i = near(a, b); if (Math.hypot(a - L.x, b - L.y) > R1) { x.to(X(i)); y.to(Y(i)); set(i); ox = X(i); oy = Y(i); } else { ox = L.x; oy = L.y; } }, move: (dx, dy) => { x.set(clamp(ox + dx, 20, w - 20)); y.set(clamp(oy + dy, y0 - 30, y1 + 20)); set(near(L.x, L.y)); }, end: (a, b, vx, vy) => { r.to(R1); x.to(X(at), vx); y.to(Y(at), vy); }}); nav(c, 1);
    },

    /* what the weeks added up to: ten pills, and the lens to read one */
    progress(c) {
      const glass = st.lv >= 7, KG = [14, 16, 16, 18, 20, 20, 22, 24, 26, 28], n = KG.length, bot = h - 128, tall = Math.min(h * 0.42, 300), gap = (w - 124) / (n - 1), X = i => 62 + i * gap, Tp = i => bot - (KG[i] / 28) * tall, bw = 15, R0 = Math.min(50, w * 0.128);
      paint((a, b) => { topline(a, 'Goblet squat', '10 weeks'); topline(b, 'Goblet squat', '10 weeks'); KG.forEach((v, i) => { const pill = (g, cl, wd) => { g.fillStyle = cl; g.beginPath(); g.roundRect(X(i) - wd / 2, Tp(i), wd, bot - Tp(i), wd / 2); g.fill(); }; pill(a, T.faint, bw); small(a, i + 1, X(i), bot + 24, {s: 12.5}); pill(b, T.acc, glass ? bw + 3 : bw); if (glass) b.type(v, X(i), Tp(i) - 11, 23, {c: T.ink}); else { b.type(v, X(i), Tp(i) - 12, 20, {c: T.ink}); } small(b, i + 1, X(i), bot + 24, {s: 12.5, c: T.ink, w: 600}); }); tabs(a, b, 2); });
      const hd = c.add('<div class="f lay big" style="top:72px"><span id="n"></span><small>kg</small></div>'), num = hd.querySelector('#n'), sb = c.add('<p class="sub lay" style="top:154px" aria-live="polite"></p>'), L = S.ball; let at = -1, ox = 0;
      const top = v => { const i = clamp(Math.floor(v), 0, n - 2), f = clamp(v - i), e = f * f * (3 - 2 * f); return mix(Tp(i), Tp(i + 1), e); };
      const put = v => { const V = clamp(v, 0, n - 1); if (glass) Object.assign(L, {kind: 2, x: X(v), y: top(V) - 13, r: r ? r.x : 8, mag: 0.84, glow: 0.25}); else { const i = clamp(Math.round(v), 0, n - 1), a = Tp(i) - 32, b = bot + 32; Object.assign(L, {kind: 1, x: X(i), y: (a + b) / 2, r: 12, hw: gap / 2 - 1, hh: (b - a) / 2 + 6}); S.lamp = [X(v), top(V), 0.9]; } };
      const set = i => { if (i === at) return; if (at >= 0) { K.buzz(); K.snd.tick(0.9 + i * 0.04); } at = i; c.roll(num, KG[i]); const d = KG[i] - KG[0]; sb.textContent = i ? `Week ${i + 1}. ${d} kg more than your first week.` : 'Week 1. This is where you began.'; area.setAttribute('aria-valuenow', i + 1); area.setAttribute('aria-valuetext', `Week ${i + 1}, ${KG[i]} kilograms`); };
      const area = c.add(`<div class="ghost" role="slider" tabindex="0" aria-label="Week" aria-valuemin="1" aria-valuemax="10" style="left:0;right:0;top:190px;bottom:74px"></div>`), r = c.spring(8, () => put(s.x), {k: 170, d: 20}), s = c.spring(n - 1, put);
      c.on(area, 'keydown', e => { const d = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); const i = clamp(at + d, 0, n - 1); set(i); s.to(i); } });
      c.drag(area, {start: a => { r.to(R0 * 1.08); const i = clamp(Math.round((a - X(0)) / gap), 0, n - 1); if (Math.abs(a - X(s.x)) > R0) { s.to(i); set(i); ox = i; } else ox = s.x; }, move: dx => { s.set(clamp(ox + dx / gap, -0.2, n - 0.8)); set(clamp(Math.round(s.x), 0, n - 1)); }, end: (a, b, vx) => { r.to(R0); const i = clamp(Math.round(s.x + (vx / gap) * 0.09), 0, n - 1); set(i); s.to(i, vx / gap); }}); set(n - 1); put(n - 1); r.to(R0); nav(c, 2);
    },
  };
  const topline_dom = (c, l, r) => c.add(`<div class="top" style="padding-left:40px"><span>${l}</span><span>${r}</span></div>`);

  /* ---- moving between screens ---- */
  const css = () => { root.style.background = T.bg; for (const [k, v] of Object.entries({ink: T.ink, btn: T.btn, on: T.on, acc: T.acc, faint: T.faint, mute: T.mute})) root.style.setProperty('--' + k, v); };
  const anim = (ms, f, done) => { let t = 0; wipe?.(); const x = base.tick(dt => { t += (dt * 1000) / ms; f(Math.min(1, t)); if (t >= 1) { x(); wipe = null; done?.(); } }); wipe = x; };
  const fade = (ms, keep) => { S.keep = keep ? h - 70 : 1e5; S.w = [0, 0, 0, 1]; anim(ms, u => (S.w = [1 - (1 - u) ** 2, 0, 0, 1]), () => { S.w = [0, 0, 0, 0]; S.keep = 1e5; }); };
  const turn = f => { S.w = [0, 0, 0, 0]; R.snap(U()); f(); fade(240); };
  const show = (n, o = {}) => {
    const had = !!cur; if (!alive) return; if (had && !o.snapped) { wipe?.(); wipe = null; if (S.w[3] && S.w[3] < 2) S.w = [0, 0, 0, 0]; R.snap(U()); } cur?.stop(); const ol = layer;
    if (ol) { ol.inert = true; ol.style.pointerEvents = 'none'; ol.animate([{opacity: 1}, {opacity: 0}], {duration: o.glass ? 260 : 150, easing: 'ease-out', fill: 'forwards'}).onfinish = () => ol.remove(); }
    reset(); layer = K.el(`<div class="layer" data-scr="${n}"></div>`); root.append(layer); const c = K.scope(layer, show); c.w = w; c.h = h; cur = c; st.scr = n; if (!TABS.includes(n)) S.tab.kind = 0; SCR[n](c);
    const g = (o.glass || st.lv >= 10) && !K.calm && !o.plain && had;
    if (g) { const [x, y] = o.from || [w / 2, h / 2], far = Math.max(Math.hypot(x, y), Math.hypot(w - x, y), Math.hypot(x, h - y), Math.hypot(w - x, h - y)) + 60, a = o.r0 || 10; S.w = [x, y, a, 2]; const me = layer, clip = v => (me.style.clipPath = `circle(${Math.max(0, v - 26)}px at ${x}px ${y}px)`); clip(a); if (!o.r0) K.snd.whoosh(0.5); anim(o.ms || 820, u => { const e = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2, z = 1 - (1 - u) ** 2.4; const v = mix(a, far + 30, o.r0 ? e : z); S.w = [x, y, v, 2]; clip(v); }, () => { S.w = [0, 0, 0, 0]; me.style.clipPath = ''; }); }
    else if (had) { layer.animate([{opacity: 0}, {opacity: 1}], {duration: 220, easing: 'ease-out'}); fade(K.calm ? 160 : 220, o.tab && st.lv >= 8); }
    onscreen?.(n, st);
  };
  const goto = (n, o) => { if (n === 'rest') { show('session', o); cur.debug.rest(); } else { if (n === 'finish') st.day = TODAY; show(n, o); } };
  const api = {st, S, R, show: goto, U, get cur() { return cur; }, dead: false,
    level(v, o) { const up = v !== st.lv; st.lv = clamp(v, 1, 10); if (up) { st.peeked = 0; if (st.done) { st.done = false; plates(); } } goto(K.LEVELS[st.lv - 1][2], o); }, theme(t, o = {}) { st.th = t; T = K.THEMES[t]; const n = st.scr; if (cur) { wipe?.(); wipe = null; if (S.w[3] && S.w[3] < 2) S.w = [0, 0, 0, 0]; R.snap(U()); } css(); lx = w / 2; ly = h * 0.35; show(n, {...o, snapped: true}); },
    end() { alive = false; cur?.stop(); base.stop(); R.end(); root.replaceChildren(); }};
  css(); api.ready = Promise.all([document.fonts.load('480 20px Fraunces'), document.fonts.load('italic 480 20px Fraunces'), document.fonts.load('500 14px Onest'), document.fonts.load('600 14px Onest'), document.fonts.load('18px Hand'), new Promise(r => { img.onload = r; img.onerror = r; img.src = 'art/figures.webp'; })]).then(() => { if (!alive) return; if (img.naturalWidth) R.tex(4, img, 1); plates(); });
  return api;
};
}
