import {useApp} from './store';
import {PACK_SOUNDS, Pack, PackSound, SharedSound, render} from './synth';
export type Voice = {stop: (ms?: number) => void};
const NONE: Voice = {stop: () => {}};
let ctx: AudioContext | null = null, out: GainNode | null = null;
const cache: Record<string, AudioBuffer> = {};
function buf(n: string, pack: Pack) {
  const k = (PACK_SOUNDS as readonly string[]).includes(n) ? pack + '-' + n : n;
  if (!cache[k]) { const b = render(n as PackSound, pack, 32000), a = ctx!.createBuffer(2, b.n, b.sr); a.getChannelData(0).set(b.l); a.getChannelData(1).set(b.r); cache[k] = a; }
  return cache[k];
}
/* browsers only allow sound after a touch, so the first touch opens it and warms the small sounds */
export function unlock() {
  if (!ctx) {
    const A = (window as any).AudioContext || (window as any).webkitAudioContext; if (!A) return;
    ctx = new A() as AudioContext; out = ctx.createGain(); out.gain.value = 1; out.connect(ctx.destination);
    const todo = ['tap', 'tick', 'log', 'pop1', 'pop2', 'burst', 'xp', 'whoosh', 'in', 'out', 'glow', 'win', 'pr'];
    const step = () => { const n = todo.shift(); if (n) { buf(n, useApp.getState().pack); setTimeout(step, 90); } }; setTimeout(step, 250);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
if (typeof window !== 'undefined') ['touchend', 'pointerup', 'click', 'keydown'].forEach(e => window.addEventListener(e, unlock, {capture: true, passive: true}));
export function play(n: PackSound | SharedSound, o: {vol?: number; rate?: number; pack?: string} = {}): Voice {
  if (!useApp.getState().soundOn) return NONE;
  unlock(); if (!ctx || !out) return NONE;
  try {
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf(n, (o.pack as Pack) || useApp.getState().pack); s.playbackRate.value = o.rate ?? 1; g.gain.value = o.vol ?? 1; s.connect(g).connect(out); s.start();
    return {stop: (ms = 200) => { const t = ctx!.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + ms / 1000); s.stop(t + ms / 1000 + 0.02); }};
  } catch { return NONE; }
}
let cur: {n: string; v: Voice} | null = null;
export function loop(n: SharedSound | null, vol = 0.8) {
  if (cur) { cur.v.stop(900); cur = null; }
  if (!n || !useApp.getState().soundOn) return;
  unlock(); if (!ctx || !out) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = buf(n, 'soft'); s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 1.2); s.connect(g).connect(out); s.start();
  cur = {n, v: {stop: (ms = 900) => { const q = ctx!.currentTime; g.gain.cancelScheduledValues(q); g.gain.setValueAtTime(g.gain.value, q); g.gain.linearRampToValueAtTime(0, q + ms / 1000); s.stop(q + ms / 1000 + 0.05); }}};
}
export const looping = () => cur?.n ?? null;
