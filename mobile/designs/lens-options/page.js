/* The page round the app: the twelve options, your mix, and the player. */
{
const $ = i => document.getElementById(i), view = $('view'), stage = $('stage'), KEY = 'adamade-lens-mix';
const Q = {
  log: {tab: 'Sets', h: 'Log a set', p: 'Change the exercise, the weight and the reps without leaving the screen.', o: K.LOGS, scr: 'session'},
  rest: {tab: 'Rest', h: 'Change the rest', p: 'The clock starts at one minute. After a change you can keep the new time for every rest.', o: K.RESTS, scr: 'rest'},
  wave: {tab: 'Bubble', h: 'Open a page', p: 'The bubble from level 10, now smooth and with the edge of a sound wave. It moves between all pages.', o: K.WAVES, scr: 'home'},
}, KS = Object.keys(Q), PICK = {log: 0, rest: 0, wave: 3}, mix = {...PICK};
try { const m = JSON.parse(localStorage.getItem(KEY)); for (const k of KS) if (m && m[k] >= 0 && m[k] < 4) mix[k] = m[k] | 0; } catch {}
let topic = 'log', app = null, open = false, tok = 0, side = 0;

$('qs').innerHTML = KS.map(k => `<section class="q" aria-labelledby="h-${k}"><h2 class="f" id="h-${k}">${Q[k].h}</h2><p>${Q[k].p}</p><div class="grid">${Q[k].o.map((o, i) => `<button class="card" data-k="${k}" data-i="${i}"><span class="pics"><img alt="" src="shots/${o.id}.webp" decoding="async"></span><b>${o.n}${i === PICK[k] ? '<span class="pick">My pick</span>' : ''}</b><small>${o.line}</small></button>`).join('')}</div></section>`).join('');
$('topic').innerHTML = KS.map(k => `<button role="tab" data-k="${k}">${Q[k].tab}</button>`).join('');
const shape = () => { document.querySelectorAll('.pics').forEach(e => { const r = Math.min(38, e.clientWidth * 0.2), im = e.firstElementChild; e.style.clipPath = K.sq(e.clientWidth, e.clientHeight, r); im.style.clipPath = K.sq(e.clientWidth - 3, e.clientHeight - 3, r - 1.5); }); K.round($('list')); }; new ResizeObserver(shape).observe($('list')); document.fonts.ready.then(shape);

const words = () => KS.map(k => `${Q[k].tab}: ${Q[k].o[mix[k]].n}`);
const draw = () => { document.querySelectorAll('.card').forEach(b => b.setAttribute('aria-pressed', mix[b.dataset.k] === +b.dataset.i)); $('mix').querySelector('p').innerHTML = words().join('<br>'); $('topic').querySelectorAll('button').forEach(b => { const on = b.dataset.k === topic; b.setAttribute('aria-selected', on); });
  const o = $('opts'); o.setAttribute('aria-label', Q[topic].h); o.innerHTML = Q[topic].o.map((q, i) => `<button role="radio" data-i="${i}" aria-checked="${mix[topic] === i}" tabindex="${mix[topic] === i ? 0 : -1}">${q.n}</button>`).join(''); };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(mix)); } catch {} draw(); };

/* opening the player adds one step to the history, so Back on the phone returns to the page */
let pushed = false, stay = false;
const url = () => { const h = open ? `#${Q[topic].o[mix[topic]].id}` : ' '; if (open && !location.hash) { history.pushState(null, '', h); pushed = true; } else if (open) history.replaceState(null, '', h); else history.replaceState(null, '', location.pathname + location.search); };
async function start(scr) { const me = ++tok; app?.end(); app = null; stage.replaceChildren(); const el = K.el('<div class="scene"></div>'); stage.append(el);
  /* a short screen gets the same layout, drawn a little smaller */
  const z = Math.min(1, stage.clientHeight / 700); if (z < 1) el.style.cssText += `right:auto;bottom:auto;width:${Math.round(stage.clientWidth / z)}px;height:${Math.round(stage.clientHeight / z)}px;transform:scale(${z});transform-origin:0 0`; el.style.background = '#0C0813';
  const a = K.app(el, {...mix, onscreen: n => { const k = n === 'session' ? 'log' : n === 'rest' ? 'rest' : topic === 'wave' ? 'wave' : null; if (k && k !== topic) { topic = k; draw(); if (open) url(); } }}); a.sw = stage.clientWidth; a.sh = stage.clientHeight; app = K.now = a; await a.ready; if (me !== tok || a.dead) return; a.show(scr, {plain: true}); if (topic === 'wave' && scr === 'home') demo(900); }
const play = async (k, scr) => { topic = k; open = true; draw(); view.classList.add('on'); document.body.style.overflow = 'hidden'; url(); await start(scr || Q[k].scr); };
const close = () => { open = false; tok++; app?.end(); app = null; view.classList.remove('on'); document.body.style.overflow = ''; if (pushed) { pushed = false; stay = true; history.back(); } else url(); document.querySelector(`.card[data-k="${topic}"][data-i="${mix[topic]}"]`)?.focus({preventScroll: true}); };
/* shows the bubble once: from the homepage to Journey, or back again */
const demo = (ms = 0) => { const me = tok; setTimeout(() => { if (me !== tok || !app || topic !== 'wave') return; const to = app.st.scr === 'journey' ? 'home' : 'journey', w = app.R.W, h = app.R.H; app.show(to, {from: to === 'journey' ? [w * 0.5, h - 43] : [w / 2 - Math.min(116, w * 0.295), h - 43]}); }, ms); };
const choose = i => { mix[topic] = i; keep(); url(); K.snd.tap(); K.buzz(); if (!app || app.dead) return; const w = app.R.W, h = app.R.H, from = [w * (i + 0.5) / 4, h - 10]; if (topic === 'wave') { app.st.wave = i; demo(); } else app.set(topic, i, {from}); };
const turnTo = k => { if (k === topic) return; topic = k; draw(); url(); K.snd.tap(); if (!app || app.dead) return; if (k === 'wave') { if (['home', 'journey', 'progress'].includes(app.st.scr)) demo(); else { app.show('home', {from: [app.R.W / 2, app.R.H - 10]}); } } else app.show(Q[k].scr, {from: [app.R.W / 2, app.R.H - 10]}); };

$('qs').addEventListener('click', e => { const b = e.target.closest('.card'); if (!b) return; K.snd.tap(); K.buzz(); const k = b.dataset.k, p = b.querySelector('.pics'), r = p.getBoundingClientRect(), img = p.firstElementChild; mix[k] = +b.dataset.i; topic = k; keep(); play(k); if (K.calm) return; /* the card opens into its own page */
  const v = view.getBoundingClientRect(), o = img.cloneNode(); o.style.cssText = `position:fixed;z-index:9;object-fit:cover;pointer-events:none;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:38px`; document.body.append(o); view.animate([{clipPath: `inset(${r.top}px ${v.width - r.right}px ${v.height - r.bottom}px ${r.left}px round 38px)`}, {clipPath: 'inset(0 0 0 0 round 0)'}], {duration: 420, easing: 'cubic-bezier(.22,1,.36,1)'}); o.animate([{opacity: 1}, {opacity: 0}], {duration: 260, easing: 'ease-out', fill: 'forwards'}).onfinish = () => o.remove(); });
$('play').onclick = () => { K.snd.tap(); K.buzz(); play('log', 'welcome'); };
$('copy').onclick = async () => { const t = words().join('. ') + '.'; let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { try { const a = K.el('<textarea style="position:fixed;opacity:0"></textarea>'); a.value = t; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); } catch {} } K.snd.tap(); $('copy').textContent = ok ? 'Copied' : 'Please write it down'; setTimeout(() => ($('copy').textContent = 'Copy my choice'), 2400); };
$('topic').onclick = e => { const b = e.target.closest('button'); if (b) turnTo(b.dataset.k); }; $('opts').onclick = e => { const b = e.target.closest('button'); if (b) choose(+b.dataset.i); };
$('opts').addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); choose((mix[topic] + d + 4) % 4); $('opts').querySelector('[aria-checked=true]').focus(); });
$('b-all').onclick = () => { K.snd.tap(); close(); }; $('b-snd').onclick = () => { K.mute = !K.mute; $('b-snd').setAttribute('aria-pressed', !K.mute); $('b-snd').querySelector('.wv').style.opacity = K.mute ? 0.15 : 1; if (!K.mute) K.snd.tap(); };
addEventListener('keydown', e => { if (open && e.key === 'Escape') close(); });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (app && open && (Math.abs(app.sw - stage.clientWidth) > 2 || Math.abs(app.sh - stage.clientHeight) > 60)) start(app.st?.scr || Q[topic].scr); }, 200); });
const route = () => { const id = location.hash.slice(1); if (!id) { const back = open || stay; stay = false; if (back && open) { pushed = false; open = false; tok++; app?.end(); app = null; view.classList.remove('on'); document.body.style.overflow = ''; } return; } stay = false;
  if (id === 'play') { play('log', 'welcome'); return; } for (const k of KS) { const i = Q[k].o.findIndex(o => o.id === id); if (i >= 0) { if (open && topic === k && mix[k] === i) return; mix[k] = i; keep(); play(k); return; } } };
addEventListener('hashchange', route); addEventListener('popstate', route); draw(); route();
}
