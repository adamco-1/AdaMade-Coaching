import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {SharedValue, cancelAnimation, runOnJS, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming} from 'react-native-reanimated';
import Svg, {Circle, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop} from 'react-native-svg';
import {C, EASE, EASE_IO, F, GRAD, SPRING} from '../theme';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {Icon} from './Icon';
import {Press, Row, Txt, WEB, useCalm, useUid} from './kit';

/* ---------- the reward: a soap bubble ---------- */
export function BubbleArt({size = 120, k = 0, wob, still}: {size?: number; k?: number; wob?: SharedValue<number>; still?: boolean}) {
  const id = useUid(), calm = useCalm(), f = useSharedValue(0);
  useEffect(() => { if (!calm && !still) f.value = withRepeat(withSequence(withTiming(1, {duration: 2300, easing: EASE_IO}), withTiming(0, {duration: 2300, easing: EASE_IO})), -1); return () => cancelAnimation(f); }, [calm, still]);
  const st = useAnimatedStyle(() => { const w = wob ? wob.value : 0; return {transform: [{translateY: -f.value * size * 0.035}, {rotate: `${(f.value - 0.5) * 7}deg`}, {scaleX: 1 + f.value * 0.022 + w * 0.13}, {scaleY: 1.022 - f.value * 0.022 - w * 0.1}]}; });
  const rim = [['#B79CFF', '#3FD0D4', '#F2B5D4'], ['#3FD0D4', '#8FE3CF', '#B79CFF'], ['#F2B5D4', '#FFC2A8', '#B79CFF'], ['#FFE3A3', '#F2B5D4', '#3FD0D4']][Math.min(3, k)];
  return (
    <Animated.View style={[{width: size, height: size}, st]}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
        <Defs>
          <RadialGradient id={id + 'a'} cx=".5" cy=".5" r=".5"><Stop offset=".55" stopColor={rim[0]} stopOpacity=".05" /><Stop offset=".82" stopColor={rim[1]} stopOpacity=".3" /><Stop offset=".97" stopColor={rim[2]} stopOpacity=".85" /><Stop offset="1" stopColor="#fff" stopOpacity=".9" /></RadialGradient>
          <RadialGradient id={id + 'b'} cx=".7" cy=".78" r=".45"><Stop offset="0" stopColor={rim[2]} stopOpacity=".55" /><Stop offset="1" stopColor={rim[2]} stopOpacity="0" /></RadialGradient>
          <RadialGradient id={id + 'c'} cx=".25" cy=".28" r=".5"><Stop offset="0" stopColor={rim[1]} stopOpacity=".6" /><Stop offset="1" stopColor={rim[1]} stopOpacity="0" /></RadialGradient>
          <RadialGradient id={id + 'h'} cx=".5" cy=".5" r=".5"><Stop offset="0" stopColor={rim[0]} stopOpacity=".5" /><Stop offset="1" stopColor={rim[0]} stopOpacity="0" /></RadialGradient>
        </Defs>
        <Circle cx="50" cy="50" r="74" fill={`url(#${id}h)`} /><Circle cx="50" cy="50" r="44" fill={`url(#${id}b)`} /><Circle cx="50" cy="50" r="44" fill={`url(#${id}c)`} /><Circle cx="50" cy="50" r="44" fill={`url(#${id}a)`} />
        <Path d="M20 42A32 32 0 0 1 40 20" stroke="#fff" strokeWidth="4.500" strokeLinecap="round" fill="none" opacity=".9" /><Circle cx="47" cy="17.500" r="2.400" fill="#fff" opacity=".9" /><Path d="M78 66a32 32 0 0 1-12 12" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" fill="none" opacity=".45" />
      </Svg>
    </Animated.View>
  );
}

/* ---------- slider ---------- */
/* steps from 0 to n-1, with a tick at every step */
export function StepSlider({n, value, onChange, width, colors = GRAD as readonly string[], label, height = 76}: {n: number; value: number; onChange: (v: number) => void; width: number; colors?: readonly string[]; label: string; height?: number}) {
  const id = useUid(), kn = height - 12, span = width - kn - 12, x = useSharedValue((value / (n - 1)) * span), cur = useRef(value), st0 = useSharedValue(0), grab = useSharedValue(0);
  const step = (v: number) => { if (v !== cur.current) { cur.current = v; hx.tick(); play('tick', {rate: 0.8 + (v / (n - 1)) * 0.5}); onChange(v); } };
  useEffect(() => { if (value !== cur.current) { cur.current = value; } x.value = withSpring((value / (n - 1)) * span, SPRING.settle); }, [value, span]);
  const g = Gesture.Pan().minDistance(0).onBegin(e => { st0.value = Math.max(0, Math.min(span, e.x - kn / 2 - 6)); grab.value = withSpring(1, SPRING.press); x.value = withSpring(st0.value, SPRING.press); runOnJS(step)(Math.round((st0.value / span) * (n - 1))); })
    .onUpdate(e => { x.value = Math.max(0, Math.min(span, st0.value + e.translationX)); runOnJS(step)(Math.round((x.value / span) * (n - 1))); })
    .onFinalize(() => { grab.value = withSpring(0, SPRING.press); x.value = withSpring((Math.round((x.value / span) * (n - 1)) / (n - 1)) * span, SPRING.settle); });
  const knob = useAnimatedStyle(() => ({transform: [{translateX: x.value}, {scale: 1 + grab.value * 0.06}]})), fillS = useAnimatedStyle(() => ({width: x.value + kn + 12}));
  return (
    <GestureDetector gesture={g}>
      <View accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{min: 0, max: n - 1, now: value}} accessibilityActions={[{name: 'increment'}, {name: 'decrement'}]} onAccessibilityAction={e => step(Math.max(0, Math.min(n - 1, cur.current + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}
        style={[{width, height, borderRadius: 999, backgroundColor: 'rgba(255,255,255,.09)', overflow: 'hidden'}, WEB && ({touchAction: 'none', cursor: 'grab', userSelect: 'none'} as any)]}>
        <Animated.View style={[{position: 'absolute', left: 0, top: 0, bottom: 0, overflow: 'hidden', borderRadius: 999}, fillS]}><Svg width={width} height={height}><Defs><LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">{colors.map((c, i) => <Stop key={i} offset={i / (colors.length - 1)} stopColor={c} />)}</LinearGradient></Defs><Rect width={width} height={height} fill={`url(#${id})`} /></Svg></Animated.View>
        <Row style={{position: 'absolute', left: 6 + kn / 2, right: 6 + kn / 2, top: 0, bottom: 0, justifyContent: 'space-between'}}>{Array.from({length: n}, (_, i) => <View key={i} style={{width: 6, height: 6, borderRadius: 6, marginHorizontal: -3, backgroundColor: 'rgba(255,255,255,.5)'}} />)}</Row>
        <Animated.View style={[{position: 'absolute', left: 6, top: 6, width: kn, height: kn, borderRadius: kn, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center'}, knob]}><Row style={{gap: 4}}>{[0, 1, 2].map(i => <View key={i} style={{width: 3, height: 18, borderRadius: 3, backgroundColor: '#C9BEEA'}} />)}</Row></Animated.View>
      </View>
    </GestureDetector>
  );
}

/* ---------- toggle ---------- */
export function Toggle({on, set, label}: {on: boolean; set: (v: boolean) => void; label: string}) {
  const p = useSharedValue(on ? 1 : 0); useEffect(() => { p.value = withSpring(on ? 1 : 0, SPRING.settle); }, [on]);
  const k = useAnimatedStyle(() => ({transform: [{translateX: p.value * 24}]})), a = useAnimatedStyle(() => ({opacity: Math.min(1, Math.max(0, p.value))}));
  return <Pressable accessibilityRole="switch" accessibilityState={{checked: on}} accessibilityLabel={label} hitSlop={8} style={{paddingVertical: 6, marginVertical: -6, paddingLeft: 12, marginLeft: -12}} onPress={() => { set(!on); setTimeout(() => { hx.tap(); play('tick'); }, 0); }}><View style={{width: 58, height: 34, borderRadius: 34, backgroundColor: 'rgba(255,255,255,.14)', padding: 3}}><Animated.View style={[StyleSheet.absoluteFill, {borderRadius: 34, backgroundColor: C.aqua}, a]} /><Animated.View style={[{width: 28, height: 28, borderRadius: 28, backgroundColor: '#fff'}, k]} /></View></Pressable>;
}
/* ---------- segmented choice ---------- */
export function Segs<T extends string>({value, set, items, style}: {value: T; set: (v: T) => void; items: [T, string][]; style?: any}) {
  const [w, setW] = useState(0), i = items.findIndex(q => q[0] === value), x = useSharedValue(0), one = (w - 8) / items.length;
  useEffect(() => { x.value = withSpring(i * one, SPRING.settle); }, [i, one]); const st = useAnimatedStyle(() => ({transform: [{translateX: x.value}]}));
  return <View onLayout={e => setW(e.nativeEvent.layout.width)} style={[{height: 48, borderRadius: 999, backgroundColor: 'rgba(255,255,255,.08)', padding: 4}, style]}>{w > 0 && <Animated.View style={[{position: 'absolute', left: 4, top: 4, height: 40, width: one, borderRadius: 999, backgroundColor: 'rgba(255,255,255,.16)'}, st]} />}<Row style={{flex: 1}}>{items.map(([k, l]) => <Pressable key={k} accessibilityRole="tab" accessibilityState={{selected: k === value}} style={{flex: 1, height: 40, alignItems: 'center', justifyContent: 'center'}} onPress={() => { hx.tick(); play('tick'); set(k); }}><Txt v="label" size={15} c={k === value ? C.ink : C.faint}>{l}</Txt></Pressable>)}</Row></View>;
}

/* ---------- waveform ---------- */
export function Wave({n = 34, h = 40, v, seed = 3, c = '#fff', w = 200}: {n?: number; h?: number; v: number; seed?: number; c?: string; w?: number}) {
  const bars = useMemo(() => Array.from({length: n}, (_, i) => 0.22 + 0.78 * Math.abs(Math.sin(i * 0.55 + seed) * Math.sin(i * 0.21 + seed * 2) * 0.8 + Math.sin(i * 1.7) * 0.2)), [n, seed]), g = w / n;
  return <Svg width={w} height={h}>{bars.map((b, i) => <Rect key={i} x={i * g + g * 0.2} y={(h - b * h) / 2} width={g * 0.55} height={b * h} rx={g * 0.28} fill={c} opacity={i / n < v ? 1 : 0.32} />)}</Svg>;
}

/* ---------- bars you can slide a thumb across ---------- */
export type BarD = {l: string; v: number; name: string};
export function BarChart({data, w, h = 170, color = C.aqua, onPick, fmt}: {data: BarD[]; w: number; h?: number; color?: string; onPick?: (i: number | null) => void; fmt: (v: number) => string}) {
  const mx = Math.max(1, ...data.map(d => d.v)), g = w / data.length, bw = Math.min(30, g * 0.62), [sel, setSel] = useState(data.length - 1), cur = useRef(-1);
  useEffect(() => { let l = data.length - 1; while (l > 0 && !data[l].v) l--; setSel(l); onPick?.(l); }, [data]);
  const pick = (x: number) => { const i = Math.max(0, Math.min(data.length - 1, Math.floor(x / g))); if (i !== cur.current) { cur.current = i; setSel(i); onPick?.(i); hx.tick(); play('tick', {rate: 0.8 + (data[i].v / mx) * 0.5}); } };
  const pan = Gesture.Pan().activeOffsetX([-6, 6]).onUpdate(e => runOnJS(pick)(e.x)), tap = Gesture.Tap().onEnd(e => runOnJS(pick)(e.x));
  return (
    <GestureDetector gesture={Gesture.Race(pan, tap)}>
      <View accessible accessibilityLabel={data.map(d => `${d.name}: ${fmt(d.v)}`).join(', ')} style={[{width: w, height: h + 26}, WEB && ({touchAction: 'pan-y', userSelect: 'none'} as any)]}>
        <Row style={{height: h, alignItems: 'flex-end'}}>{data.map((d, i) => <View key={i} style={{width: g, alignItems: 'center', justifyContent: 'flex-end', height: h}}><GrowBar h={d.v ? Math.max(10, (d.v / mx) * h) : 5} w={bw} d={i * 45} c={i === sel ? color : 'rgba(255,255,255,.16)'} /></View>)}</Row>
        <Row style={{height: 26, alignItems: 'flex-end'}}>{data.map((d, i) => <Txt key={i} v="tiny" center c={i === sel ? C.ink : C.faint} style={{width: g}}>{d.l}</Txt>)}</Row>
      </View>
    </GestureDetector>
  );
}
function GrowBar({h, w, d, c}: {h: number; w: number; d: number; c: string}) { const p = useSharedValue(4); useEffect(() => { p.value = withDelay(d, withTiming(h, {duration: 760, easing: EASE})); }, [h]); const st = useAnimatedStyle(() => ({height: p.value})); return <Animated.View style={[{width: w, borderRadius: w / 2.2, backgroundColor: c}, st]} />; }

/* ---------- a calm line ---------- */
const AP = Animated.createAnimatedComponent(Path);
export function LineChart({vals, w, h = 120, colors = [C.aqua, C.peach], min, max, dot = true}: {vals: number[]; w: number; h?: number; colors?: string[]; min?: number; max?: number; dot?: boolean}) {
  const id = useUid(), lo = min ?? Math.min(...vals), hi = max ?? Math.max(...vals), pd = 12, X = (i: number) => pd + (i / Math.max(1, vals.length - 1)) * (w - pd * 2), Y = (v: number) => pd + (1 - (v - lo) / (hi - lo || 1)) * (h - pd * 2);
  const d = useMemo(() => vals.map((v, i) => { if (!i) return `M${X(0).toFixed(1)} ${Y(v).toFixed(1)}`; const x0 = X(i - 1), x1 = X(i), m = (x0 + x1) / 2; return `C${m.toFixed(1)} ${Y(vals[i - 1]).toFixed(1)} ${m.toFixed(1)} ${Y(v).toFixed(1)} ${x1.toFixed(1)} ${Y(v).toFixed(1)}`; }).join(''), [vals, w, h, lo, hi]);
  const p = useSharedValue(0), L = w * 1.8; useEffect(() => { p.value = 0; p.value = withTiming(1, {duration: 1200, easing: EASE}); }, [vals.length]); const ap = useAnimatedProps(() => ({strokeDashoffset: L * (1 - p.value)})), ds = useAnimatedStyle(() => ({opacity: p.value > 0.8 ? 1 : 0, transform: [{scale: p.value}]}));
  const ex = X(vals.length - 1), ey = Y(vals[vals.length - 1]);
  return <View style={{width: w, height: h}}><Svg width={w} height={h}><Defs><LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">{colors.map((c, i) => <Stop key={i} offset={i / Math.max(1, colors.length - 1)} stopColor={c} />)}</LinearGradient><LinearGradient id={id + 'f'} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={colors[0]} stopOpacity=".24" /><Stop offset="1" stopColor={colors[0]} stopOpacity="0" /></LinearGradient></Defs><Path d={`${d}L${ex} ${h}L${X(0)} ${h}Z`} fill={`url(#${id}f)`} /><AP d={d} fill="none" stroke={`url(#${id})`} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${L} ${L}`} animatedProps={ap} /></Svg>{dot && <Animated.View style={[{position: 'absolute', left: ex - 9, top: ey - 9, width: 18, height: 18, borderRadius: 18, backgroundColor: '#fff', borderWidth: 5, borderColor: colors[colors.length - 1]}, ds]} />}</View>;
}

/* ---------- hold to confirm ---------- */
export function HoldBtn({title, onDone, ms = 900}: {title: string; onDone: () => void; ms?: number}) {
  const p = useSharedValue(0), [w, setW] = useState(300), t = useRef<any[]>([]), done = useRef(false);
  const stop = () => { t.current.forEach(clearTimeout); t.current = []; if (!done.current) p.value = withTiming(0, {duration: 260}); };
  const start = () => { done.current = false; p.value = withTiming(1, {duration: ms}); for (let i = 1; i < 6; i++) t.current.push(setTimeout(() => hx.swell(i / 6), (ms / 6) * i)); t.current.push(setTimeout(() => { done.current = true; hx.win(); play('log'); onDone(); }, ms)); };
  const st = useAnimatedStyle(() => ({width: Math.max(0, p.value) * w})), sc = useAnimatedStyle(() => ({transform: [{scale: 1 - p.value * 0.03}]}));
  return <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityHint="Press and hold" onPressIn={start} onPressOut={stop} onLayout={e => setW(e.nativeEvent.layout.width)} style={WEB ? ({userSelect: 'none', touchAction: 'none'} as any) : undefined}><Animated.View style={[{height: 60, borderRadius: 999, backgroundColor: '#fff', overflow: 'hidden', alignItems: 'center', justifyContent: 'center'}, sc]}><Animated.View style={[{position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: C.lilac}, st]} /><Txt v="btn" c={C.night}>{title}</Txt></Animated.View></Pressable>;
}
/* section heading */
export const Head = ({t, right, style}: {t: string; right?: React.ReactNode; style?: any}) => <Row style={[{justifyContent: 'space-between', marginBottom: 16, minHeight: 32}, style]}><Txt v="h2" size={24} accessibilityRole="header">{t}</Txt>{right}</Row>;
export const LinkTxt = ({t, onPress}: {t: string; onPress: () => void}) => <Press onPress={onPress} label={t} hit={4}><Row style={{gap: 2, height: 44, marginVertical: -14, paddingLeft: 14, marginLeft: -14}}><Txt v="label" size={14} c={C.lilac}>{t}</Txt><Icon n="next" s={16} c={C.lilac} /></Row></Press>;
export const Round = ({n, onPress, label, s = 46, c = C.ink, bg = 'rgba(255,255,255,.1)'}: {n: string; onPress: () => void; label: string; s?: number; c?: string; bg?: string}) => <Press onPress={onPress} label={label} hit={4} scale={0.9} style={{width: s, height: s, borderRadius: s, backgroundColor: bg, alignItems: 'center', justifyContent: 'center'}}><Icon n={n} s={s * 0.48} c={c} /></Press>;
