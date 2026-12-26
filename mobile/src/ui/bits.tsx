import React, {memo, useEffect, useMemo, useRef, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {Easing, SharedValue, cancelAnimation, runOnJS, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming} from 'react-native-reanimated';
import Svg, {Circle, Defs, Line, LinearGradient, Path, RadialGradient, Rect, Stop} from 'react-native-svg';
import {C, EASE, EASE_IO, Ramp, SPRING} from '../theme';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {Ticks} from './Dial';
import {Icon} from './Icon';
import {Count, Press, Rise, Row, Txt, WEB, useCalm, useUid} from './kit';
import {useSeen} from './seen';

/* ---------- a light you can hold: glass on the outside, the ramp inside ---------- */
export const Orb = memo(function Orb({size = 96, ramp, off, children}: {size?: number; ramp: Ramp; off?: boolean; children?: React.ReactNode}) {
  const id = useUid();
  return <View style={{width: size, height: size, alignItems: 'center', justifyContent: 'center', opacity: off ? 0.34 : 1}}>
    <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient id={id + 'a'} cx=".5" cy="1.02" r="1"><Stop offset="0" stopColor={ramp[4]} /><Stop offset=".22" stopColor={ramp[3]} /><Stop offset=".5" stopColor={ramp[2]} /><Stop offset=".8" stopColor={ramp[1]} /><Stop offset="1" stopColor={C.bg} /></RadialGradient>
        <RadialGradient id={id + 'b'} cx=".5" cy=".5" r=".5"><Stop offset=".84" stopColor="#fff" stopOpacity="0" /><Stop offset="1" stopColor="#fff" stopOpacity=".3" /></RadialGradient>
        <LinearGradient id={id + 'c'} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#fff" stopOpacity=".5" /><Stop offset=".5" stopColor="#fff" stopOpacity=".06" /><Stop offset="1" stopColor="#fff" stopOpacity=".34" /></LinearGradient>
      </Defs>
      <Circle cx="50" cy="50" r="48" fill={`url(#${id}a)`} /><Circle cx="50" cy="50" r="48" fill={`url(#${id}b)`} /><Circle cx="50" cy="50" r="47.300" fill="none" stroke={`url(#${id}c)`} strokeWidth="1.100" />
    </Svg>{children}
  </View>;
});

/* ---------- an arc of ticks you can turn, 1 to n ---------- */
export function ArcDial({n = 10, value, onChange, size, label, children}: {n?: number; value: number; onChange: (v: number) => void; size: number; label: string; children?: React.ReactNode}) {
  const cur = useRef(value), sv = useSharedValue((value - 1) / (n - 1)), grab = useSharedValue(0), SW = 260;
  const step = (v: number) => { if (v !== cur.current) { cur.current = v; hx.tick(); play('tick', {rate: 0.76 + (v / n) * 0.6}); onChange(v); } };
  useEffect(() => { sv.value = withSpring((value - 1) / (n - 1), SPRING.settle); }, [value]);
  const at = (x: number, y: number) => { 'worklet'; const a = (Math.atan2(y - size / 2, x - size / 2) * 180) / Math.PI, r = (a - 90 - (360 - SW) / 2 + 720) % 360, u = r > SW ? (r > SW + (360 - SW) / 2 ? 0 : 1) : r / SW; runOnJS(step)(Math.round(u * (n - 1)) + 1); };
  const g = Gesture.Pan().minDistance(0).onBegin(e => { grab.value = withSpring(1, SPRING.press); at(e.x, e.y); }).onUpdate(e => at(e.x, e.y)).onFinalize(() => { grab.value = withSpring(0, SPRING.press); });
  const kn = useAnimatedStyle(() => ({transform: [{rotate: `${-SW / 2 + sv.value * SW}deg`}, {translateY: -(size / 2 - 17)}, {scale: 1 + grab.value * 0.14}]}));
  return <GestureDetector gesture={g}><View accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{min: 1, max: n, now: value}} accessibilityActions={[{name: 'increment'}, {name: 'decrement'}]} onAccessibilityAction={e => step(Math.max(1, Math.min(n, cur.current + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))} style={[{width: size, height: size, alignItems: 'center', justifyContent: 'center'}, WEB && ({touchAction: 'none', cursor: 'grab', userSelect: 'none'} as any)]}>
    <View style={{position: 'absolute'}}><Ticks size={size} n={64} len={34} w={3} sweep={SW} sv={sv} dimmed={0.26} /></View>
    <Animated.View style={[{position: 'absolute', width: 12, height: 50, borderRadius: 12, backgroundColor: '#fff'}, WEB && ({boxShadow: '0 4px 18px rgba(0,0,0,.45)'} as any), kn]} />{children}
  </View></GestureDetector>;
}

/* ---------- drag to commit ---------- */
export function Commit({title, onDone, width}: {title: string; onDone: () => void; width: number}) {
  const H = 64, K = 52, span = width - K - 12, x = useSharedValue(0), s0 = useSharedValue(0), hint = useSharedValue(0), last = useRef(0), fin = useRef(false), calm = useCalm();
  useEffect(() => { if (!calm) hint.value = withRepeat(withSequence(withTiming(1, {duration: 900, easing: EASE_IO}), withTiming(0, {duration: 900, easing: EASE_IO}), withDelay(1200, withTiming(0, {duration: 1}))), 2); return () => cancelAnimation(hint); }, []);
  const buzz = (u: number) => { const k = Math.floor(u * 8); if (k !== last.current) { last.current = k; hx.swell(u); play('tick', {rate: 0.7 + u * 0.7, vol: 0.7}); } };
  const done = () => { if (fin.current) return; fin.current = true; hx.win(); play('log'); onDone(); };
  const g = Gesture.Pan().minDistance(0).onBegin(() => { s0.value = x.value; }).onUpdate(e => { x.value = Math.max(0, Math.min(span, s0.value + e.translationX)); runOnJS(buzz)(x.value / span); }).onEnd(() => { if (x.value > span * 0.82) { x.value = withSpring(span, SPRING.settle); runOnJS(done)(); } else x.value = withSpring(0, SPRING.settle); });
  const kn = useAnimatedStyle(() => ({transform: [{translateX: x.value + (x.value < 2 ? hint.value * 7 : 0)}]})), fl = useAnimatedStyle(() => ({width: x.value + K + 12, opacity: Math.min(1, x.value / 30)})), tx = useAnimatedStyle(() => ({opacity: 1 - Math.min(1, x.value / (span * 0.6)), transform: [{translateX: x.value * 0.25}]}));
  return <GestureDetector gesture={g}><View accessible accessibilityRole="button" accessibilityLabel={title} accessibilityActions={[{name: 'activate'}]} onAccessibilityAction={done} onAccessibilityTap={done} style={[{width, height: H, borderRadius: 99, backgroundColor: 'rgba(255,232,224,.16)', overflow: 'hidden', justifyContent: 'center'}, WEB && ({touchAction: 'none', cursor: 'grab', userSelect: 'none', backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)'} as any)]}>
    <Animated.View style={[{position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 99, backgroundColor: 'rgba(255,232,224,.34)'}, fl]} />
    <Animated.View style={[{paddingLeft: K, alignItems: 'center'}, tx]}><Txt v="btn">{title}</Txt></Animated.View>
    <Animated.View style={[{position: 'absolute', left: 6, width: K, height: K, borderRadius: K, backgroundColor: C.btn, alignItems: 'center', justifyContent: 'center'}, kn]}><Icon n="next" s={24} c={C.night} w={2.4} /></Animated.View>
  </View></GestureDetector>;
}

/* ---------- toggle ---------- */
export function Toggle({on, set, label}: {on: boolean; set: (v: boolean) => void; label: string}) {
  const p = useSharedValue(on ? 1 : 0); useEffect(() => { p.value = withSpring(on ? 1 : 0, SPRING.settle); }, [on]);
  const k = useAnimatedStyle(() => ({transform: [{translateX: p.value * 24}]})), a = useAnimatedStyle(() => ({opacity: Math.min(1, Math.max(0, p.value))}));
  return <Pressable accessibilityRole="switch" accessibilityState={{checked: on}} accessibilityLabel={label} hitSlop={8} style={{paddingVertical: 6, marginVertical: -6, paddingLeft: 12, marginLeft: -12}} onPress={() => { set(!on); setTimeout(() => { hx.tap(); play('tick'); }, 0); }}><View style={{width: 58, height: 34, borderRadius: 34, backgroundColor: 'rgba(255,232,224,.14)', padding: 3}}><Animated.View style={[StyleSheet.absoluteFill, {borderRadius: 34, backgroundColor: C.mint}, a]} /><Animated.View style={[{width: 28, height: 28, borderRadius: 28, backgroundColor: '#fff'}, k]} /></View></Pressable>;
}
/* ---------- segmented choice ---------- */
export function Segs<T extends string>({value, set, items, style}: {value: T; set: (v: T) => void; items: [T, string][]; style?: any}) {
  const [w, setW] = useState(0), i = items.findIndex(q => q[0] === value), x = useSharedValue(0), one = (w - 8) / items.length;
  useEffect(() => { x.value = withSpring(i * one, SPRING.settle); }, [i, one]); const st = useAnimatedStyle(() => ({transform: [{translateX: x.value}]}));
  return <View onLayout={e => setW(e.nativeEvent.layout.width)} style={[{height: 44, borderRadius: 999, backgroundColor: 'rgba(23,16,30,.72)', borderWidth: 1, borderColor: 'rgba(255,232,224,.08)', padding: 3}, style]}>{w > 0 && <Animated.View style={[{position: 'absolute', left: 4, top: 4, height: 36, width: one, borderRadius: 999, backgroundColor: C.btn}, st]} />}<Row style={{flex: 1}}>{items.map(([k, l]) => <Pressable key={k} accessibilityRole="tab" accessibilityState={{selected: k === value}} style={{flex: 1, height: 44, marginVertical: -4, alignItems: 'center', justifyContent: 'center'}} onPress={() => { hx.tick(); play('tick'); set(k); }}><Txt v="label" size={14} c={k === value ? C.night : C.soft}>{l}</Txt></Pressable>)}</Row></View>;
}

/* ---------- waveform ---------- */
export function Wave({n = 34, h = 40, v, seed = 3, c = '#fff', w = 200}: {n?: number; h?: number; v: number; seed?: number; c?: string; w?: number}) {
  const bars = useMemo(() => Array.from({length: n}, (_, i) => 0.22 + 0.78 * Math.abs(Math.sin(i * 0.55 + seed) * Math.sin(i * 0.21 + seed * 2) * 0.8 + Math.sin(i * 1.7) * 0.2)), [n, seed]), g = w / n;
  return <Svg width={w} height={h}>{bars.map((b, i) => <Rect key={i} x={i * g + g * 0.2} y={(h - b * h) / 2} width={g * 0.55} height={b * h} rx={g * 0.28} fill={c} opacity={i / n < v ? 1 : 0.32} />)}</Svg>;
}

/* ---------- a calm line ---------- */
const AP = Animated.createAnimatedComponent(Path);
export function LineChart({vals, w, h = 120, colors = [C.aqua, C.peach], min, max, dot = true, goal}: {vals: number[]; w: number; h?: number; colors?: string[]; min?: number; max?: number; dot?: boolean; goal?: number}) {
  const id = useUid(), lo = min ?? Math.min(...vals, goal ?? Infinity), hi = max ?? Math.max(...vals, goal ?? -Infinity), pd = 12, X = (i: number) => pd + (i / Math.max(1, vals.length - 1)) * (w - pd * 2), Y = (v: number) => pd + (1 - (v - lo) / (hi - lo || 1)) * (h - pd * 2);
  const d = useMemo(() => vals.map((v, i) => { if (!i) return `M${X(0).toFixed(1)} ${Y(v).toFixed(1)}`; const x0 = X(i - 1), x1 = X(i), m = (x0 + x1) / 2; return `C${m.toFixed(1)} ${Y(vals[i - 1]).toFixed(1)} ${m.toFixed(1)} ${Y(v).toFixed(1)} ${x1.toFixed(1)} ${Y(v).toFixed(1)}`; }).join(''), [vals, w, h, lo, hi]);
  const p = useSharedValue(0), L = w * 1.8; useEffect(() => { p.value = 0; p.value = withTiming(1, {duration: 1200, easing: EASE}); }, [vals.length]); const ap = useAnimatedProps(() => ({strokeDashoffset: L * (1 - p.value)})), ds = useAnimatedStyle(() => ({opacity: p.value > 0.8 ? 1 : 0, transform: [{scale: p.value}]}));
  const ex = X(vals.length - 1), ey = Y(vals[vals.length - 1]);
  return <View style={{width: w, height: h}}><Svg width={w} height={h}><Defs><LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">{colors.map((c, i) => <Stop key={i} offset={i / Math.max(1, colors.length - 1)} stopColor={c} />)}</LinearGradient><LinearGradient id={id + 'f'} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={colors[0]} stopOpacity=".24" /><Stop offset="1" stopColor={colors[0]} stopOpacity="0" /></LinearGradient></Defs><Path d={`${d}L${ex} ${h}L${X(0)} ${h}Z`} fill={`url(#${id}f)`} />{goal !== undefined && <Line x1={0} x2={w} y1={Y(goal)} y2={Y(goal)} stroke="rgba(255,232,224,.4)" strokeWidth="1.5" strokeDasharray="2 6" strokeLinecap="round" />}<AP d={d} fill="none" stroke={`url(#${id})`} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${L} ${L}`} animatedProps={ap} /></Svg>{dot && <Animated.View style={[{position: 'absolute', left: ex - 7, top: ey - 7, width: 14, height: 14, borderRadius: 14, backgroundColor: '#fff', borderWidth: 3, borderColor: colors[colors.length - 1]}, ds]} />}</View>;
}

/* ---------- hold to confirm ---------- */
export function HoldBtn({title, onDone, ms = 900}: {title: string; onDone: () => void; ms?: number}) {
  const p = useSharedValue(0), [w, setW] = useState(300), t = useRef<any[]>([]), done = useRef(false);
  const stop = () => { t.current.forEach(clearTimeout); t.current = []; if (!done.current) p.value = withTiming(0, {duration: 260}); };
  const start = () => { done.current = false; p.value = withTiming(1, {duration: ms}); for (let i = 1; i < 6; i++) t.current.push(setTimeout(() => hx.swell(i / 6), (ms / 6) * i)); t.current.push(setTimeout(() => { done.current = true; hx.win(); play('log'); onDone(); }, ms)); };
  const st = useAnimatedStyle(() => ({width: Math.max(0, p.value) * w})), sc = useAnimatedStyle(() => ({transform: [{scale: 1 - p.value * 0.03}]}));
  return <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityHint="Press and hold" onPressIn={start} onPressOut={stop} onLayout={e => setW(e.nativeEvent.layout.width)} style={WEB ? ({userSelect: 'none', touchAction: 'none'} as any) : undefined}><Animated.View style={[{height: 56, borderRadius: 999, backgroundColor: C.btn, overflow: 'hidden', alignItems: 'center', justifyContent: 'center'}, sc]}><Animated.View style={[{position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: C.lamp}, st]} /><Txt v="btn" c={C.night}>{title}</Txt></Animated.View></Pressable>;
}
/* section heading */
export const Head = ({t, right, style}: {t: string; right?: React.ReactNode; style?: any}) => <Row style={[{justifyContent: 'space-between', marginBottom: 12, minHeight: 30}, style]}><Txt v="h2" size={18} accessibilityRole="header">{t}</Txt>{right}</Row>;
export const LinkTxt = ({t, onPress}: {t: string; onPress: () => void}) => <Press onPress={onPress} label={t} hit={4}><Row style={{gap: 2, height: 44, marginVertical: -14, paddingLeft: 14, marginLeft: -14}}><Txt v="label" size={14} c={C.soft}>{t}</Txt><Icon n="next" s={15} c={C.faint} /></Row></Press>;
export const Round = ({n, onPress, label, s = 44, c = C.ink, bg = 'rgba(255,232,224,.1)'}: {n: string; onPress: () => void; label: string; s?: number; c?: string; bg?: string}) => <Press onPress={onPress} label={label} hit={4} scale={0.9} style={{width: s, height: s, borderRadius: s, backgroundColor: bg, borderWidth: 1, borderColor: 'rgba(255,232,224,.07)', alignItems: 'center', justifyContent: 'center'}}><Icon n={n} s={s * 0.47} c={c} /></Press>;
/* one big figure at the top of a page */
export const Big = ({cap, n, unit, sub, sign}: {cap: string; n: number; unit: string; sub: string; sign?: boolean}) => <Rise style={{zIndex: 1}}><Txt v="cap" size={13} center>{cap}</Txt><Row style={{justifyContent: 'center', alignItems: 'baseline', gap: 6, marginTop: 6}}><Count to={n} size={68} f={v => (sign && v > 0 ? '+' : '') + (n % 1 ? v.toFixed(1) : String(Math.round(v)))} /><Txt v="h2" size={24} c={C.soft}>{unit}</Txt></Row><Txt center c={C.soft} style={{marginTop: 4}}>{sub}</Txt></Rise>;
/* the coach's hand, the same as on the tiles. The words are written one after the other when you see them */
function Word({t, size, d, go, pace}: {t: string; size: number; d: number; go: boolean; pace: number}) {
  const calm = useCalm(), u = useSharedValue(calm ? 1 : 0), ms = (70 + t.length * 38) * pace; useEffect(() => { if (go) u.value = calm ? 1 : withDelay(d, withTiming(1, {duration: ms, easing: Easing.linear})); }, [go]);
  /* a window that opens from left to right, while the word behind it stands still */
  const a = useAnimatedStyle(() => ({transform: [{translateX: `${(u.value - 1) * 100}%`}]})), b = useAnimatedStyle(() => ({transform: [{translateX: `${(1 - u.value) * 100}%`}]}));
  return <View style={{overflow: 'hidden', marginRight: size * 0.13}}><Animated.View style={[{overflow: 'hidden'}, a]}><Animated.View style={b}><Txt c={C.hand} style={{fontFamily: 'Hand', fontSize: size, lineHeight: Math.round(size * 1.3), paddingHorizontal: size * 0.08}}>{t}</Txt></Animated.View></Animated.View></View>;
}
export function Hand({t, size = 24, d = 0, pace = 1, style}: {t: string; size?: number; d?: number; pace?: number /* less is faster */; style?: any}) {
  const box = useRef<any>(null), seen = useSeen(box, 0.6); let at = d;
  return <View ref={box} accessible accessibilityLabel={t} style={[{flexDirection: 'row', flexWrap: 'wrap', marginLeft: -size * 0.08}, style]}>{t.split(' ').map((q, i) => { const w = at; at += (90 + q.length * 38) * pace; return <Word key={t + i} t={q} size={size} d={w} go={seen} pace={pace} />; })}</View>;
}
