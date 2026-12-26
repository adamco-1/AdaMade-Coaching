import React, {useEffect, useRef} from 'react';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {squircle} from '../lib/squircle';
import {Geo, TILE, speak} from '../lens/week';
import {C as K} from '../theme';
import {useCalm} from '../ui/kit';
import type {DeckP} from './Deck';
import {clamp, mix, st} from './kit';

const ROT = [-9, 6, -3, 8, 0, -6, 4], T = 30 /* the middle of the row of buttons, below the top */;
/* the scroll view of React Native puts its own scrollTo on the element, so this asks the browser itself */
const glide = (el: Element, top: number, calm: boolean) => (Element.prototype.scrollTo as (o: ScrollToOptions) => void).call(el, {top, behavior: calm ? 'auto' : 'smooth'});
/* how far the page scrolls until the row of days stands at the top */
const wayOf = (g: Geo, top: number) => g.Y - top - T;
/* how long the rest of the page must be, so that it can scroll that far */
export const deckRoom = (g: Geo, h: number, top: number) => Math.max(0, h + wayOf(g, top) - g.end);
/* Scroll, and the seven tiles gather into one small deck of cards. Then the cards are dealt out, one by one, to seven buttons that stay at the top. Tap a day and its tile comes back */
export function Deck({geo: g, top, h, days, day, today, scroll, api}: DeckP) {
  const calm = useCalm(), box = useRef<HTMLDivElement>(null), now = useRef({day, days}); now.current = {day, days}; const {w} = g, WAY = wayOf(g, top), slot = (j: number) => 14 + ((w - 28) / 7) * (j + 0.5), DS = Math.min(44, (w - 28) / 7 - 4), dy = top + T;
  useEffect(() => {
    const el: HTMLElement = scroll.current?.getScrollableNode?.(), root = box.current; if (!el || !root) return; const [veil, table, row] = [...root.children] as HTMLElement[], C = [...table.children] as HTMLElement[], B = [...row.children] as HTMLElement[], lens = el.querySelector('[data-lens="week"]') as HTMLElement | null;
    let raf = 0, sc = -1, dir = 1, idle: any = 0, touch = false, on = false, landed = false, dead = false, put: (HTMLCanvasElement | null)[] = [];
    const draw = () => { raf = 0; const was = sc; sc = el.scrollTop; if (Math.abs(sc - was) > 0.5 && was >= 0) dir = sc > was ? 1 : -1; const u = clamp(sc / WAY), A = api.current, k0 = now.current.day, fly = !calm && !!A && !!A.shot(k0) && u > 0.002 && u < 1;
      veil.style.opacity = String(st(0.72, 0.97, u)); if (lens) lens.style.opacity = String(1 - st(0.5, 0.8, u));
      /* the cards come first and then the real tiles go, so that there is never an empty frame */
      if (fly !== on) { on = fly; table.style.visibility = fly ? 'visible' : 'hidden'; if (!fly) A?.hide(false); } if (fly) A!.hide(u > 0.035);
      const scr = u > 0.985; if (scr !== landed) { landed = scr; row.style.pointerEvents = scr ? 'auto' : 'none'; row.setAttribute('aria-hidden', String(!scr)); for (const b of B) b.tabIndex = scr ? 0 : -1; if (scr && was >= 0) { hx.tick(); play('tick', {rate: 0.8, vol: 0.5}); } }
      const a = st(0.03, 0.42, u), deck = top + 128;
      for (let j = 0; j < 7; j++) { const q = clamp((u - 0.44 - j * 0.045) / 0.29), b = q * q * (3 - 2 * q), dot = B[j].firstElementChild as HTMLElement; if (!fly) { B[j].style.transform = `translate3d(${slot(j)}px,${dy}px,0)`; B[j].style.opacity = String(calm || !A ? st(0.6, 0.95, u) : u >= 1 ? 1 : 0); dot.style.transform = 'none'; continue; }
        const e = C[j], P = A!.pose(j), far = Math.abs(j - k0), pic = A!.shot(j); if (put[j] !== pic) { put[j] = pic; e.firstElementChild!.replaceChildren(...(pic ? [pic] : [])); if (pic) pic.style.cssText = 'width:100%;height:100%;display:block'; }
        const rot = ROT[j], x = mix(mix(P.x, w / 2 + rot * 0.8, a), slot(j), b), k = mix(mix(P.s, g.k * mix(0.46, 0.3, st(0.42, 0.78, u)), a), DS / TILE.W, b), turn = 180 * (1 - Math.abs(1 - 2 * b)); let y = mix(mix(P.y - sc, deck - Math.abs(rot) * 0.4, a), dy, b) + Math.sin(b * Math.PI) * 34;
        /* the cards stay above the row of days and the button that come up */
        y = Math.min(y, Math.max(dy, g.Y - 62 - sc - (k * TILE.H * 1.04) / 2 + (1 - a) * 400)); const back = turn > 90, gone = st(0.6, 0.95, q), o = (far > 1 ? st(0.03, 0.1, u) : far ? st(0.002, 0.03, u) : 1) * mix(P.a, 1, a);
        e.style.transform = `translate3d(${x - TILE.W / 2}px,${y - TILE.H / 2}px,0) perspective(1100px) rotateX(${(-P.rx * (1 - a) * 180) / Math.PI}deg) rotateY(${(-P.ry * (1 - a) * 180) / Math.PI + (back ? turn - 180 : turn)}deg) rotateZ(${(P.rz * (1 - a) * 180) / Math.PI + rot * a * (1 - b)}deg) scale(${k})`; e.style.opacity = String(o * (1 - gone)); e.style.zIndex = String(Math.round(20 - far + b * 20)); (e.lastElementChild as HTMLElement).style.opacity = back ? '1' : '0';
        B[j].style.transform = `translate3d(${x}px,${y}px,0)`; B[j].style.opacity = String(gone); dot.style.transform = `scale(${clamp((k * TILE.W) / DS, 0.3, 1.6)})`; } };
    const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
    /* let go between the two places, and the page goes to the one it was on its way to */
    const rest = () => { clearTimeout(idle); idle = setTimeout(() => { if (dead || touch) return; const s = el.scrollTop; if (s < 2 || s > WAY - 2) return; glide(el, (dir > 0 ? s > WAY * 0.24 : s > WAY * 0.76) ? WAY : 0, calm); }, 130); };
    const scr = () => { ask(); rest(); }, down = () => { touch = true; }, up = () => { touch = false; rest(); }; el.addEventListener('scroll', scr, {passive: true}); el.addEventListener('touchstart', down, {passive: true}); el.addEventListener('touchend', up, {passive: true}); el.addEventListener('touchcancel', up, {passive: true}); draw();
    return () => { dead = true; cancelAnimationFrame(raf); clearTimeout(idle); el.removeEventListener('scroll', scr); el.removeEventListener('touchstart', down); el.removeEventListener('touchend', up); el.removeEventListener('touchcancel', up); if (lens) lens.style.opacity = '1'; api.current?.hide(false); };
  }, [w, h, WAY, calm]);
  const pick = (j: number) => { hx.tap(); play('pluck', {rate: 0.75 + j * 0.1, vol: 0.45}); api.current?.jump(j); const el = scroll.current?.getScrollableNode?.() as HTMLElement | undefined; setTimeout(() => el && glide(el, 0, calm), 60); };
  const sheet = squircle(TILE.W, TILE.H, TILE.R), abs: React.CSSProperties = {position: 'absolute', left: 0, top: 0};
  return <div ref={box} style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', userSelect: 'none', WebkitUserSelect: 'none', zIndex: 2}}>
    <div style={{...abs, right: 0, height: top + T + DS / 2 + 26, opacity: 0, background: `linear-gradient(${K.bg} 78%,${K.bg}00)`}} />
    <div aria-hidden style={{...abs, visibility: 'hidden'}}>{days.map((d, j) => <div key={j} style={{...abs, width: TILE.W, height: TILE.H, willChange: 'transform'}}><div style={{position: 'absolute', inset: 0}} /><i style={{position: 'absolute', inset: 0, opacity: 0, clipPath: `path("${sheet}")`, background: 'repeating-linear-gradient(174deg,rgba(255,240,220,.16) 0 1.4px,transparent 1.4px 6px),linear-gradient(140deg,#3A1B3A,#A2526A 55%,#FFC08E)'}} /></div>)}</div>
    <div role="group" aria-label="This week" aria-hidden style={abs}>{days.map((d, j) => { const me = j === day; return <button key={j} tabIndex={-1} aria-label={speak(d)} aria-current={j === today ? 'date' : undefined} onClick={() => pick(j)} style={{...abs, left: -(w - 28) / 14, top: -24, width: (w - 28) / 7, height: 48, border: 0, padding: 0, background: 'none', opacity: 0, borderRadius: 24, cursor: 'pointer', display: 'grid', placeItems: 'center', WebkitTapHighlightColor: 'transparent'}}><span style={{width: DS, height: DS, borderRadius: DS, display: 'grid', placeItems: 'center', background: me ? '#FFD3B4' : d.dot ? '#4A2C40' : '#2A2032', boxShadow: j === today && !me ? 'inset 0 0 0 1.5px #FFD3B4' : 'none', color: me ? '#1A1020' : '#EFE6E4', font: `${DS > 38 ? 18 : 16}px FrauncesNum`}}>{d.n}</span></button>; })}</div>
  </div>;
}
