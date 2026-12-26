import React, {memo, useEffect, useMemo, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import Animated, {SharedValue, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming} from 'react-native-reanimated';
import Svg, {Defs, Ellipse, LinearGradient, Path, RadialGradient, Stop} from 'react-native-svg';
import {C, EASE_IO, LIGHTS, MEAN, Ramp, Tone} from '../theme';
import {useApp} from '../lib/store';
import {useCalm, useFrame, useUid} from './kit';

export type From = 'top' | 'bottom' | 'full';
export const rampOf = (t: Tone, mine: keyof typeof LIGHTS): Ramp => (t === 'todo' ? LIGHTS[mine].ramp : t in MEAN ? MEAN[t as 'done'] : LIGHTS[t as 'dusk'].ramp);
const Pool = memo(function Pool({ramp: r, on, w, h, from}: {ramp: Ramp; on: boolean; w: number; h: number; from: From}) {
  const id = useUid(), o = useSharedValue(0); useEffect(() => { o.value = withTiming(on ? 1 : 0, {duration: 1100, easing: EASE_IO}); }, [on]);
  const st = useAnimatedStyle(() => ({opacity: o.value})), y = from === 'bottom' ? h : 0, s = from === 'bottom' ? -1 : 1;
  return <Animated.View style={[StyleSheet.absoluteFill, st]}><Svg width={w} height={h}>
    <Defs><RadialGradient id={id} cx=".5" cy=".5" r=".5"><Stop offset="0" stopColor={r[4]} /><Stop offset=".22" stopColor={r[3]} /><Stop offset=".52" stopColor={r[2]} stopOpacity=".92" /><Stop offset=".8" stopColor={r[1]} stopOpacity=".7" /><Stop offset="1" stopColor={r[0]} stopOpacity="0" /></RadialGradient>
      <RadialGradient id={id + 'b'} cx=".5" cy=".5" r=".5"><Stop offset="0" stopColor={r[3]} stopOpacity=".8" /><Stop offset=".5" stopColor={r[2]} stopOpacity=".45" /><Stop offset="1" stopColor={r[1]} stopOpacity="0" /></RadialGradient></Defs>
    {from === 'full' && <Path d={`M0 0H${w}V${h}H0Z`} fill={r[2]} />}
    <Ellipse cx={w * 0.86} cy={y - s * h * 0.04} rx={w * 0.7} ry={h * 0.6} fill={`url(#${id}b)`} /><Ellipse cx={w * 0.12} cy={y - s * h * 0.06} rx={w * 0.7} ry={h * 0.5} fill={`url(#${id}b)`} />
    <Ellipse cx={w * 0.5} cy={y - s * h * 0.2} rx={w * 0.98} ry={h * (from === 'full' ? 1.2 : 0.96)} fill={`url(#${id})`} />
  </Svg></Animated.View>;
});
/* One pool of light, native: soft ellipses that swell at breathing pace, four in and six out. */
export const Light = memo(function Light({tone = 'todo', h, from = 'top', power = 1, sv}: {tone?: Tone; h?: number; from?: From; power?: number; sv?: SharedValue<number>; quick?: boolean}) {
  const f = useFrame(), H = h || f.h * 0.6, w = f.w, calm = useCalm(), mine = useApp(s => s.light), key = `${tone === 'todo' ? mine : tone}/${from}`, [keys, setKeys] = useState([key]), b = useSharedValue(0), p = useSharedValue(0);
  useEffect(() => { setKeys(k => (k[k.length - 1] === key ? k : [...k.filter(q => q !== key).slice(-1), key])); }, [key]);
  useEffect(() => { p.value = withTiming(power, {duration: 900, easing: EASE_IO}); }, [power]);
  useEffect(() => { if (!calm && !sv) b.value = withRepeat(withSequence(withTiming(1, {duration: 4000, easing: EASE_IO}), withTiming(0, {duration: 6000, easing: EASE_IO})), -1); return () => cancelAnimation(b); }, [calm, !!sv]);
  const st = useAnimatedStyle(() => { const v = sv ? sv.value : b.value, k = sv ? 0.8 + v * 0.36 : 0.97 + v * 0.09; return {opacity: p.value * (0.9 + v * 0.1), transform: [{translateY: from === 'top' ? (k - 1) * H * 0.4 : from === 'bottom' ? (1 - k) * H * 0.4 : 0}, {scaleX: 1.06 + v * 0.06}, {scaleY: k}]}; });
  const rows = useMemo(() => { const g = 5, out: {d: string; o: number}[] = []; for (let y = 0; y < H; y += g) { const u = y / H, o = from === 'top' ? (u - 0.12) / 0.6 : from === 'bottom' ? (0.88 - u) / 0.6 : 0.35; if (o > 0.04) out.push({o: Math.min(1, o) * 0.55, d: `M${g / 2} ${y + g / 2}h0` + `m${g} 0h0`.repeat(Math.ceil(w / g))}); } return out; }, [w, H, from]);
  return <View style={{position: 'absolute', top: 0, left: 0, right: 0, height: H, overflow: 'hidden', pointerEvents: 'none'}}>
    <Animated.View style={[StyleSheet.absoluteFill, st]}>{keys.map(k => { const [t, fr] = k.split('/') as [Tone, From]; return <Pool key={k} ramp={rampOf(t, mine)} on={k === key} w={w} h={H} from={fr} />; })}</Animated.View>
    <Svg width={w} height={H} style={StyleSheet.absoluteFill}>{rows.map((r, i) => <Path key={i} d={r.d} stroke={C.bg} strokeOpacity={r.o} strokeWidth="2.4" strokeLinecap="round" />)}{from === 'full' && <><Defs><LinearGradient id="lfoot" x1="0" y1="0" x2="0" y2="1"><Stop offset=".54" stopColor="#0C0813" stopOpacity="0" /><Stop offset="1" stopColor="#0C0813" stopOpacity=".42" /></LinearGradient></Defs><Path d={`M0 0H${w}V${H}H0Z`} fill="url(#lfoot)" /></>}</Svg>
  </View>;
});
