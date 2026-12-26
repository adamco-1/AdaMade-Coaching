import React, {useEffect} from 'react';
import {StyleSheet, View} from 'react-native';
import Animated, {SharedValue, useAnimatedProps, useSharedValue, withDelay, withTiming} from 'react-native-reanimated';
import Svg, {Circle, Defs, LinearGradient, Stop} from 'react-native-svg';
import {EASE, GRAD} from '../theme';
import {useUid} from './kit';

const AC = Animated.createAnimatedComponent(Circle);
/* smooth progress ring */
export function Ring({size, v, sw = 12, colors = GRAD as readonly string[], track = 'rgba(255,232,224,.12)', d = 0, from = 0, sweep = 360, children, ms = 1300}: {size: number; v: number; sw?: number; colors?: readonly string[]; track?: string; d?: number; from?: number; sweep?: number; children?: React.ReactNode; ms?: number}) {
  const r = (size - sw) / 2, L = 2 * Math.PI * r, arc = (L * sweep) / 360, p = useSharedValue(from), id = useUid(), rot = sweep === 360 ? -90 : 90 + (360 - sweep) / 2;
  useEffect(() => { p.value = withDelay(d, withTiming(Math.max(0, Math.min(1, v)), {duration: ms, easing: EASE})); }, [v]);
  const ap = useAnimatedProps(() => ({strokeDashoffset: L - arc * p.value, strokeOpacity: p.value < 0.004 ? 0 : 1}));
  return (
    <View style={{width: size, height: size, alignItems: 'center', justifyContent: 'center'}}>
      <Svg width={size} height={size} style={[StyleSheet.absoluteFill, {transform: [{rotate: rot + 'deg'}]}]}>
        <Defs><LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">{colors.map((c, i) => <Stop key={i} offset={i / Math.max(1, colors.length - 1)} stopColor={c} />)}</LinearGradient></Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={sw} strokeLinecap="round" strokeDasharray={`${arc} ${L}`} />
        <AC cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={sw} strokeLinecap="round" strokeDasharray={`${L} ${L}`} animatedProps={ap} />
      </Svg>
      {children}
    </View>
  );
}
/* radial ticks: pale all round, lit up to the value */
export function Ticks({size, n = 72, len = 12, v, sv, color = '#fff', sweep = 360, w = 2, d = 0, dimmed = 0.2}: {size: number; n?: number; len?: number; v?: number; sv?: SharedValue<number>; color?: string; sweep?: number; w?: number; d?: number; dimmed?: number}) {
  const r = (size - len) / 2, L = 2 * Math.PI * r, arc = (L * sweep) / 360, step = sweep === 360 ? arc / n : (arc - w) / (n - 1), own = useSharedValue(0), p = sv || own, rot = sweep === 360 ? -90 : 90 + (360 - sweep) / 2;
  useEffect(() => { if (v !== undefined) own.value = withDelay(d, withTiming(v, {duration: 1100, easing: EASE})); }, [v]);
  const all = Array.from({length: n}, () => `${w} ${(step - w).toFixed(3)}`).join(' ') + (sweep === 360 ? '' : ` 0 ${L}`);
  const ap = useAnimatedProps(() => { const k = Math.round(Math.max(0, Math.min(1, p.value)) * n); let s = ''; for (let i = 0; i < k; i++) s += (i ? ' ' : '') + w + ' ' + (step - w).toFixed(3); return {strokeDasharray: k ? s + ' 0 ' + Math.ceil(L + 10) : '0 ' + Math.ceil(L + 10)} as any; });
  return (
    <Svg width={size} height={size} style={{transform: [{rotate: rot + 'deg'}]}}>
      <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeOpacity={dimmed} strokeWidth={len} strokeDasharray={all} />
      <AC cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={len} animatedProps={ap} />
    </Svg>
  );
}
