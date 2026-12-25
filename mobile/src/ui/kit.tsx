import React, {createContext, useContext, useEffect, useId, useMemo, useRef, useState} from 'react';
import {LayoutChangeEvent, Platform, Pressable, StyleProp, StyleSheet, Text, TextProps, TextStyle, View, ViewStyle} from 'react-native';
import Animated, {SharedValue, cancelAnimation, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming} from 'react-native-reanimated';
import Svg, {Defs, LinearGradient, Path, RadialGradient, Stop} from 'react-native-svg';
import {C, EASE, F, GRAD, SPRING} from '../theme';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {squircle} from '../lib/squircle';
import {useApp} from '../lib/store';

export const WEB = Platform.OS === 'web';
/* layers that let touches through (compiled, because the web needs it that way) */
export const THRU = StyleSheet.create({fill: {position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, pointerEvents: 'box-none'}, box: {pointerEvents: 'box-none'}});
/* the phone-sized frame the app draws in */
export const Frame = createContext({w: 390, h: 844, top: 47, bottom: 34});
export const useFrame = () => useContext(Frame);
export const useCalm = () => { const sys = useReducedMotion(); return useApp(s => s.calm) || sys; };
export const useUid = () => 'g' + useId().replace(/[^a-zA-Z0-9]/g, '');

/* ---------- type ---------- */
const V: Record<string, TextStyle> = {
  hero: {fontFamily: F.display, fontSize: 44, lineHeight: 48, letterSpacing: -1.1},
  h1: {fontFamily: F.display, fontSize: 34, lineHeight: 39, letterSpacing: -0.7},
  h2: {fontFamily: F.display, fontSize: 26, lineHeight: 31, letterSpacing: -0.4},
  h3: {fontFamily: F.semi, fontSize: 18, lineHeight: 24, letterSpacing: -0.2},
  num: {fontFamily: F.num, fontSize: 40, lineHeight: 46, letterSpacing: -1},
  body: {fontFamily: F.body, fontSize: 16, lineHeight: 24},
  med: {fontFamily: F.med, fontSize: 16, lineHeight: 22},
  small: {fontFamily: F.body, fontSize: 14, lineHeight: 20},
  label: {fontFamily: F.semi, fontSize: 13, lineHeight: 18},
  tiny: {fontFamily: F.semi, fontSize: 12, lineHeight: 16},
  btn: {fontFamily: F.semi, fontSize: 17, lineHeight: 22, letterSpacing: -0.1},
};
export function Txt({v = 'body', c = C.ink, size, center, style, ...p}: TextProps & {v?: string; c?: string; size?: number; center?: boolean}) {
  return <Text allowFontScaling={false} {...p} style={[V[v], {color: c}, size ? {fontSize: size, lineHeight: Math.round(size * 1.12)} : null, center && {textAlign: 'center'}, style]} />;
}
/* gradient ink for the one highlighted word */
export function GradTxt({children, v = 'hero', size, style}: {children: string; v?: string; size?: number; style?: StyleProp<TextStyle>}) {
  if (WEB) return <Txt v={v} size={size} style={[{fontFamily: F.italic, backgroundImage: `linear-gradient(100deg,${C.lilac},${C.aqua} 55%,${C.peach})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', paddingRight: 4} as any, style]}>{children}</Txt>;
  return <Txt v={v} size={size} c={C.lilac} style={[{fontFamily: F.italic}, style]}>{children}</Txt>;
}

/* ---------- touch ---------- */
export function Press({children, onPress, onLongPress, style, scale = 0.97, sound = 'tap', haptic = 'tap', disabled, label, role = 'button', selected, hit = 0, wrap}: {wrap?: StyleProp<ViewStyle>; children: React.ReactNode; onPress?: () => void; onLongPress?: () => void; style?: StyleProp<ViewStyle>; scale?: number; sound?: 'tap' | 'tick' | null; haptic?: 'tap' | 'soft' | 'firm' | 'tick' | null; disabled?: boolean; label?: string; role?: any; selected?: boolean; hit?: number}) {
  const p = useSharedValue(0), st = useAnimatedStyle(() => ({transform: [{scale: 1 - (1 - scale) * p.value}]}));
  return (
    <Pressable accessibilityRole={role} accessibilityLabel={label} accessibilityState={{disabled, selected}} disabled={disabled} hitSlop={hit} style={wrap}
      onPressIn={() => { p.value = withTiming(1, {duration: 90}); if (haptic && !WEB) hx[haptic](); }} onPressOut={() => { p.value = withSpring(0, SPRING.press); }}
      onPress={onPress ? () => { if (WEB && haptic) hx[haptic](); if (sound) play(sound); onPress(); } : undefined} onLongPress={onLongPress}>
      <Animated.View style={[style, st]}>{children}</Animated.View>
    </Pressable>
  );
}
export function Btn({title, onPress, kind = 'white', icon, right, style, disabled, small, sound}: {title: string; onPress?: () => void; kind?: 'white' | 'dark' | 'ghost' | 'warm'; icon?: React.ReactNode; right?: React.ReactNode; style?: StyleProp<ViewStyle>; disabled?: boolean; small?: boolean; sound?: 'tap' | 'tick' | null}) {
  const bg = {white: '#FFFFFF', dark: 'rgba(255,255,255,.1)', ghost: 'transparent', warm: C.peach}[kind], fg = kind === 'white' || kind === 'warm' ? C.night : C.ink;
  return (
    <Press wrap={small ? undefined : {alignSelf: 'stretch'}} onPress={onPress} disabled={disabled} label={title} haptic="firm" sound={sound === undefined ? 'tap' : sound} style={[{height: small ? 46 : 60, borderRadius: 999, backgroundColor: bg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: small ? 20 : 28, opacity: disabled ? 0.35 : 1}, style]}>
      {icon}<Txt v="btn" c={fg} size={small ? 15 : 17} numberOfLines={1}>{title}</Txt>{right}
    </Press>
  );
}
export const Row = ({style, ...p}: React.ComponentProps<typeof View>) => <View {...p} style={[{flexDirection: 'row', alignItems: 'center'}, style]} />;

/* ---------- continuous-corner surface ---------- */
export type Fill = string | readonly string[] | 'cool' | 'warm' | 'deep' | 'gold';
const AUR: Record<string, {base: [string, string]; a: string; b: string; c: string}> = {
  cool: {base: ['#4338A8', '#2A1E5C'], a: '#3FD0D4', b: '#9B7BEA', c: '#F2B5D4'},
  warm: {base: ['#B0629E', '#5B3C9E'], a: '#FFC2A8', b: '#F2B5D4', c: '#7A5CFF'},
  deep: {base: ['#2B2270', '#181038'], a: '#3FD0D4', b: '#7A5CFF', c: '#5C67FF'},
  gold: {base: ['#8A5A86', '#3B2A6E'], a: '#FFE3A3', b: '#FFC2A8', c: '#F2B5D4'},
};
export function Sq({r = 40, fill = C.panel, stroke, sw = 1, dash, style, children, onLayout, dots, glow}: {r?: number; fill?: Fill; stroke?: string; sw?: number; dash?: string; style?: StyleProp<ViewStyle>; children?: React.ReactNode; onLayout?: (e: LayoutChangeEvent) => void; dots?: boolean; glow?: string}) {
  const [z, setZ] = useState({w: 0, h: 0}), id = useUid();
  const aur = typeof fill === 'string' ? AUR[fill] : undefined, d = useMemo(() => squircle(z.w, z.h, r), [z.w, z.h, r]);
  const di = useMemo(() => (stroke ? squircle(z.w - sw, z.h - sw, r - sw / 2, sw / 2) : ''), [z.w, z.h, r, stroke, sw]);
  return (
    <View style={style} onLayout={e => { const {width: w, height: h} = e.nativeEvent.layout; if (Math.abs(w - z.w) > 0.4 || Math.abs(h - z.h) > 0.4) setZ({w, h}); onLayout?.(e); }}>
      {z.w > 0 && (
        <Svg width={z.w} height={z.h} style={[StyleSheet.absoluteFill, {pointerEvents: 'none'}, WEB && {zIndex: -1}, WEB && glow ? ({filter: `drop-shadow(0 18px 40px ${glow})`, overflow: 'visible'} as any) : null]}>
          <Defs>
            {Array.isArray(fill) && <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">{fill.map((c, i) => <Stop key={i} offset={i / (fill.length - 1)} stopColor={c} />)}</LinearGradient>}
            {aur && <><LinearGradient id={id} x1="0" y1="0" x2=".4" y2="1"><Stop offset="0" stopColor={aur.base[0]} /><Stop offset="1" stopColor={aur.base[1]} /></LinearGradient>
              <RadialGradient id={id + 'a'} cx=".1" cy="0" r=".75"><Stop offset="0" stopColor={aur.a} stopOpacity=".8" /><Stop offset="1" stopColor={aur.a} stopOpacity="0" /></RadialGradient>
              <RadialGradient id={id + 'b'} cx=".95" cy=".05" r=".8"><Stop offset="0" stopColor={aur.b} stopOpacity=".9" /><Stop offset="1" stopColor={aur.b} stopOpacity="0" /></RadialGradient>
              <RadialGradient id={id + 'c'} cx=".6" cy="1.15" r=".7"><Stop offset="0" stopColor={aur.c} stopOpacity=".7" /><Stop offset="1" stopColor={aur.c} stopOpacity="0" /></RadialGradient></>}
          </Defs>
          <Path d={d} fill={Array.isArray(fill) || aur ? `url(#${id})` : (fill as string)} />
          {aur && ['a', 'b', 'c'].map(k => <Path key={k} d={d} fill={`url(#${id + k})`} />)}
          {stroke && <Path d={di} fill="none" stroke={stroke} strokeWidth={sw} strokeDasharray={dash} />}
        </Svg>
      )}
      {children}
    </View>
  );
}
/* square tile for icons: radius is 24% of its width */
export const Tile = ({size = 44, fill = C.panel2, children, style, stroke}: {size?: number; fill?: Fill; children?: React.ReactNode; style?: StyleProp<ViewStyle>; stroke?: string}) => (
  <Sq r={size * 0.24} fill={fill} stroke={stroke} style={[{width: size, height: size, alignItems: 'center', justifyContent: 'center'}, style]}>{children}</Sq>
);
export const Pill = ({children, style, bg = 'rgba(255,255,255,.1)'}: {children: React.ReactNode; style?: StyleProp<ViewStyle>; bg?: string}) => <Row style={[{height: 34, borderRadius: 999, backgroundColor: bg, paddingHorizontal: 14, gap: 7}, style]}>{children}</Row>;

/* ---------- motion helpers ---------- */
/* fades and lifts in, once */
export function Rise({children, i = 0, d = 0, y = 18, style, on = true}: {children: React.ReactNode; i?: number; d?: number; y?: number; style?: StyleProp<ViewStyle>; on?: boolean}) {
  const calm = useCalm(), p = useSharedValue(0);
  useEffect(() => { p.value = on ? withDelay(d + i * 70, withTiming(1, {duration: calm ? 180 : 620, easing: EASE})) : 0; return () => cancelAnimation(p); }, [on]);
  const st = useAnimatedStyle(() => ({opacity: p.value, transform: [{translateY: calm ? 0 : (1 - p.value) * y}]}));
  return <Animated.View style={[style, st]}>{children}</Animated.View>;
}
/* springs in, for rewards */
export function Pop({children, d = 0, style, from = 0.4}: {children: React.ReactNode; d?: number; style?: StyleProp<ViewStyle>; from?: number}) {
  const calm = useCalm(), p = useSharedValue(0), o = useSharedValue(0);
  useEffect(() => { o.value = withDelay(d, withTiming(1, {duration: 160})); p.value = withDelay(d, calm ? withTiming(1, {duration: 1}) : withSpring(1, SPRING.joy)); }, []);
  const st = useAnimatedStyle(() => ({opacity: o.value, transform: [{scale: from + (1 - from) * p.value}]}));
  return <Animated.View style={[style, st]}>{children}</Animated.View>;
}
/* counts up to a number */
export function Count({to, from = 0, ms = 900, d = 0, f = (n: number) => String(Math.round(n)), style, size = 40, c = C.ink, go = true}: {to: number; from?: number; ms?: number; d?: number; f?: (n: number) => string; style?: StyleProp<TextStyle>; size?: number; c?: string; go?: boolean}) {
  const calm = useCalm(), [n, setN] = useState(calm ? to : from), last = useRef(from);
  useEffect(() => {
    if (!go) return; if (calm) { setN(to); return; }
    let r = 0; const a = last.current, t0 = performance.now() + d;
    const step = (t: number) => { const u = Math.max(0, Math.min(1, (t - t0) / ms)), v = a + (to - a) * (1 - (1 - u) ** 4); last.current = v; setN(v); if (u < 1) r = requestAnimationFrame(step); };
    r = requestAnimationFrame(step); return () => cancelAnimationFrame(r);
  }, [to, go]);
  return <Txt v="num" size={size} c={c} style={style} accessibilityLabel={f(to)}>{f(n)}</Txt>;
}
/* odometer: each digit rolls on its own strip */
export function Roll({to, from, size = 120, c = C.ink, d = 0, go = true}: {to: number; from: number; size?: number; c?: string; d?: number; go?: boolean}) {
  const s = String(to), a = String(from).padStart(s.length, '0').slice(-s.length);
  return <Row accessible accessibilityLabel={s} style={{height: size * 1.12, overflow: 'hidden'}}>{[...s].map((x, i) => <Digit key={i + '-' + s.length} from={+a[i]} to={+x} size={size} c={c} d={d + (s.length - 1 - i) * 110} go={go} ghost={i < s.length - String(from).length} />)}</Row>;
}
const DW = [0.606, 0.389, 0.546, 0.506, 0.539, 0.519, 0.56, 0.473, 0.55, 0.559];
function Digit({from, to, size, c, d, go, ghost}: {from: number; to: number; size: number; c: string; d: number; go: boolean; ghost: boolean}) {
  const calm = useCalm(), h = size * 1.12, end = to >= from ? to : to + 10, v = useSharedValue(from), o = useSharedValue(ghost ? 0 : 1);
  useEffect(() => { if (go) { v.value = withDelay(d, calm ? withTiming(end, {duration: 1}) : withSpring(end, {damping: 17, stiffness: 90, mass: 1})); o.value = withDelay(d, withTiming(1, {duration: 200})); } }, [go, end]);
  const st = useAnimatedStyle(() => ({opacity: o.value, transform: [{translateY: -v.value * h}]}));
  return <View style={{height: h, width: size * (DW[to] - 0.005), overflow: 'hidden'}}><Animated.View style={st}>{Array.from({length: 20}, (_, k) => <Txt key={k} v="num" size={size} c={c} center style={{height: h, lineHeight: h}}>{k % 10}</Txt>)}</Animated.View></View>;
}
/* a line that fills: xp, volume, hearts */
export function Bar({v, h = 10, c = C.aqua, bg = 'rgba(255,255,255,.12)', d = 0, from = 0, grad = false, style}: {v: number; h?: number; c?: string; bg?: string; d?: number; from?: number; grad?: boolean; style?: StyleProp<ViewStyle>}) {
  const p = useSharedValue(from), [w, setW] = useState(0), id = useUid();
  useEffect(() => { p.value = withDelay(d, withTiming(Math.max(0, Math.min(1, v)), {duration: 900, easing: EASE})); }, [v]);
  const st = useAnimatedStyle(() => ({width: Math.max(p.value > 0.001 ? h : 0, p.value * w)}));
  return (
    <View onLayout={e => setW(e.nativeEvent.layout.width)} style={[{height: h, borderRadius: h, backgroundColor: bg, overflow: 'hidden'}, style]}>
      <Animated.View style={[{height: h, borderRadius: h, overflow: 'hidden', backgroundColor: grad ? undefined : c}, st]}>
        {grad && w > 0 && <Svg width={w} height={h}><Defs><LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">{GRAD.map((g, i) => <Stop key={g} offset={i / 2} stopColor={g} />)}</LinearGradient></Defs><Path d={`M0 0H${w}V${h}H0Z`} fill={`url(#${id})`} /></Svg>}
      </Animated.View>
    </View>
  );
}
export const lerp = (v: SharedValue<number>, a: number[], b: number[]) => { 'worklet'; return interpolate(v.value, a, b, 'clamp'); };
/* fades content into the canvas at an edge */
export function Fade({h, to = 'bottom', c = C.bg, style}: {h: number; to?: 'top' | 'bottom'; c?: string; style?: StyleProp<ViewStyle>}) {
  const id = useUid();
  return <View style={[{height: h, pointerEvents: 'none'}, style]}><Svg width="100%" height={h} preserveAspectRatio="none"><Defs><LinearGradient id={id} x1="0" y1={to === 'bottom' ? '0' : '1'} x2="0" y2={to === 'bottom' ? '1' : '0'}><Stop offset="0" stopColor={c} stopOpacity="0" /><Stop offset=".7" stopColor={c} stopOpacity=".92" /><Stop offset="1" stopColor={c} /></LinearGradient></Defs><Path d={`M0 0H2000V${h}H0Z`} fill={`url(#${id})`} /></Svg></View>;
}
