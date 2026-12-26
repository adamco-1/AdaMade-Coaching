import React, {memo, useEffect, useMemo, useRef} from 'react';
import {NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, View} from 'react-native';
import {C} from '../theme';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {Txt} from './kit';

export type RulerP = {side: 'left' | 'right'; w: number; h: number; cy: number; value: number; onChange: (v: number) => void; min: number; max: number; step: number; big: number; label: string; say: (v: number) => string; from?: number /* a record starts here */; last?: number /* what you did last time */; onType?: () => void /* the number itself was tapped */};
/* A ruler that stands on the edge of the screen (iPhone and Android). Push it up for more, down for less. The browser draws its own (Ruler.web.tsx). */
const PX = 14;
export const Ruler = memo(function Ruler({side, w, h, cy, value, onChange, min, max, step, big, label, say, from, last, onType}: RulerP) {
  const n = Math.round((max - min) / step), at = (v: number) => (v - min) / step, ref = useRef<any>(null), cur = useRef(Math.round(at(value))), mine = useRef(value), quiet = useRef(true);
  const go = (v: number, animated: boolean) => ref.current?.scrollTo({y: at(v) * PX, animated});
  useEffect(() => { const t = setTimeout(() => { go(value, false); setTimeout(() => (quiet.current = false), 120); }, 0); return () => clearTimeout(t); }, []);
  useEffect(() => { if (value === mine.current) return; mine.current = value; quiet.current = true; cur.current = Math.round(at(value)); go(value, true); const t = setTimeout(() => (quiet.current = false), 420); return () => clearTimeout(t); }, [value]);
  const move = (e: NativeSyntheticEvent<NativeScrollEvent>) => { if (quiet.current) return; const i = Math.max(0, Math.min(n, Math.round(e.nativeEvent.contentOffset.y / PX))); if (i === cur.current) return; cur.current = i; const v = +(min + i * step).toFixed(2); mine.current = v; hx.tick(); play('tick', {rate: Math.round(v / step) % big ? 1 : 0.75, vol: 0.7}); onChange(v); };
  const ticks = useMemo(() => Array.from({length: n + 1}, (_, i) => { const v = +(min + i * step).toFixed(2), m = Math.round(v / step) % big === 0, gold = from !== undefined && v >= from; return <View key={i} style={{height: PX, flexDirection: side === 'left' ? 'row' : 'row-reverse', alignItems: 'center', gap: 8}}><View style={{width: m ? 26 : 14, height: 2, borderRadius: 2, backgroundColor: last === v ? C.lamp : gold ? C.gold : m ? C.faint : C.ghost}} />{m && <Txt v="small" size={13} c={gold ? C.gold : C.faint}>{v}</Txt>}</View>; }), [n, from, last, side]);
  return <View style={{width: w, height: h}} accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{text: say(value)}} accessibilityActions={[{name: 'increment'}, {name: 'decrement'}]} onAccessibilityAction={e => onChange(Math.max(min, Math.min(max, +(value + (e.nativeEvent.actionName === 'increment' ? step : -step)).toFixed(2))))}>
    <ScrollView ref={ref} showsVerticalScrollIndicator={false} snapToInterval={PX} decelerationRate="fast" scrollEventThrottle={16} onScroll={move} contentContainerStyle={{paddingTop: cy - PX / 2, paddingBottom: h - cy - PX / 2}}>{ticks}</ScrollView>
    {onType && <Pressable onPress={onType} accessibilityLabel={`Type the ${label.toLowerCase()}`} style={{position: 'absolute', top: cy - 36, height: 72, [side]: 70, [side === 'left' ? 'right' : 'left']: 0}} />}</View>;
});
