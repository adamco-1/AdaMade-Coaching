import React, {useEffect, useMemo, useRef} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import Animated, {useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming} from 'react-native-reanimated';
import Svg, {Path} from 'react-native-svg';
import {C, EASE, SPRING} from '../theme';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {squircle} from '../lib/squircle';
import {Icon} from './Icon';
import {Sq, Txt, WEB, useCalm} from './kit';

/* One answer of the survey. It sinks under the finger. When you let go, light runs out from the place you touched and fills the box,
   the icon wakes up, the tick draws itself, and the other answers step back. */
const AP = Animated.createAnimatedComponent(Path);
export const CHOICE = 640; /* the time from the touch to the next question */
type P = {t: string; b: string; ic: string; on: boolean; dim: boolean; n: number; w: number; z: number; r: number; pad: number; tile: number; sm: boolean; onPick: () => void};
export function Choice({t, b, ic, on, dim, n, w, z, r, pad, tile, sm, onPick}: P) {
  const calm = useCalm(), press = useSharedValue(0), fill = useSharedValue(on ? 1 : 0), lit = useSharedValue(on ? 1 : 0), pop = useSharedValue(0), tick = useSharedValue(on ? 1 : 0), back = useSharedValue(0), x = useSharedValue(pad + tile / 2), y = useSharedValue(z / 2), was = useRef(on), clip = useMemo(() => squircle(w, z, r), [w, z, r]);
  const wake = () => { if (calm) { fill.value = lit.value = tick.value = withTiming(1, {duration: 160}); return; }
    fill.value = 0; fill.value = withTiming(1, {duration: 520, easing: EASE}); lit.value = withTiming(1, {duration: 220}); tick.value = 0; tick.value = withDelay(130, withTiming(1, {duration: 260, easing: EASE})); pop.value = withSequence(withTiming(1, {duration: 110, easing: EASE}), withSpring(0, SPRING.joy)); };
  useEffect(() => { if (was.current && !on) { fill.value = withTiming(0, {duration: 220}); lit.value = withTiming(0, {duration: 200}); tick.value = withTiming(0, {duration: 120}); } was.current = on; }, [on]);
  useEffect(() => { back.value = withTiming(dim ? 1 : 0, {duration: 280, easing: EASE}); }, [dim]);
  const down = (e: any) => { const q = e?.nativeEvent || {}, k = q.locationX === undefined && q.offsetX === undefined; x.value = k ? pad + tile / 2 : Math.max(0, Math.min(w, q.locationX ?? q.offsetX)); y.value = k ? z / 2 : Math.max(0, Math.min(z, q.locationY ?? q.offsetY)); press.value = withTiming(1, {duration: calm ? 1 : 30}); if (!WEB) hx.firm(); };
  const pick = () => { if (dim) return; if (WEB) hx.firm(); play('tick', {rate: 0.9 + n * 0.08}); wake(); if (!calm) setTimeout(() => play('pop1', {vol: 0.35, rate: 1.1 + n * 0.06}), 130); onPick(); };
  const R = Math.hypot(w, z), box = useAnimatedStyle(() => ({opacity: 1 - back.value * 0.55, transform: [{scale: 1 - press.value * 0.035 - back.value * 0.02}]})), pool = useAnimatedStyle(() => ({opacity: Math.min(1, fill.value * 3), transform: [{translateX: x.value - R}, {translateY: y.value - R}, {scale: 0.02 + 0.98 * fill.value}]})), ring = useAnimatedStyle(() => ({opacity: lit.value})), off = useAnimatedStyle(() => ({opacity: 1 - lit.value})), icon = useAnimatedStyle(() => ({transform: [{scale: 1 + pop.value * 0.14}, {rotate: `${pop.value * -7}deg`}]})), disc = useAnimatedStyle(() => ({opacity: Math.min(1, tick.value * 3), transform: [{scale: 0.5 + 0.5 * Math.min(1, tick.value * 1.6) + pop.value * 0.1}]})), line = useAnimatedProps(() => ({strokeDashoffset: 24 * (1 - tick.value)}));
  const S = StyleSheet.absoluteFill, mid = {alignItems: 'center', justifyContent: 'center'} as const;
  return <Pressable {...(WEB ? {delayPressIn: 0} : null) as any} accessibilityRole="button" accessibilityLabel={`${t}. ${b}`} accessibilityState={{selected: on}} onPressIn={down} onPressOut={() => { press.value = calm ? withTiming(0, {duration: 1}) : withSpring(0, SPRING.joy); }} onPress={pick}>
    <Animated.View style={[{height: z}, box]}>
      <Sq r={r} fill="rgba(26,18,32,.78)" stroke="rgba(255,232,224,.09)" style={S}>{null}</Sq>
      <View style={[S, {overflow: 'hidden', borderRadius: r, pointerEvents: 'none'}, WEB && ({clipPath: `path("${clip}")`, borderRadius: 0} as any)]}><Animated.View style={[{position: 'absolute', left: 0, top: 0, width: R * 2, height: R * 2, borderRadius: R, backgroundColor: 'rgba(255,224,205,.17)'}, pool]} /></View>
      <Animated.View style={[S, {pointerEvents: 'none'}, ring]}><Sq r={r} fill="transparent" stroke={C.btn} sw={2} style={S}>{null}</Sq></Animated.View>
      <View style={[S, {paddingLeft: pad, paddingRight: w < 300 ? 12 : 20, flexDirection: 'row', alignItems: 'center', gap: w < 300 ? 12 : 16, pointerEvents: 'none'}]}>
        <Animated.View style={[{width: tile, height: tile}, icon]}><Animated.View style={[S, mid, off]}><Sq r={tile * 0.24} fill="rgba(255,211,180,.1)" style={[S, mid]}><Icon n={ic} s={Math.round(tile * 0.6)} c="#FFD3B4" tint={0.16} w={1.7} /></Sq></Animated.View><Animated.View style={[S, ring]}><Sq r={tile * 0.24} fill={C.btn} style={[S, mid]}><Icon n={ic} s={Math.round(tile * 0.6)} c={C.night} tint={0.3} w={1.7} /></Sq></Animated.View></Animated.View>
        <View style={{flex: 1}}><Txt v="h3" size={w < 300 ? 17 : sm ? 19 : 21}>{t}</Txt><Txt v="small" size={w < 300 ? 13 : sm ? 14 : 15} c={C.soft} style={{marginTop: 2}}>{b}</Txt></View>
        <Animated.View style={[{width: 28, height: 28, borderRadius: 28, backgroundColor: C.btn}, mid, disc]}><Svg width={17} height={17} viewBox="0 0 24 24"><AP d="M5 12.700l4.600 4.500L19.200 7.400" stroke={C.night} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray="24 24" animatedProps={line} /></Svg></Animated.View>
      </View></Animated.View></Pressable>;
}
