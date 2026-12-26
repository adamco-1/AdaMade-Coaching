/* The list of ten, and the viewer that plays one of them. */
{
const D = K.designs, $ = i => document.getElementById(i), SC = ['welcome', 'home', 'session'], view = $('view'), stage = $('stage');
$('grid').innerHTML = D.map((d, i) => `<button class="card" data-i="${i}"><span class="pic" style="display:block"><img src="shots/${d.id}.jpg" alt="" loading="${i < 4 ? 'eager' : 'lazy'}"></span><b><span>${i + 1}</span>${d.name}${d.pick ? '<span class="pick">My pick</span>' : ''}</b><small>${d.line}</small></button>`).join('');
/* continuous corners for the pictures */
const sq = (w, h, r) => { const s = 0.6, p = Math.min((1 + s) * r, w / 2, h / 2), a = (Math.PI / 180) * 45 * s, th = (Math.PI / 2) * (1 - s), arc = Math.sin(th / 2) * r * Math.SQRT2, c = r * Math.tan((((90 - 90 * (1 - s)) / 2) * Math.PI) / 360) * Math.cos(a), d = c * Math.tan(a), b = (p - arc - c - d) / 3, q = 2 * b; return `path('M${p} 0H${w - p}c${q} 0 ${q + b} 0 ${q + b + c} ${d}a${r} ${r} 0 0 1 ${arc} ${arc}c${d} ${c} ${d} ${c + b} ${d} ${c + b + q}V${h - p}c0 ${q} 0 ${q + b} ${-d} ${q + b + c}a${r} ${r} 0 0 1 ${-arc} ${arc}c${-c} ${d} ${-(c + b)} ${d} ${-(c + b + q)} ${d}H${p}c${-q} 0 ${-(q + b)} 0 ${-(q + b + c)} ${-d}a${r} ${r} 0 0 1 ${-arc} ${-arc}c${-d} ${-c} ${-d} ${-(c + b)} ${-d} ${-(c + b + q)}V${p}c0 ${-q} 0 ${-(q + b)} ${d} ${-(q + b + c)}a${r} ${r} 0 0 1 ${arc} ${-arc}c${c} ${-d} ${c + b} ${-d} ${c + b + q} ${-d}Z')`; };
const shape = () => document.querySelectorAll('.pic').forEach(e => { e.style.clipPath = sq(e.clientWidth, e.clientHeight, Math.min(38, e.clientWidth * 0.2)); });
K.sq = sq; const sizer = new ResizeObserver(shape); sizer.observe($('grid')); document.fonts.ready.then(shape);

let cur = null, di = -1, si = 0, tok = 0;
async function play(i, s, from) {
  const d = D[i], me = ++tok; if (!d) return; await document.fonts.load('480 20px Fraunces'); await document.fonts.load('italic 480 20px Fraunces'); if (me !== tok) return;
  const old = cur, oldEl = stage.querySelector('.scene'); view.classList.add('on'); document.body.style.overflow = 'hidden'; di = i; si = s; stage.style.background = d.bg;
  const el = K.el(`<div class="scene" style="background:${d.bg};${Object.entries(d.vars).map(([k, v]) => `--${k}:${v}`).join(';')}"></div>`); stage.prepend(el);
  /* a short screen gets the same layout, drawn a little smaller, never a crowded one */
  const z = Math.min(1, stage.clientHeight / 690); if (z < 1) el.style.cssText += `;right:auto;bottom:auto;width:${stage.clientWidth / z}px;height:${stage.clientHeight / z}px;transform:scale(${z});transform-origin:0 0`;
  const c = K.scope(el, n => { if (!c.dead) play(i, SC.indexOf(n), 'in'); }); cur = c; c.sw = stage.clientWidth; c.sh = stage.clientHeight; d[SC[s]](c);
  /* the old screen fades on top while the new one is already alive below */
  if (oldEl) { oldEl.style.pointerEvents = 'none'; const a = oldEl.animate([{opacity: 1}, {opacity: 0}], {duration: K.calm ? 120 : from === 'cut' ? 180 : 300, easing: 'ease-out', fill: 'forwards'}); a.onfinish = () => { old?.stop(); oldEl.remove(); }; }
  $('segs').firstElementChild.style.transform = `translateX(${s * 100}%)`; SC.forEach((n, k) => $('s-' + n).setAttribute('aria-selected', k === s));
  view.setAttribute('aria-label', `${i + 1}. ${d.name}`); const h = `#${d.id}${s ? '-' + SC[s] : ''}`; if (location.hash !== h) history.replaceState(null, '', h);
}
const close = () => { tok++; cur?.stop(); cur = null; stage.replaceChildren(); view.classList.remove('on'); document.body.style.overflow = ''; history.replaceState(null, '', location.pathname + location.search); document.querySelector(`.card[data-i="${di}"]`)?.focus({preventScroll: true}); };
$('grid').addEventListener('click', e => { const b = e.target.closest('.card'); if (!b) return; K.snd.tap(); const p = b.querySelector('.pic'), r = p.getBoundingClientRect(), pic = p.querySelector('img');
  /* the card opens into its own page, and the page starts where the card was */
  play(+b.dataset.i, 0).then(() => { if (K.calm) return; const v = view.getBoundingClientRect(), o = pic.cloneNode(); o.style.cssText = `position:fixed;z-index:9;object-fit:cover;pointer-events:none;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:38px`; document.body.append(o); view.animate([{clipPath: `inset(${r.top}px ${v.width - r.right}px ${v.height - r.bottom}px ${r.left}px round 38px)`}, {clipPath: 'inset(0 0 0 0 round 0)'}], {duration: 420, easing: 'cubic-bezier(.22,1,.36,1)'}); o.animate([{opacity: 1}, {opacity: 0}], {duration: 220, easing: 'ease-out', fill: 'forwards'}).onfinish = () => o.remove(); }); });
$('b-all').onclick = () => { K.snd.tap(); close(); }; $('b-prev').onclick = () => { K.snd.tap(); play((di + D.length - 1) % D.length, 0, 'cut'); }; $('b-next').onclick = () => { K.snd.tap(); play((di + 1) % D.length, 0, 'cut'); };
SC.forEach((n, k) => ($('s-' + n).onclick = () => { K.snd.tap(); play(di, k, 'cut'); }));
$('b-snd').onclick = e => { K.mute = !K.mute; $('b-snd').setAttribute('aria-pressed', !K.mute); $('b-snd').querySelector('.wv').style.opacity = K.mute ? 0.15 : 1; if (!K.mute) K.snd.tap(); };
addEventListener('keydown', e => { if (!view.classList.contains('on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') $('b-next').click(); if (e.key === 'ArrowLeft') $('b-prev').click(); });
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (cur && (Math.abs(cur.sw - stage.clientWidth) > 2 || Math.abs(cur.sh - stage.clientHeight) > 60)) play(di, si, 'cut'); }, 200); });
const route = () => { const m = location.hash.slice(1).match(/^([a-z]+)(?:-(home|session))?$/); if (!m) { if (view.classList.contains('on')) close(); return; } const i = D.findIndex(d => d.id === m[1]); if (i >= 0) play(i, Math.max(0, SC.indexOf(m[2] || 'welcome')), 'cut'); };
addEventListener('hashchange', route); route();
}
