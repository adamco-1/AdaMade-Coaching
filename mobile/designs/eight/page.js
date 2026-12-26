/* The page: eight ideas. Each has one picture, three names under it, and a button to choose. A picture runs only while you can see it. */
{
const $ = id => document.getElementById(id), I = K.ideas, pick = {}, view = {}, run = {};
/* a canvas that is drawn only when something asks for it */
const tools = c => {
  const d = Math.min(3, devicePixelRatio || 1);
  c.canvas = (draw, to = c.root) => { const cv = document.createElement('canvas'); cv.width = Math.round(c.w * d); cv.height = Math.round(c.h * d); cv.setAttribute('aria-hidden', 'true'); to.append(cv); const g = cv.getContext('2d'); let want = false;
    const now = () => { g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, c.w, c.h); draw(g, performance.now() / 1000); };
    return {cv, g, now, paint() { if (want) return; want = true; requestAnimationFrame(() => { want = false; if (!c.dead) now(); }); }}; };
  c.pad = (label, x, y, w, h, role = 'button') => { const e = c.add(`<div class="pad" tabindex="0" role="${role}" aria-label="${label}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></div>`); return e; };
  c.key = (el, f) => c.on(el, 'keydown', e => { const k = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Enter: 2, ' ': 2}[e.key]; if (!k || e.repeat && k === 2) return; e.preventDefault(); f(k); });
  c.vis = (el, on) => el.classList.toggle('off', !on);
  c.big = (t, f) => { let r = c.root.querySelector('.foot') || c.add('<div class="foot"></div>'); const b = c.add(`<button class="big">${t}</button>`, r); c.on(b, 'click', f); return b; };
  c.ghost = (t, f) => { let r = c.root.querySelector('.foot') || c.add('<div class="foot"></div>'); const b = c.add(`<button class="ghost">${t}</button>`, r); c.on(b, 'click', f); return b; };
  return c;
};
const stop = id => { if (!run[id]) return; run[id].stop(); run[id] = null; const s = $(id).querySelector('.stage'); s.replaceChildren(); };
const start = id => { if (run[id]) return; const o = I.find(x => x.id === id), s = $(id).querySelector('.stage'); const c = (run[id] = tools(K.scope(s, () => {}))); o.opts[view[id]].make(c); };
const show = id => { const o = I.find(x => x.id === id), a = $(id), v = view[id], p = o.opts[v]; a.querySelectorAll('.seg button').forEach((b, i) => b.setAttribute('aria-pressed', i === v)); a.querySelector('.opt').innerHTML = `<h3 class="f">${p.name}${p.pick ? '<span class="pick">My pick</span>' : ''}</h3><p>${p.text}</p>`; const b = a.querySelector('.choose'), on = pick[id] === v; b.setAttribute('aria-pressed', on); b.textContent = `${on ? 'Chosen:' : 'Choose'} ${p.name}`;
  $('mix').querySelector('ul').innerHTML = I.map(q => `<li><span>${q.name}</span><b>${q.opts[pick[q.id]].name}</b></li>`).join(''); $('copy').textContent = 'Copy my choices'; K.round($('mix').parentElement); };
$('list').innerHTML = I.map(o => { view[o.id] = pick[o.id] = Math.max(0, o.opts.findIndex(p => p.pick)); return `<section class="q" id="${o.id}"><h2 class="f">${o.name}</h2><p class="txt">${o.text}</p><div class="app" data-r="44"><div class="in" data-r="43"><div class="stage" style="height:${o.h}px"></div></div></div><div class="seg" role="group" aria-label="${o.name}, three ways">${o.opts.map((p, i) => `<button data-i="${i}">${p.name}</button>`).join('')}</div><div class="opt" aria-live="polite"></div><button class="choose"></button></section>`; }).join('');
$('jump').innerHTML = I.map(o => `<button data-id="${o.id}">${o.short}</button>`).join('');
$('jump').onclick = e => { const b = e.target.closest('button'); if (!b) return; K.snd.tap(); K.buzz(); $(b.dataset.id).scrollIntoView({behavior: K.calm ? 'auto' : 'smooth'}); };
for (const o of I) { const a = $(o.id); a.querySelector('.seg').onclick = e => { const b = e.target.closest('button'); if (!b) return; K.snd.tap(); K.buzz(); view[o.id] = +b.dataset.i; stop(o.id); start(o.id); show(o.id); }; a.querySelector('.choose').onclick = () => { pick[o.id] = view[o.id]; K.snd.clack(); K.buzz(12); show(o.id); }; }
const words = () => I.map(q => `${q.name}: ${q.opts[pick[q.id]].name}`).join('. ') + '.';
$('copy').onclick = async () => { const t = words(); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { try { const a = K.el('<textarea style="position:fixed;opacity:0"></textarea>'); a.value = t; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); } catch {} } K.snd.tap(); $('copy').textContent = ok ? 'Copied' : 'Please write them down'; };
/* start when the fonts are here; a picture starts near the screen and stops far from it */
let W = 0; const near = new IntersectionObserver(l => l.forEach(e => (e.isIntersecting ? start : stop)(e.target.closest('.q').id)), {rootMargin: '260px 0px'}), at = new IntersectionObserver(l => l.forEach(e => { if (!e.isIntersecting) return; const id = e.target.id; $('jump').querySelectorAll('button').forEach(b => { const on = b.dataset.id === id; if (on && b.getAttribute('aria-current') !== 'true') { const j = $('jump'); j.scrollTo({left: b.offsetLeft - j.clientWidth / 2 + b.offsetWidth / 2, behavior: K.calm ? 'auto' : 'smooth'}); } b.setAttribute('aria-current', on); }); }), {rootMargin: '-45% 0px -54% 0px'});
const size = () => { const w = $('list').clientWidth; if (Math.abs(w - W) < 12) return; const first = !W; W = w; if (first) for (const o of I) { near.observe($(o.id).querySelector('.stage')); for (const e of $(o.id).querySelectorAll('.in,.stage,.app')) e.addEventListener('scroll', () => { e.scrollLeft = e.scrollTop = 0; }); at.observe($(o.id)); show(o.id); } else for (const o of I) if (run[o.id]) { stop(o.id); start(o.id); } K.round(document); };
Promise.all([...['480 20px Fraunces', 'italic 480 20px Fraunces', '500 13px Onest', '600 13px Onest', '20px Hand'].map(f => document.fonts.load(f)), ...Object.values(K.need || {})]).finally(() => { size(); new ResizeObserver(size).observe($('list')); });
K.page = {view, pick, run, words, go(id, v) { view[id] = v; stop(id); start(id); show(id); }};
}
