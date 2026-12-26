/* The small engine that all eight ideas share: springs, drags, words, rolling numbers, sound and one shader helper. */
{
const K = (window.K = {ideas: [], need: {}});
K.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (K.clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)));
K.mix = (a, b, k) => a + (b - a) * k;
K.st = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
K.el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
K.hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
K.MARK = (s = 34, c = 'currentColor') => `<svg width="${s}" height="${s}" viewBox="0 0 120 120" role="img" aria-label="AdaMade"><g transform="rotate(-16 60 60)"><rect x="14" y="32" width="18" height="56" rx="9" fill="${c}"/><rect x="88" y="32" width="18" height="56" rx="9" fill="${c}"/><path d="M30 60C40.9 76 49.1 76 60 60S79.1 44 90 60" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round"/></g></svg>`;

/* one clock for everything. It stops when nothing moves. */
const live = new Set(); let raf = 0, last = 0;
const loop = t => { const dt = K.clamp((t - last) / 1000 || 0.016, 0, 0.034); last = t; for (const f of [...live]) f(dt, t / 1000); raf = live.size ? requestAnimationFrame(loop) : 0; };
const tick = f => { live.add(f); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } return () => live.delete(f); };

/* sound: made on the spot, always quiet. It starts with the first touch. */
let ac = null, out = null; K.mute = false;
let woke = false; const audio = () => { if (K.mute || !woke) return null; if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0.5; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); } catch { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; };
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { woke = true; audio(); }, {capture: true, passive: true});
let nb = null; const noise = () => { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; return s; };
const env = (g, t, a, d, v) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
const tone = (f, {v = 0.2, a = 0.004, d = 0.5, type = 'sine', at = 0, to = 0} = {}) => { if (!audio()) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); env(g, t, a, d, v); o.connect(g); g.connect(out); o.start(t); o.stop(t + a + d + 0.05); };
const hiss = ({f = 2000, q = 0.8, v = 0.1, a = 0.01, d = 0.2, to = 0, at = 0, type = 'bandpass'} = {}) => { if (!audio()) return; const t = ac.currentTime + at, s = noise(), b = ac.createBiquadFilter(), g = ac.createGain(); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + a + d); env(g, t, a, d, v); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + a + d + 0.05); };
const N = [220, 246.9, 293.7, 329.6, 392, 440, 493.9, 587.3, 659.3, 784, 880];
K.snd = {tone, hiss, N,
  tap: () => { hiss({f: 1800, d: 0.03, v: 0.12}); tone(190, {d: 0.06, v: 0.12}); }, tick: (p = 1) => { hiss({f: 2600 * p, q: 2, d: 0.018, v: 0.16, a: 0.001}); }, clack: (v = 0.2) => { hiss({f: 3200, q: 3, d: 0.02, v, a: 0.001}); tone(1250, {d: 0.05, v: v * 0.35, a: 0.001}); },
  thud: () => { tone(120, {to: 48, d: 0.26, v: 0.5}); hiss({f: 500, d: 0.05, v: 0.14}); }, pluck: (f, v = 0.2, d = 1.5) => { tone(f, {v, d}); tone(f * 2, {v: v * 0.3, d: d * 0.5}); tone(f * 3.01, {v: v * 0.1, d: d * 0.25}); },
  chime: () => [2, 4, 6, 9].forEach((n, i) => { tone(N[n], {at: i * 0.09, v: 0.15, d: 1.7}); tone(N[n] * 2, {at: i * 0.09, v: 0.04, d: 0.8}); }), /* the bubble sounds like its shape: a hum, an echo, a chord, a breath */
  wave: k => { hiss({f: 260, to: 1300, q: 0.7, a: 0.3, d: 0.5, v: 0.08}); [[N[2]], [N[4], N[4], N[4]], [N[0], N[3], N[5]], [N[1], N[4]]][k].forEach((f, i) => tone(f, {a: 0.14, d: 0.8, v: 0.07 / (k === 1 ? i + 1 : 1), at: i * (k === 1 ? 0.16 : 0.05)})); },
  whoosh: (d = 0.7) => hiss({f: 300, to: 1500, q: 0.7, a: d * 0.45, d: d * 0.55, v: 0.12})};
/* a sound that lasts as long as a finger moves: level(0 to 1) */
K.bed = (f, q = 0.7) => { let s, g, b; return {level(v, ff) { if (!audio()) return; if (!s) { s = noise(); b = ac.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q; b.frequency.value = f; g = ac.createGain(); g.gain.value = 0; s.connect(b); b.connect(g); g.connect(out); s.start(); } g.gain.setTargetAtTime(v * 0.22, ac.currentTime, 0.05); if (ff) b.frequency.setTargetAtTime(ff, ac.currentTime, 0.05); }, stop() { if (s) { g.gain.setTargetAtTime(0, ac.currentTime, 0.05); s.stop(ac.currentTime + 0.4); s = null; } }}; };
K.buzz = (p = 8) => { try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(p); } catch {} };

/* everything a screen starts, it also stops: each screen gets its own set of tools */
K.scope = (root, go) => {
  const off = [], c = {root, go, w: root.clientWidth, h: root.clientHeight, dead: false}; c.at = e => { const r = root.getBoundingClientRect(), z = r.width / c.w || 1; return [(e.clientX - r.left) / z, (e.clientY - r.top) / z]; };
  c.end = f => off.push(f); c.tick = f => { const x = tick(f); off.push(x); return x; };
  c.on = (el, ev, f, o) => { el.addEventListener(ev, f, o); off.push(() => el.removeEventListener(ev, f, o)); };
  c.after = (ms, f) => { const t = setTimeout(() => !c.dead && f(), ms); off.push(() => clearTimeout(t)); return t; };
  c.add = (html, to = root) => { const e = typeof html === 'string' ? K.el(html) : html; to.append(e); return e; };
  /* a spring keeps its speed when it is caught or let go. soft is the default feel. */
  c.spring = (x, cb, {k = 150, d = 24} = {}) => { let stop = null; const s = {x, v: 0, t: x, k, d, on: null, to(t, v) { s.t = t; if (v !== undefined) s.v = v; if (K.calm) { s.x = t; s.v = 0; cb?.(t, s); return s; } if (!stop) stop = c.tick(dt => { for (let i = 0, n = 4, q = dt / n; i < n; i++) { s.v += (-s.k * (s.x - s.t) - s.d * s.v) * q; s.x += s.v * q; } if (Math.abs(s.x - s.t) < 0.0015 * (1 + Math.abs(s.t) * 0.02) && Math.abs(s.v) < 0.01 * (1 + Math.abs(s.t) * 0.1)) { s.x = s.t; s.v = 0; stop(); stop = null; } cb?.(s.x, s); }); return s; }, set(x) { if (stop) { stop(); stop = null; } s.x = s.t = x; s.v = 0; cb?.(x, s); return s; }}; return s; };
  c.run = (ms, f, done, ease = u => 1 - (1 - u) ** 4) => { if (K.calm) { f(1); done?.(); return () => {}; } let t = 0; const x = c.tick(dt => { t += (dt * 1000) / ms; f(ease(Math.min(1, t))); if (t >= 1) { x(); done?.(); } }); return x; };
  /* finger down to finger up, one to one, with the speed at release */
  c.drag = (el, {start, move, end, tap}) => { let id = null, x0, y0, lx, ly, lt, vx = 0, vy = 0, far = 0; const at = c.at;
    c.on(el, 'pointerdown', e => { if (id !== null) return; const [x, y] = at(e); if (start && start(x, y, e) === false) return; id = e.pointerId; try { el.setPointerCapture(id); } catch {} x0 = lx = x; y0 = ly = y; lt = e.timeStamp; vx = vy = far = 0; });
    c.on(el, 'pointermove', e => { if (e.pointerId !== id) return; const [x, y] = at(e), dt = Math.max(1, e.timeStamp - lt); vx = vx * 0.6 + ((x - lx) / dt) * 400; vy = vy * 0.6 + ((y - ly) / dt) * 400; lx = x; ly = y; lt = e.timeStamp; far = Math.max(far, Math.hypot(x - x0, y - y0)); move?.(x - x0, y - y0, x, y, vx, vy); });
    const up = e => { if (e.pointerId !== id) return; id = null; if (e.timeStamp - lt > 90) vx = vy = 0; if (far < 7 && tap && e.type === 'pointerup') tap(lx, ly); end?.(lx - x0, ly - y0, vx, vy, far); }; c.on(el, 'pointerup', up); c.on(el, 'pointercancel', up); };
  /* press and hold: the light follows the finger's patience, and runs back if it leaves early */
  c.hold = (el, ms, f, done, o = {}) => { let p = 0, dn = false, lock = false; const step = c.tick(dt => { if (lock) return; const q = p; p = clamp(p + (dn ? dt / (ms / 1000) : -dt / (ms / 2600))); if (p !== q) { f(p, dn); if (Math.floor(p * 8) !== Math.floor(q * 8) && dn) { K.buzz(4); o.tick?.(p); } } if (p >= 1 && dn) { lock = true; dn = false; K.buzz([12, 40, 18]); done(); } });
    const D = e => { if (o.ok && !o.ok(e)) return; dn = true; o.down?.(e); }, U = () => { if (dn) o.up?.(); dn = false; }; c.on(el, 'pointerdown', D); c.on(window, 'pointerup', U); c.on(window, 'pointercancel', U); c.on(el, 'keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); D(e); } }); c.on(el, 'keyup', U);
    return {reset() { p = 0; lock = false; dn = false; f(0, false); }, lock() { lock = true; dn = false; }, get p() { return p; }}; };
  /* words come out of a blur one after the other, and leave in 0.7 of the time */
  c.words = (el, html, {d = 0, gap = 85} = {}) => { el.innerHTML = html.split('<br>').map(l => l.replace(/<i>(.*?)<\/i>(\S*)/g, (m, a, b) => a.split(' ').map((q, i, z) => `<i>${q}</i>${i === z.length - 1 ? b : ''}`).join(' ')).split(' ').map(q => `<span class="w">${q}</span>`).join(' ')).join('<br>'); el.style.opacity = 1; [...el.querySelectorAll('.w')].forEach((w, i) => w.animate(K.calm ? [{opacity: 0}, {opacity: 1}] : [{opacity: 0, filter: 'blur(12px)', transform: 'translateY(8px)'}, {opacity: 1, filter: 'blur(0)', transform: 'none'}], {duration: K.calm ? 200 : 760, delay: d + (K.calm ? 0 : i * gap), easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards'})); return el; };
  c.hide = (el, ms = 240) => { el.animate(K.calm ? [{opacity: 0}] : [{opacity: 0, filter: 'blur(8px)'}], {duration: ms, easing: 'ease-out', fill: 'forwards'}); };
  c.show = (el, d = 0, y = 12) => { el.style.visibility = 'visible'; el.animate(K.calm ? [{opacity: 0}, {}] : [{opacity: 0, transform: `translateY(${y}px)`, filter: 'blur(6px)'}, {}], {duration: K.calm ? 200 : 700, delay: d, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards'}); return el; };
  c.swap = (el, html) => { if (el.dataset.h === html) return; el.dataset.h = html; c.words(el, html, {gap: 40}); };
  /* figures of equal width that roll, so nothing beside them ever moves */
  c.roll = (el, n) => { const t = String(n); if (el.dataset.n === t) return; el.dataset.n = t; let r = el.querySelector('.roll'); if (!r || r.children.length !== t.length) { el.innerHTML = `<span class="roll" aria-hidden="true">${[...t].map(q => (/\d/.test(q) ? `<span>${[...'0123456789'].map(x => `<b style="font-weight:inherit">${x}</b>`).join('')}</span>` : `<em style="font-style:normal">${q}</em>`)).join('')}</span>`; r = el.querySelector('.roll'); } el.setAttribute('aria-label', t); [...t].forEach((q, i) => { if (/\d/.test(q)) r.children[i].style.transform = `translateY(${-1.06 * +q}em)`; }); };
  c.btn = (t, f, css = '') => { const b = c.add(`<button class="btn lay" style="bottom:28px;width:auto;${css}">${t}</button>`); c.on(b, 'click', () => { K.snd.tap(); K.buzz(); f(); }); return b; };
  c.nav = (css = '') => { const n = c.add(`<nav class="nav" style="${css}"><button aria-current="page">Homepage</button><button>Journey</button><button>Progress</button></nav>`); [...n.children].slice(1).forEach(b => c.on(b, 'click', () => { K.snd.tap(); c.toast(`${b.textContent} follows if you pick this one.`); })); return n; };
  c.top = (l, r = '') => c.add(`<div class="top"><span>${l}</span><span>${r}</span></div>`);
  let tt; c.toast = t => { root.querySelector('.toast')?.remove(); clearTimeout(tt); const e = c.add(`<div class="toast" role="status">${t}</div>`); tt = c.after(4100, () => { e.classList.add('x'); c.after(260, () => e.remove()); }); };
  c.stop = () => { c.dead = true; for (const f of off.splice(0)) try { f(); } catch (e) { console.warn(e); } };
  /* a shader that fills the screen. Colours and points are arrays, textures are canvases. */
  c.gl = (frag, texs = []) => {
    const cv = K.el('<canvas class="gl" aria-hidden="true"></canvas>'); root.prepend(cv); const g = cv.getContext('webgl', {alpha: false, antialias: false, powerPreference: 'high-performance'});
    if (!g) { c.add('<p class="lay ctr" style="top:40%">This design draws with WebGL, and it is switched off in this browser.</p>'); return {draw() {}, tex() {}, cv, ok: false}; }
    const p = g.createProgram(), head = 'precision highp float;uniform vec2 uRes;uniform float uDpr;uniform vec2 uPx;uniform float uTime;\nfloat hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\nfloat noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}\nfloat fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}\n' + texs.map(t => `uniform sampler2D ${t};`).join('');
    for (const [t, s] of [[g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [g.FRAGMENT_SHADER, head + frag + '\nvoid main(){vec2 p=vec2(gl_FragCoord.x,uPx.y-gl_FragCoord.y)/uDpr;vec3 c=shade(p);c+=(hash(p+fract(uTime))-.5)/170.;gl_FragColor=vec4(c,1.);}']]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(h)); g.attachShader(p, h); }
    g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const L = {}, loc = k => (k in L ? L[k] : (L[k] = g.getUniformLocation(p, k))), T = texs.map((t, i) => { const x = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, x); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); g.uniform1i(loc(t), i); return x; });
    let d = Math.min(2, devicePixelRatio || 1), slow = 0, n = 0, pt = 0; const size = () => { cv.width = Math.round(c.w * d); cv.height = Math.round(c.h * d); g.viewport(0, 0, cv.width, cv.height); g.uniform1f(loc('uDpr'), d); g.uniform2f(loc('uPx'), cv.width, cv.height); g.uniform2f(loc('uRes'), c.w, c.h); }; size();
    c.end(() => g.getExtension('WEBGL_lose_context')?.loseContext());
    return {cv, ok: true, tex(i, src) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, T[i]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); },
      draw(u) { const now = performance.now(), dt = now - pt; pt = now; if (n++ > 20 && dt < 200) { slow = slow * 0.92 + (dt > 25 ? 0.08 : 0); if (slow > 0.6 && d > 0.8) { d = Math.max(0.75, d * 0.75); slow = n = 0; size(); } } g.uniform1f(loc('uTime'), K.calm ? 7 : (now / 1000) % 1000); for (const k in u) { const v = u[k], l = loc(k); if (typeof v === 'number') g.uniform1f(l, v); else g[`uniform${v.length}fv`](l, v); } g.drawArrays(g.TRIANGLES, 0, 3); }};
  };
  /* a canvas to write words on, ready to become a texture */
  c.paper = (s = Math.min(2, devicePixelRatio || 1)) => { const cv = document.createElement('canvas'); cv.width = c.w * s; cv.height = c.h * s; const g = cv.getContext('2d'); g.scale(s, s); g.type = (t, x, y, size, {it = 0, w = 480, al = 'center', c: col = '#fff', ff = 'Fraunces', tr = -0.028} = {}) => { g.font = `${it ? 'italic ' : ''}${w} ${size}px ${ff}`; g.textAlign = al; g.fillStyle = col; try { g.letterSpacing = size * tr + 'px'; } catch {} g.fillText(t, x, y); return g.measureText(t).width; }; return {cv, g}; };
  return c;
};
/* continuous corners, 60 per cent smoothing: every element with data-r (its radius) is cut to this shape */
K.sq = (w, h, r) => { const s = 0.6, p = Math.min((1 + s) * r, w / 2, h / 2), a = (Math.PI / 180) * 45 * s, th = (Math.PI / 2) * (1 - s), arc = Math.sin(th / 2) * r * Math.SQRT2, c = r * Math.tan((((90 - 90 * (1 - s)) / 2) * Math.PI) / 360) * Math.cos(a), d = c * Math.tan(a), b = (p - arc - c - d) / 3, q = 2 * b; return `path('M${p} 0H${w - p}c${q} 0 ${q + b} 0 ${q + b + c} ${d}a${r} ${r} 0 0 1 ${arc} ${arc}c${d} ${c} ${d} ${c + b} ${d} ${c + b + q}V${h - p}c0 ${q} 0 ${q + b} ${-d} ${q + b + c}a${r} ${r} 0 0 1 ${-arc} ${arc}c${-c} ${d} ${-(c + b)} ${d} ${-(c + b + q)} ${d}H${p}c${-q} 0 ${-(q + b)} 0 ${-(q + b + c)} ${-d}a${r} ${r} 0 0 1 ${-arc} ${-arc}c${-d} ${-c} ${-d} ${-(c + b)} ${-d} ${-(c + b + q)}V${p}c0 ${-q} 0 ${-(q + b)} ${d} ${-(q + b + c)}a${r} ${r} 0 0 1 ${arc} ${-arc}c${c} ${-d} ${c + b} ${-d} ${c + b + q} ${-d}Z')`; };
K.round = root => root.querySelectorAll('[data-r]').forEach(e => { const w = e.offsetWidth, h = e.offsetHeight; if (w && h) e.style.clipPath = K.sq(w, h, Math.min(+e.dataset.r, w / 3.2, h / 3.2)); });
}
