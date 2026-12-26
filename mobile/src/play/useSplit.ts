import {useEffect, useRef, useState} from 'react';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';

export type SplitP = {t: string; n: number; w: number; add: (n: number) => void; undo: (n: number) => void};
export const HOLD = 6000; /* how long the way back stays open */
/* how many you have just added. The way back closes by itself after six seconds */
export function useSplit({n, add, undo}: SplitP) {
  const [k, set] = useState(0), tm = useRef<any>(0), wait = (q: number) => { clearTimeout(tm.current); set(q); if (q) tm.current = setTimeout(() => set(0), HOLD); };
  useEffect(() => () => clearTimeout(tm.current), []);
  return {k, plus: () => { add(n); wait(k + 1); }, minus: () => { if (!k) return; undo(n); play('pluck', {rate: 0.75, vol: 0.5}); hx.tap(); wait(k - 1); }};
}
