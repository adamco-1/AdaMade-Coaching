import React, {createContext, useContext, useEffect, useId, useMemo, useRef, useState} from 'react';
import {LayoutChangeEvent, Platform, Pressable, StyleProp, StyleSheet, Text, TextProps, TextStyle, View, ViewStyle} from 'react-native';
import Animated, {FadeIn, FadeOut, SharedValue, cancelAnimation, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming} from 'react-native-reanimated';
import Svg, {Defs, LinearGradient, Path, RadialGradient, Stop, TSpan, Text as SvgText} from 'react-native-svg';
import {C, EASE, F, GRAD, PAD, SPRING} from '../theme';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {squircle} from '../lib/squircle';
import {useApp} from '../lib/store';
import {fit, wide} from '../lib/wide';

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
  hero: {fontFamily: F.display, fontSize: 40, lineHeight: 43, letterSpacing: -1.1},
  h1: {fontFamily: F.display, fontSize: 30, lineHeight: 35, letterSpacing: -0.75},
  h2: {fontFamily: F.text, fontSize: 22, lineHeight: 27, letterSpacing: -0.4},
  h3: {fontFamily: F.semi, fontSize: 17, lineHeight: 23, letterSpacing: -0.2},
  num: {fontFamily: F.num, fontSize: 38, lineHeight: 42, letterSpacing: -1.1},
  body: {fontFamily: F.body, fontSize: 16, lineHeight: 23},
  med: {fontFamily: F.med, fontSize: 16, lineHeight: 22},
  small: {fontFamily: F.body, fontSize: 14, lineHeight: 20},
  label: {fontFamily: F.semi, fontSize: 13, lineHeight: 18},
  tiny: {fontFamily: F.semi, fontSize: 12, lineHeight: 16},
  cap: {fontFamily: F.semi, fontSize: 11.5, lineHeight: 15, letterSpacing: 0.9, textTransform: 'uppercase'},
  btn: {fontFamily: F.semi, fontSize: 17, lineHeight: 22, letterSpacing: -0.2},
};
const TRACK: Record<string, number> = {hero: -0.028, h1: -0.025, h2: -0.018, num: -0.028};
export function Txt({v = 'body', c = C.ink, size, center, style, ...p}: TextProps & {v?: string; c?: string; size?: number; center?: boolean}) {
  return <Text allowFontScaling={false} {...p} style={[V[v], {color: c}, size ? {fontSize: size, lineHeight: Math.round(size * (TRACK[v] ? 1.1 : 1.34)), ...(TRACK[v] ? {letterSpacing: size * TRACK[v]} : null)} : null, center && {textAlign: 'center'}, style]} />;
}
/* The headline: calm serif, sized to fit the line, with a soft fall of light across it. Put a word between *stars* for the italic. */
const METAL = {ink: ['#FFF8F2', '#F3E6E0', '#D9B6A8'], gold: ['#FFF9E6', '#FFE3A3', '#E3B184'], mint: ['#FFF6EC', '#FFE0C6', '#FFB98E'], dark: ['#1A1020', '#1A1020', '#4A2A44'], white: ['#FFFFFF', '#FFFAF5', '#FFE9DA']};
/* a line as words, and each word as plain and italic pieces */
const words = (l: string) => { let it = false; return l.split(' ').map(w => { const o: {t: string; it: boolean}[] = []; w.split('*').forEach((t, i) => { if (i) it = !it; if (t) o.push({t, it}); }); return o; }); };
const mixHex = (a: string, b: string, k: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const along = (M: string[], u: number) => (u < 0.5 ? mixHex(M[0], M[1], u * 2) : mixHex(M[1], M[2], u * 2 - 1));
export function Metal({children, max = 50, width, center, kind = 'ink', d = 0, still, lh = 1.03}: {children: string; max?: number; width?: number; center?: boolean; kind?: keyof typeof METAL; d?: number; still?: boolean; lh?: number}) {
  const f = useFrame(), id = useUid(), W = width || f.w - PAD * 2, lines = children.split('\n'), size = fit(lines, W, max * 1.12), M = METAL[kind], H = Math.ceil(size * lh), box = Math.ceil(size * 1.4), ls = size * -0.028, pad = size * 0.16, sp = wide(' ', size); let n = 0;
  return <View accessible accessibilityRole="header" accessibilityLabel={children.replace(/\n/g, ' ').replace(/\*/g, '')} style={{alignItems: center ? 'center' : 'flex-start', width: W}}>{lines.map((l, i) => { const ws = words(l), tot = Math.max(1, wide(l, size)); let at = 0;
    return <View key={i} style={{height: H, flexDirection: 'row', alignItems: 'center'}}>{ws.map((P, j) => { const txt = P.map(q => q.t).join(''), ww = wide(txt, size), c0 = along(M, Math.min(1, at / tot)), c1 = along(M, Math.min(1, (at + ww) / tot)), key = id + i + '_' + j; at += ww + sp;
      /* each piece carries its own colour. Safari does not paint a piece that sits inside another one, so an italic word would be lost */
      const t = WEB ? <Row style={{paddingHorizontal: pad}}>{P.map((q, k) => <Txt key={k} v="hero" style={[{fontFamily: q.it ? F.italic : F.display, fontSize: size, lineHeight: box, height: box, letterSpacing: ls, paddingHorizontal: pad, marginHorizontal: -pad}, {backgroundImage: `linear-gradient(100deg,${c0},${c1})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', whiteSpace: 'pre'} as any]}>{q.t}</Txt>)}</Row>
        : <Svg width={ww + pad * 2} height={box}><Defs><LinearGradient id={key} x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={c0} /><Stop offset="1" stopColor={c1} /></LinearGradient></Defs><SvgText x={pad} y={size * 1.02} fontFamily={F.display} fontSize={size} letterSpacing={ls} fill={`url(#${key})`}>{P.map((q, k) => <TSpan key={k} fontFamily={q.it ? F.italic : F.display}>{q.t}</TSpan>)}</SvgText></Svg>;
      return <View key={j} style={{height: box, marginVertical: -(box - H) / 2, marginLeft: -pad + (j ? sp : 0), marginRight: -pad}}>{still ? t : <Rise d={d + n++ * 85} y={8}>{t}</Rise>}</View>; })}</View>; })}</View>;
}

/* ---------- touch ---------- */
export function Press({children, onPress, onLongPress, style, scale = 0.98, sound = 'tap', haptic = 'tap', disabled, label, role = 'button', selected, hit = 0, wrap}: {wrap?: StyleProp<ViewStyle>; children: React.ReactNode; onPress?: () => void; onLongPress?: () => void; style?: StyleProp<ViewStyle>; scale?: number; sound?: 'tap' | 'tick' | null; haptic?: 'tap' | 'soft' | 'firm' | 'tick' | null; disabled?: boolean; label?: string; role?: any; selected?: boolean; hit?: number}) {
  const p = useSharedValue(0), st = useAnimatedStyle(() => ({transform: [{scale: 1 - (1 - scale) * p.value}]}));
  return (
    <Pressable accessibilityRole={role} accessibilityLabel={label} accessibilityState={{disabled, selected}} disabled={disabled} hitSlop={hit} style={wrap}
      onPressIn={() => { p.value = withTiming(1, {duration: 30}); if (haptic && !WEB) hx[haptic](); }} onPressOut={() => { p.value = withSpring(0, SPRING.press); }}
      onPress={onPress ? () => { if (WEB && haptic) hx[haptic](); if (sound) play(sound); onPress(); } : undefined} onLongPress={onLongPress}>
      <Animated.View style={[style, st]}>{children}</Animated.View>
    </Pressable>
  );
}
export function Btn({title, onPress, kind = 'white', icon, right, style, disabled, small, sound}: {title: string; onPress?: () => void; kind?: 'white' | 'dark' | 'ghost' | 'warm'; icon?: React.ReactNode; right?: React.ReactNode; style?: StyleProp<ViewStyle>; disabled?: boolean; small?: boolean; sound?: 'tap' | 'tick' | null}) {
  const bg = {white: C.btn, dark: 'rgba(255,232,224,.1)', ghost: 'transparent', warm: C.peach}[kind], fg = kind === 'white' || kind === 'warm' ? C.night : C.ink;
  return (
    <Press wrap={small ? undefined : {alignSelf: 'stretch'}} onPress={onPress} disabled={disabled} label={title} haptic="firm" sound={sound === undefined ? 'tap' : sound} style={[{height: small ? 44 : 56, borderRadius: 999, backgroundColor: bg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: small ? 20 : 28, opacity: disabled ? 0.35 : 1}, style]}>
      {icon}<Morph k={title}><Txt v="btn" c={fg} size={small ? 15 : 17} numberOfLines={1} style={{textAlign: 'center'}}>{title}</Txt></Morph>{right}
    </Press>
  );
}
export const Row = ({style, ...p}: React.ComponentProps<typeof View>) => <View {...p} style={[{flexDirection: 'row', alignItems: 'center'}, style]} />;

/* ---------- continuous-corner surface ---------- */
export type Fill = string | readonly string[] | 'todo' | 'done' | 'gold' | 'night';
/* lit cards: near black, with a light resting on the top right corner */
const LIT: Record<string, {base: [string, string]; a: string; b: string; c: string}> = {
  todo: {base: ['#3A2130', '#1A121F'], a: '#C0627A', b: '#FFC9A3', c: '#A98BFF'},
  done: {base: ['#3B2420', '#1A1218'], a: '#E08A5E', b: '#FFD9A0', c: '#FF8FB4'},
  gold: {base: ['#3A2424', '#1A1218'], a: '#E2905F', b: '#FFE3A3', c: '#F2B5D4'},
  night: {base: ['#241A3C', '#140F1E'], a: '#6E55C8', b: '#C4AEFF', c: '#FF8FB4'},
};
const LINE = 'rgba(255,232,224,.07)';
export function Sq({r = 36, fill = C.panel, stroke = LINE, sw = 1, dash, style, children, onLayout, dots, glow}: {r?: number; fill?: Fill; stroke?: string; sw?: number; dash?: string; style?: StyleProp<ViewStyle>; children?: React.ReactNode; onLayout?: (e: LayoutChangeEvent) => void; dots?: boolean; glow?: string}) {
  const [z, setZ] = useState({w: 0, h: 0}), id = useUid();
  const aur = typeof fill === 'string' ? LIT[fill] : undefined, d = useMemo(() => squircle(z.w, z.h, r), [z.w, z.h, r]);
  const di = useMemo(() => (stroke ? squircle(z.w - sw, z.h - sw, r - sw / 2, sw / 2) : ''), [z.w, z.h, r, stroke, sw]);
  return (
    <View style={style} onLayout={e => { const {width: w, height: h} = e.nativeEvent.layout; if (Math.abs(w - z.w) > 0.4 || Math.abs(h - z.h) > 0.4) setZ({w, h}); onLayout?.(e); }}>
      {z.w > 0 && (
        <Svg width={z.w} height={z.h} style={[StyleSheet.absoluteFill, {pointerEvents: 'none'}, WEB && {zIndex: -1}, WEB && glow ? ({filter: `drop-shadow(0 18px 40px ${glow})`, overflow: 'visible'} as any) : null]}>
          <Defs>
            {Array.isArray(fill) && <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">{fill.map((c, i) => <Stop key={i} offset={i / (fill.length - 1)} stopColor={c} />)}</LinearGradient>}
            {aur && <><LinearGradient id={id} x1="0" y1="0" x2=".4" y2="1"><Stop offset="0" stopColor={aur.base[0]} /><Stop offset="1" stopColor={aur.base[1]} /></LinearGradient>
              <RadialGradient id={id + 'a'} cx=".94" cy="0" r=".95"><Stop offset="0" stopColor={aur.a} stopOpacity=".95" /><Stop offset=".5" stopColor={aur.a} stopOpacity=".3" /><Stop offset="1" stopColor={aur.a} stopOpacity="0" /></RadialGradient>
              <RadialGradient id={id + 'b'} cx=".98" cy="-.05" r=".5"><Stop offset="0" stopColor={aur.b} stopOpacity=".95" /><Stop offset="1" stopColor={aur.b} stopOpacity="0" /></RadialGradient>
              <RadialGradient id={id + 'c'} cx=".08" cy="1.1" r=".6"><Stop offset="0" stopColor={aur.c} stopOpacity=".18" /><Stop offset="1" stopColor={aur.c} stopOpacity="0" /></RadialGradient></>}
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
export const Pill = ({children, style, bg = 'rgba(255,232,224,.1)'}: {children: React.ReactNode; style?: StyleProp<ViewStyle>; bg?: string}) => <Row style={[{height: 34, borderRadius: 999, backgroundColor: bg, paddingHorizontal: 14, gap: 7}, style]}>{children}</Row>;

/* ---------- motion helpers ---------- */
/* text and cards arrive out of a soft blur, once. On the web the browser's own animator does it, so it never drops a frame. */
const KF = StyleSheet.create({
  rise: {animationKeyframes: [{'0%': {opacity: 0, transform: [{translateY: 14}], filter: 'blur(9px)'}, '100%': {opacity: 1, transform: [{translateY: 0}], filter: 'blur(0px)'}}], animationDuration: '720ms', animationTimingFunction: 'cubic-bezier(.22,1,.36,1)', animationFillMode: 'backwards'},
  fade: {animationKeyframes: [{'0%': {opacity: 0}, '100%': {opacity: 1}}], animationDuration: '200ms', animationFillMode: 'backwards'},
  inn: {animationKeyframes: [{'0%': {opacity: 0, transform: [{translateY: 5}, {scale: 0.94}], filter: 'blur(7px)'}, '100%': {opacity: 1, transform: [{translateY: 0}, {scale: 1}], filter: 'blur(0px)'}}], animationDuration: '380ms', animationTimingFunction: 'cubic-bezier(.22,1,.36,1)', animationFillMode: 'backwards'},
  out: {animationKeyframes: [{'0%': {opacity: 1, transform: [{translateY: 0}, {scale: 1}], filter: 'blur(0px)'}, '100%': {opacity: 0, transform: [{translateY: -5}, {scale: 1.04}], filter: 'blur(7px)'}}], animationDuration: '240ms', animationTimingFunction: 'ease-out', animationFillMode: 'forwards'},
} as any);
type RiseP = {children: React.ReactNode; i?: number; d?: number; y?: number; style?: StyleProp<ViewStyle>; on?: boolean; soft?: boolean};
export function Rise(p: RiseP) { return WEB ? <RiseWeb {...p} /> : <RiseNative {...p} />; }
function RiseWeb({children, i = 0, d = 0, style, on = true}: RiseP) { const calm = useCalm(); return <View style={[style, on ? (calm ? KF.fade : KF.rise) : {opacity: 0}, on && ({animationDelay: d + i * 65 + 'ms'} as any)]}>{children}</View>; }
function RiseNative({children, i = 0, d = 0, y = 14, style, on = true}: RiseP) {
  const calm = useCalm(), p = useSharedValue(0);
  useEffect(() => { p.value = on ? withDelay(d + i * 65, withTiming(1, {duration: calm ? 200 : 720, easing: EASE})) : 0; return () => cancelAnimation(p); }, [on]);
  const st = useAnimatedStyle(() => ({opacity: p.value, transform: [{translateY: calm ? 0 : (1 - p.value) * y}], ...(Platform.OS === 'android' && p.value < 0.98 ? {filter: [{blur: (1 - p.value) * 8}]} : null)}));
  return <Animated.View style={[style, st]}>{children}</Animated.View>;
}
/* when `k` changes, the old words blur away as the new ones arrive */
export function Morph({k, children, style, align = 'center'}: {k: string | number; children: React.ReactNode; style?: StyleProp<ViewStyle>; align?: 'center' | 'flex-start' | 'flex-end'}) {
  const calm = useCalm(), now = useRef({k, node: children}), [old, setOld] = useState<{k: string | number; node: React.ReactNode} | null>(null), first = useRef(k);
  if (now.current.k === k) now.current.node = children;
  useEffect(() => { if (now.current.k !== k) { const o = now.current; now.current = {k, node: children}; setOld(o); const t = setTimeout(() => setOld(null), 240); return () => clearTimeout(t); } }, [k]);
  const go = first.current !== k || !!old;
  return <View style={[{justifyContent: 'center'}, style]}>
    <View key={k} style={go ? (WEB ? (calm ? KF.fade : KF.inn) : undefined) : undefined}>{WEB || !go ? children : <Animated.View entering={FadeIn.duration(320)}>{children}</Animated.View>}</View>
    {old && !calm && <View aria-hidden style={[StyleSheet.absoluteFill, {alignItems: align, justifyContent: 'center', pointerEvents: 'none'}, WEB && KF.out]}>{WEB ? old.node : <Animated.View exiting={FadeOut.duration(200)}>{old.node}</Animated.View>}</View>}
  </View>;
}
/* a number whose digits change one by one, each through a blur */
export const Ticker = ({t, size, c = C.ink}: {t: string; size: number; c?: string}) => <Row accessible accessibilityLabel={t}>{[...t].map((x, i) => { const n = /\d/.test(x); return <Morph key={t.length - i} k={x} style={{width: size * (n ? 0.684 : 0.25), alignItems: 'center'}}><Txt v="num" size={size} c={c} center style={{width: size * (n ? 0.74 : 0.3)}}>{x}</Txt></Morph>; })}</Row>;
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
const DW = 0.684;
function Digit({from, to, size, c, d, go, ghost}: {from: number; to: number; size: number; c: string; d: number; go: boolean; ghost: boolean}) {
  const calm = useCalm(), h = size * 1.12, end = to >= from ? to : to + 10, v = useSharedValue(from), o = useSharedValue(ghost ? 0 : 1);
  useEffect(() => { if (go) { v.value = withDelay(d, calm ? withTiming(end, {duration: 1}) : withSpring(end, {damping: 17, stiffness: 90, mass: 1})); o.value = withDelay(d, withTiming(1, {duration: 200})); } }, [go, end]);
  const st = useAnimatedStyle(() => ({opacity: o.value, transform: [{translateY: -v.value * h}]}));
  return <View style={{height: h, width: size * DW, overflow: 'hidden'}}><Animated.View style={st}>{Array.from({length: 20}, (_, k) => <Txt key={k} v="num" size={size} c={c} center style={{height: h, lineHeight: h}}>{k % 10}</Txt>)}</Animated.View></View>;
}
/* a line that fills: xp, volume, hearts */
export function Bar({v, h = 10, c = C.aqua, bg = 'rgba(255,232,224,.12)', d = 0, from = 0, grad = false, style}: {v: number; h?: number; c?: string; bg?: string; d?: number; from?: number; grad?: boolean; style?: StyleProp<ViewStyle>}) {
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
