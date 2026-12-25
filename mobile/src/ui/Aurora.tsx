import React, {memo, useEffect, useMemo} from 'react';
import {StyleSheet, View} from 'react-native';
import Animated, {cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming} from 'react-native-reanimated';
import Svg, {Defs, Ellipse, Path, RadialGradient, Stop} from 'react-native-svg';
import {C, EASE_IO} from '../theme';
import {useCalm, useFrame, useUid} from './kit';

export type Hue = 'violet' | 'aqua' | 'peach' | 'gold' | 'night' | 'frost';
const HUES: Record<Hue, [string, string, string]> = {
  violet: ['#7A5CFF', '#4B35D6', '#B79CFF'],
  aqua: ['#1FA3B5', '#5140DE', '#3FD0D4'],
  peach: ['#D9739F', '#6A4BE8', '#F2B5D4'],
  gold: ['#E79A6B', '#A9539B', '#FFE3A3'],
  night: ['#33279A', '#1E3F86', '#5C67FF'],
  frost: ['#5C8BFF', '#4A3FD0', '#CDEBFF'],
};
const Layer = memo(function Layer({hue, on, w, h}: {hue: Hue; on: boolean; w: number; h: number}) {
  const id = useUid(), o = useSharedValue(on ? 1 : 0), [a, b, c] = HUES[hue];
  useEffect(() => { o.value = withTiming(on ? 1 : 0, {duration: 1400, easing: EASE_IO}); }, [on]);
  const st = useAnimatedStyle(() => ({opacity: o.value}));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, st]}>
      <Svg width={w} height={h}>
        <Defs>{[a, b, c].map((k, i) => <RadialGradient key={i} id={id + i} cx=".5" cy=".5" r=".5"><Stop offset="0" stopColor={k} stopOpacity={[0.95, 0.9, 0.75][i]} /><Stop offset=".5" stopColor={k} stopOpacity={[0.42, 0.4, 0.3][i]} /><Stop offset="1" stopColor={k} stopOpacity="0" /></RadialGradient>)}</Defs>
        <Ellipse cx={w * 0.78} cy={h * 0.02} rx={w * 0.85} ry={h * 0.74} fill={`url(#${id}1)`} />
        <Ellipse cx={w * 0.2} cy={h * 0.0} rx={w * 0.8} ry={h * 0.78} fill={`url(#${id}0)`} />
        <Ellipse cx={w * 0.55} cy={-h * 0.08} rx={w * 0.55} ry={h * 0.42} fill={`url(#${id}2)`} />
      </Svg>
    </Animated.View>
  );
});
/* A light that breathes at the top of the screen and dissolves into halftone dots. */
export const Aurora = memo(function Aurora({hue = 'violet', h = 430, dim = 1}: {hue?: Hue; h?: number; dim?: number}) {
  const {w} = useFrame(), calm = useCalm(), p = useSharedValue(0);
  useEffect(() => { if (!calm) p.value = withRepeat(withTiming(1, {duration: 7000, easing: EASE_IO}), -1, true); return () => cancelAnimation(p); }, [calm]);
  const st = useAnimatedStyle(() => ({transform: [{translateY: p.value * 14}, {scaleX: 1.04 + p.value * 0.1}, {scaleY: 1 + p.value * 0.13}, {rotate: `${(p.value - 0.5) * 3}deg`}], opacity: 0.86 + p.value * 0.14}));
  const rows = useMemo(() => { const g = 8, out: {d: string; r: number}[] = []; for (let y = 0, k = 0; y < h * 1.1; y += g * 0.866, k++) { const u = y / h, r = u < 0.12 ? 0 : Math.min(9.6, (u - 0.12) * 12.8); if (r < 0.5) continue; out.push({r, d: `M${k % 2 ? 0 : g / 2} ${y.toFixed(1)}h0` + `m${g} 0h0`.repeat(Math.ceil(w / g))}); } return out; }, [w, h]);
  return (
    <View style={{position: 'absolute', top: 0, left: 0, right: 0, height: h * 1.1, overflow: 'hidden', pointerEvents: 'none', opacity: dim}}>
      <Animated.View style={[{position: 'absolute', left: 0, top: -24, width: w, height: h}, st]}>{(Object.keys(HUES) as Hue[]).map(k => <Lazy key={k} hue={k} on={k === hue} w={w} h={h} />)}</Animated.View>
      <Svg width={w} height={h * 1.1} style={StyleSheet.absoluteFill}>{rows.map((r, i) => <Path key={i} d={r.d} stroke={C.bg} strokeWidth={r.r} strokeLinecap="round" />)}</Svg>
    </View>
  );
});
function Lazy(p: {hue: Hue; on: boolean; w: number; h: number}) { const [was, set] = React.useState(p.on); useEffect(() => { if (p.on) set(true); }, [p.on]); return was || p.on ? <Layer {...p} /> : null; }
