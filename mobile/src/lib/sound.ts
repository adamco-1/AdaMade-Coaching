import {AudioPlayer, createAudioPlayer, setAudioModeAsync} from 'expo-audio';
import {FILES} from './soundfiles';
import {useApp} from './store';
import {PACK_SOUNDS, PackSound, SharedSound} from './synth';

setAudioModeAsync({playsInSilentMode: false, interruptionMode: 'mixWithOthers'}).catch(() => {});
const pool: Record<string, AudioPlayer[]> = {};
const turn: Record<string, number> = {};
export type Voice = {stop: (ms?: number) => void};
const NONE: Voice = {stop: () => {}};
const file = (n: string, pack?: string) => FILES[(PACK_SOUNDS as readonly string[]).includes(n) ? `${pack || useApp.getState().pack}-${n}` : n];
function fade(p: AudioPlayer, from: number, to: number, ms: number, end?: () => void) {
  const n = Math.max(1, Math.round(ms / 40)); let i = 0;
  const t = setInterval(() => { i++; try { p.volume = from + ((to - from) * i) / n; } catch {} if (i >= n) { clearInterval(t); end?.(); } }, 40);
}
export function play(n: PackSound | SharedSound, o: {vol?: number; rate?: number; pack?: string} = {}): Voice {
  if (!useApp.getState().soundOn) return NONE;
  const f = file(n, o.pack); if (!f) return NONE; const k = String(f);
  try {
    const ps = (pool[k] ||= []); if (ps.length < 3) ps.push(createAudioPlayer(f));
    turn[k] = ((turn[k] ?? -1) + 1) % ps.length; const p = ps[turn[k]];
    p.volume = o.vol ?? 1; if (o.rate) p.setPlaybackRate(o.rate); p.seekTo(0); p.play();
    return {stop: (ms = 200) => fade(p, o.vol ?? 1, 0, ms, () => p.pause())};
  } catch { return NONE; }
}
let cur: {p: AudioPlayer; n: string; v: number} | null = null;
/* a background loop: rain, hum or waves */
export function loop(n: SharedSound | null, vol = 0.8) {
  if (cur) { const c = cur; cur = null; fade(c.p, c.v, 0, 900, () => { c.p.pause(); c.p.remove(); }); }
  if (!n || !useApp.getState().soundOn) return;
  const p = createAudioPlayer(FILES[n]); p.loop = true; p.volume = 0; p.play(); cur = {p, n, v: vol}; fade(p, 0, vol, 1200);
}
export const looping = () => cur?.n ?? null;
export function unlock() {}
