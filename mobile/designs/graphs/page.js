/* The page: each idea sits in the card that it would have in the app. */
{
const $ = id => document.getElementById(id), G = K.graphs, NAME = {lift: 'Weight lifted', work: 'Where the work went'}, TXT = {lift: 'Eight weeks of training. Slide or tap to choose a week.', work: 'Your sets over the last four weeks, shared between six muscle groups.'}, mix = {lift: 'barbell', work: 'body'};
const UP = 84; /* the picture goes up behind the number, so that no light is cut off */
/* one card with a number on top and a place to draw. Everything in it is drawn only while it moves */
const card = (host, o) => {
  const pl = host.querySelector('.pl'), num = host.querySelector('.num'), sub = host.querySelector('.sub'), w = pl.clientWidth, h = o.h; pl.style.height = h + 'px'; const c = K.scope(pl, () => {}); c.w = w; c.h = h;
  const d = Math.min(3, devicePixelRatio || 1), cv = document.createElement('canvas'); cv.width = Math.round(w * d); cv.height = Math.round((h + UP) * d); cv.style.cssText = `width:${w}px;height:${h + UP}px;position:absolute;left:0;top:${-UP}px`; pl.append(cv); const g = cv.getContext('2d');
  /* a thumb that only scrolls past must not play the graph: it wakes up when the finger goes sideways, rests on it or taps */
  const drag = c.drag; c.drag = (el, o) => { let on = false, s = null, tm = 0, my = 0; const go = () => { if (!on && s) { on = true; o.start?.(...s); } }; drag(el, {start: (x, y, e) => { on = false; my = 0; s = [x, y, e]; if (e.pointerType === 'mouse') go(); else tm = c.after(70, () => my < 4 && go()); }, move: (dx, dy, ...r) => { my = Math.max(my, Math.abs(dy)); if (!on) { if (Math.abs(dx) > 5 && Math.abs(dx) > Math.abs(dy)) go(); else return; } o.move?.(dx, dy, ...r); }, tap: (x, y) => { go(); o.tap?.(x, y); }, end: (...a) => { clearTimeout(tm); if (on) o.end?.(...a); on = false; s = null; }}); };
  let want = false, live = null; c.g = g; c.d = d; c.layer = f => { const q = document.createElement('canvas'); q.width = cv.width; q.height = cv.height; const x = q.getContext('2d'); x.setTransform(d, 0, 0, d, 0, UP * d); f(x); return q; };
  /* a picture that was painted once, put back at the same place (moved by x) */
  c.stamp = (q, x = 0) => g.drawImage(q, x, -UP, w, h + UP); c.fill = L => { g.fillStyle = L; g.fillRect(0, -UP, w, h + UP); };
  c.say = (n, unit, t, aria) => { c.roll(num.firstElementChild, n); num.lastElementChild.textContent = unit; if (sub.textContent !== t) sub.textContent = t; pl.setAttribute('aria-valuetext', aria || `${t}, ${n} ${unit}`); };
  c.text = (t, x, y, s = 13, col = '#A79BA7', al = 'center', wt = 500, ff = 'Onest') => { g.font = `${wt} ${s}px ${ff}`; g.textAlign = al; g.fillStyle = col; g.fillText(t, x, y); };
  /* ask for one more picture */
  c.paint = () => { if (want) return; want = true; requestAnimationFrame(() => { want = false; if (c.dead) return; g.setTransform(d, 0, 0, d, 0, UP * d); g.clearRect(0, -UP, w, h + UP); live.draw(g, performance.now() / 1000); }); };
  live = o.make(c, w, h); c.paint(); c.live = live;
  new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); live.enter?.(); } }, {threshold: 0.45}).observe(pl);
  c.on(pl, 'keydown', e => { const k = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[e.key]; if (!k) return; e.preventDefault(); live.step(k); });
  return c;
};
const build = () => { $('qs').innerHTML = ['lift', 'work'].map(q => `<section class="q"><h2 class="f">${NAME[q]}</h2><p>${TXT[q]}</p><div class="grid">${G.filter(o => o.q === q).map(o => `<article class="opt" id="${o.id}"><h3 class="f">${o.name}${o.pick ? '<span class="pick">My pick</span>' : ''}</h3><p>${o.text}</p><div class="app" data-r="40"><div class="in" data-r="39"><div class="hd"><div class="num"><span></span><small></small></div><div class="sub"></div></div><div class="pl" tabindex="0" role="slider" aria-label="${o.name}: ${NAME[q]}" aria-valuemin="0" aria-valuemax="${q === 'lift' ? 7 : 5}" aria-valuenow="0"></div></div></div><button class="choose" data-q="${q}" data-id="${o.id}">Choose ${o.name}</button></article>`).join('')}</div></section>`).join('');
  K.cards = Object.fromEntries(G.map(o => [o.id, card($(o.id), o)]));
  document.querySelectorAll('.choose').forEach(b => b.onclick = () => { mix[b.dataset.q] = b.dataset.id; K.snd.clack(); K.buzz(); show(); }); show(); };
const words = () => ['lift', 'work'].map(q => `${NAME[q]}: ${G.find(o => o.id === mix[q]).name}`), show = () => { document.querySelectorAll('.choose').forEach(b => { const on = mix[b.dataset.q] === b.dataset.id; b.setAttribute('aria-pressed', on); b.textContent = `${on ? 'Chosen:' : 'Choose'} ${G.find(o => o.id === b.dataset.id).name}`; }); $('mix').querySelector('p').innerHTML = words().map(t => t.replace(/: (.*)/, ': <b>$1</b>')).join('<br>'); $('copy').textContent = 'Copy my choice'; K.round(document); };
$('copy').onclick = async () => { const t = words().join('. ') + '.'; let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { try { const a = K.el('<textarea style="position:fixed;opacity:0"></textarea>'); a.value = t; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); } catch {} } K.snd.tap(); $('copy').textContent = ok ? 'Copied. Paste it to Claude' : 'Please write it down'; };
/* build when the fonts are here and the page has a width, and again when the width changes */
let W = 0, ready = false; const start = () => { const w = $('list').clientWidth; if (!ready || w < 240 || Math.abs(w - W) < 24) return; W = w; for (const c of Object.values(K.cards || {})) c.stop(); build(); }, go = () => { ready = true; start(); };
Promise.all(['480 20px Fraunces', '500 13px Onest', '600 13px Onest'].map(f => document.fonts.load(f))).then(go, go); new ResizeObserver(start).observe($('list'));
}
