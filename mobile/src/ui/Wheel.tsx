import React, {memo, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, View} from 'react-native';
import {C, F} from '../theme';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {Txt, WEB} from './kit';

const IH = 62;
/* A number wheel. Each step ticks under the thumb, and a gold tag marks where a record starts. */
export const Wheel = memo(function Wheel({value, onChange, min, max, step, unit, prFrom, width = 150, rows = 3, label}: {value: number; onChange: (v: number) => void; min: number; max: number; step: number; unit: string; prFrom?: number; width?: number; rows?: 3 | 5; label: string}) {
  const vals = useMemo(() => Array.from({length: Math.round((max - min) / step) + 1}, (_, i) => +(min + i * step).toFixed(2)), [min, max, step]);
  const at = (v: number) => Math.max(0, Math.min(vals.length - 1, Math.round((v - min) / step)));
  const [i, setI] = useState(at(value)), cur = useRef(i), ref = useRef<any>(null), mine = useRef(value), quiet = useRef(true), t = useRef<any>(0);
  /* only the rows around the thumb exist; the rest is empty height */
  const chunk = Math.floor(i / 10) * 10, a = Math.max(0, chunk - 20), z = Math.min(vals.length, chunk + 30);
  const H = IH * rows, padY = (H - IH) / 2;
  const jump = useCallback((k: number, animated: boolean) => ref.current?.scrollTo({y: k * IH, animated}), []);
  useEffect(() => { const id = setTimeout(() => { jump(cur.current, false); setTimeout(() => (quiet.current = false), 120); }, 0); return () => clearTimeout(id); }, []);
  useEffect(() => { if (value !== mine.current) { mine.current = value; const k = at(value); quiet.current = true; cur.current = k; setI(k); jump(k, false); setTimeout(() => (quiet.current = false), 120); } }, [value, vals]);
  const settle = () => { const v = vals[cur.current]; if (v !== mine.current) { mine.current = v; onChange(v); } };
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (quiet.current) return;
    const k = Math.max(0, Math.min(vals.length - 1, Math.round(e.nativeEvent.contentOffset.y / IH)));
    if (k !== cur.current) { cur.current = k; setI(k); hx.tick(); play('tick', {rate: 0.94 + (k % 7) * 0.02, vol: 0.8}); }
    clearTimeout(t.current); t.current = setTimeout(settle, 110);
  };
  return (
    <View style={{width, height: H}} accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{text: `${vals[i]} ${unit}`}} accessibilityActions={[{name: 'increment'}, {name: 'decrement'}]} onAccessibilityAction={e => { const k = Math.max(0, Math.min(vals.length - 1, cur.current + (e.nativeEvent.actionName === 'increment' ? 1 : -1))); jump(k, true); }}>
      <ScrollView ref={ref} showsVerticalScrollIndicator={false} snapToInterval={IH} decelerationRate="fast" scrollEventThrottle={16} onScroll={onScroll} onMomentumScrollEnd={settle} nestedScrollEnabled
        style={[{height: H}, WEB && ({scrollSnapType: 'y mandatory', overscrollBehavior: 'contain', maskImage: 'linear-gradient(transparent,#000 34%,#000 66%,transparent)', WebkitMaskImage: 'linear-gradient(transparent,#000 34%,#000 66%,transparent)', scrollbarWidth: 'none'} as any)]} contentContainerStyle={{paddingVertical: padY}}>
        <View style={{height: a * IH}} />
        {vals.slice(a, z).map((v, q) => <Item key={v} v={v} near={Math.min(3, Math.abs(a + q - i))} pr={prFrom !== undefined && v >= prFrom} unit={unit} at={a + q} go={jump} />)}
        <View style={{height: (vals.length - z) * IH}} />
      </ScrollView>
    </View>
  );
});
const Item = memo(function Item({v, near, pr, unit, at, go}: {v: number; near: number; pr: boolean; unit: string; at: number; go: (k: number, a: boolean) => void}) {
  const on = near === 0, big = String(v).length > 4;
  return (
    <Pressable onPress={() => go(at, true)} tabIndex={-1} accessibilityElementsHidden style={[{height: IH, flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}, WEB && ({scrollSnapAlign: 'center', outlineStyle: 'none'} as any)]}>
      <View style={{flexDirection: 'row', alignItems: 'baseline', opacity: [1, 0.34, 0.12, 0][near], transform: [{scale: on ? 1 : 0.62}]}}>
        <Txt v="num" size={big ? 50 : 58} c={on && pr ? C.gold : C.ink} style={{lineHeight: IH}}>{v}</Txt>
        <Txt v="label" size={16} c={C.faint} style={{marginLeft: 5, fontFamily: F.semi, opacity: on ? 1 : 0}}>{unit}</Txt>
      </View>
      {pr && near < 2 && <View style={{position: 'absolute', right: 2, top: on ? 4 : 18, height: 22, paddingHorizontal: 8, borderRadius: 99, backgroundColor: on ? C.gold : 'rgba(255,227,163,.18)', justifyContent: 'center'}}><Txt v="tiny" size={11} c={on ? '#4A2E00' : C.gold}>PR</Txt></View>}
    </Pressable>
  );
});
