import React, {memo, useEffect, useMemo, useRef, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {runOnJS, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withTiming} from 'react-native-reanimated';
import Svg, {Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop} from 'react-native-svg';
import {C, EASE} from '../theme';
import {OUTLINE, Side, groupAt, parts} from '../lib/body';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {Count, Press, Txt, WEB, useCalm, useUid} from './kit';
import {useSeen} from './seen';

export type Share = {k: string; l: string; c: string; p: number; lead: number; help: number};
type Spot = {x: number; y: number; w: number; at: 'flex-start' | 'center' | 'flex-end'; lines: [number, number, number, number][]};
const SIDES: Side[] = ['front', 'back'], NOTE = [0.667, 0.75, 0.84, 1, 1.122, 1.335], AP = Animated.createAnimatedComponent(Path);
const tint = (h: string, k: number) => '#' + [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('');

/* Where everything stands. The figures are as large as the card allows. The words use the free places: beside the heads, under the hands and between the legs */
export function plan(w: number) {
  const small = w < 310, pad = small ? 14 : 20 /* the same edge as the words above it */, num = small ? 20 : 23, lw = small ? 44 : 48, lh = 44, s = Math.min(0.9, (w - 2 * (pad + lw + 5)) / 270), cx = [w / 2 - 84 * s, w / 2 + 84 * s], top = 16, X = (i: number, x: number) => cx[i] + x * s, Y = (y: number) => top + y * s, up = 2, low = Y(246), mid = Y(304), c = w / 2, sw = 70;
  const L: Record<string, Spot> = {
    chest: {x: pad, y: up, w: lw, at: 'flex-start', lines: [[pad + lw - 4, up + num * 0.75, X(0, -22), Y(93)]]},
    shoulders: {x: c - sw / 2, y: up, w: sw, at: 'center', lines: [[c - 9, up + lh + 3, X(0, 54), Y(86)], [c + 9, up + lh + 3, X(1, -54), Y(86)]]},
    back: {x: w - pad - lw, y: up, w: lw, at: 'flex-end', lines: [[w - pad - lw + 4, up + num * 0.75, X(1, 27), Y(123)]]},
    core: {x: pad, y: low, w: lw, at: 'flex-start', lines: [[pad + lw - 3, low + num * 0.45, X(0, -26), Y(178)]]},
    legs: {x: c - lw / 2, y: mid, w: lw, at: 'center', lines: [[c - 9, mid - 3, X(0, 43), Y(252)], [c + 9, mid - 3, X(1, -43), Y(252)]]},
    arms: {x: w - pad - lw, y: low, w: lw, at: 'flex-end', lines: [[w - pad - lw * 0.42, low - 3, X(1, 69), Y(172)]]},
  };
  return {s, cx, top, num, lh, L, h: Math.round(top + 400 * s + 12)};
}
type Plan = ReturnType<typeof plan>;
const Two = ({p, f}: {p: Plan; f: (s: Side) => React.ReactNode}) => <>{SIDES.map((q, i) => <G key={q} transform={`translate(${p.cx[i]} ${p.top}) scale(${p.s})`}>{f(q)}</G>)}</>;

/* the figure before any light reaches it */
const Skin = memo(function Skin({p, w}: {p: Plan; w: number}) {
  const id = useUid(), B = parts();
  return <Svg width={w} height={p.h} style={StyleSheet.absoluteFill}><Defs><RadialGradient id={id + 'g'} cx=".5" cy=".5" r=".5"><Stop offset="0" stopColor="#8A5A86" stopOpacity=".24" /><Stop offset="1" stopColor="#8A5A86" stopOpacity="0" /></RadialGradient><LinearGradient id={id} gradientUnits="userSpaceOnUse" x1={-60} y1={0} x2={70} y2={400}><Stop offset="0" stopColor="#453548" /><Stop offset=".5" stopColor="#2C2032" /><Stop offset="1" stopColor="#1D1424" /></LinearGradient></Defs>
    <Rect x={0} y={0} width={w} height={p.h} fill={`url(#${id}g)`} /><Two p={p} f={q => <><Path d={OUTLINE} fill={`url(#${id})`} stroke="rgba(255,226,214,.26)" strokeWidth={1.1} />{Object.keys(B).map(k => <Path key={k} d={B[k][q].d} fill="rgba(255,232,224,.05)" />)}</>} /></Svg>;
});
/* one muscle group: its colour, its fibres. The more it worked, the fuller the colour */
const Muscle = memo(function Muscle({k, c, a, p, w}: {k: string; c: string; a: number; p: Plan; w: number}) { const B = parts()[k]; return <Svg width={w} height={p.h}><Two p={p} f={q => <><Path d={B[q].d} fill={c} fillOpacity={a} /><Path d={B[q].fib} fill="none" stroke={tint(c, 0.34)} strokeWidth={0.75} strokeOpacity={a < 0.2 ? 0.28 : 0.5 + a * 0.4} /></>} /></Svg>; });
/* the chosen one lifts: light round it, a bright edge */
const Lift = memo(function Lift({k, c, p, w}: {k: string; c: string; p: Plan; w: number}) { const B = parts()[k]; return <Svg width={w} height={p.h}><Two p={p} f={q => <>{[15, 9, 4.5].map((r, i) => <Path key={r} d={B[q].d} fill="none" stroke={c} strokeWidth={r} strokeOpacity={[0.09, 0.14, 0.24][i]} strokeLinejoin="round" />)}<Path d={B[q].d} fill={tint(c, 0.16)} /><Path d={B[q].fib} fill="none" stroke={tint(c, 0.62)} strokeWidth={0.8} /><Path d={B[q].d} fill="none" stroke={tint(c, 0.7)} strokeWidth={0.9} /></>} /></Svg>; });

function Group({m, p, w, a, on, dim, go, rank, onPick}: {m: Share; p: Plan; w: number; a: number; on: boolean; dim: boolean; go: boolean; rank: number; onPick: () => void}) {
  const calm = useCalm(), light = useSharedValue(0), line = useSharedValue(0), full = useSharedValue(1), lift = useSharedValue(0), [was, setWas] = useState(false), q = p.L[m.k], d = calm ? 0 : 160 + rank * 130;
  useEffect(() => { if (!go) return; light.value = withDelay(d, withTiming(1, {duration: calm ? 200 : 520, easing: EASE})); line.value = calm ? 1 : withDelay(d + 120, withTiming(1, {duration: 620, easing: EASE})); }, [go]);
  useEffect(() => { if (on) setWas(true); lift.value = withTiming(on ? 1 : 0, {duration: on ? 180 : 130}); full.value = withTiming(dim ? 0.3 : 1, {duration: 200}); }, [on, dim]);
  const art = useAnimatedStyle(() => ({opacity: light.value * full.value})), lit = useAnimatedStyle(() => ({opacity: lift.value})), tag = useAnimatedStyle(() => ({opacity: light.value * (0.28 + 0.72 * full.value)}));
  const S = StyleSheet.absoluteFill;
  return <>
    <Animated.View style={[S, {pointerEvents: 'none'}, art]}><Muscle k={m.k} c={m.c} a={a} p={p} w={w} /></Animated.View>
    {was && <Animated.View style={[S, {pointerEvents: 'none', zIndex: 1}, lit]}><Lift k={m.k} c={m.c} p={p} w={w} /></Animated.View>}
    <Animated.View style={[S, {pointerEvents: 'none', zIndex: 2}, tag]}><Svg width={w} height={p.h}>{q.lines.map((l, i) => <Lead key={i} l={l} c={m.c} on={on} t={line} />)}</Svg></Animated.View>
    <Animated.View style={[{position: 'absolute', zIndex: 3, left: q.x, top: q.y, width: q.w, height: p.lh}, tag]}>
      <Press onPress={onPick} sound={null} haptic={null} hit={6} selected={on} label={`${m.l}, ${m.p} per cent. ${sets(m)}`} scale={0.95} style={{height: p.lh, alignItems: q.at}}><Count to={m.p} go={go} d={d} ms={700} size={p.num} f={v => Math.round(v) + '%'} /><Txt v="label" c={on ? C.ink : C.soft} numberOfLines={1}>{m.l}</Txt></Press>
    </Animated.View></>;
}
/* a fine line from the number to its muscle, with a dark edge so that it can be read across any colour */
function Lead({l: [x0, y0, x1, y1], c, on, t}: {l: [number, number, number, number]; c: string; on: boolean; t: {value: number}}) {
  const L = Math.hypot(x1 - x0, y1 - y0), d = `M${x0} ${y0}L${x1} ${y1}`, ap = useAnimatedProps(() => ({strokeDashoffset: L * (1 - t.value)})), hue = tint(c, 0.3);
  return <><AP d={d} stroke="#17101E" strokeOpacity={0.75} strokeWidth={on ? 5 : 4.4} strokeDasharray={`${L} ${L}`} animatedProps={ap} /><AP d={d} stroke={hue} strokeWidth={on ? 2.2 : 1.5} strokeDasharray={`${L} ${L}`} animatedProps={ap} /><Circle cx={x1} cy={y1} r={on ? 5 : 4.2} fill={hue} stroke="#17101E" strokeWidth={1.8} /></>;
}
const n = (v: number) => (v === 1 ? '1 set' : `${v} sets`);
export const sets = (m: Share) => (m.lead ? `Main muscle in ${n(m.lead)}.${m.help ? ` Helped in ${m.help}.` : ''}` : m.help ? `Helped in ${n(m.help)}.` : 'No sets in 4 weeks.');

/* Your body, front and back. Each muscle group has its own colour, and a line leads from its share to the place where it belongs */
export function BodyMap({items, w, sel, onSel}: {items: Share[]; w: number; sel: string | null; onSel: (k: string | null) => void}) {
  const box = useRef<any>(null), go = useSeen(box, 0.6), p = useMemo(() => plan(w), [w]), mx = Math.max(1, ...items.map(m => m.p)), rank = useMemo(() => [...items].sort((a, b) => b.p - a.p).map(m => m.k), [items]), cur = useRef(sel); cur.current = sel;
  const pick = (k: string | null) => { if (k === cur.current) return; cur.current = k; onSel(k); if (k) { hx.tick(); play('pluck', {rate: NOTE[Math.max(0, items.findIndex(m => m.k === k))], vol: 0.75}); } else { hx.tap(); play('tick'); } };
  const find = (x: number, y: number) => { const i = x < w / 2 ? 0 : 1; return groupAt(SIDES[i], (x - p.cx[i]) / p.s, (y - p.top) / p.s, 14 / p.s); };
  const over = (x: number, y: number) => { const k = find(x, y); if (k) pick(k); }, tap = (x: number, y: number) => { const k = find(x, y); pick(k === cur.current ? null : k); };
  const pan = Gesture.Pan().activeOffsetX([-6, 6]).failOffsetY([-12, 12]).onUpdate(e => runOnJS(over)(e.x, e.y)), press = Gesture.Tap().onEnd(e => runOnJS(tap)(e.x, e.y));
  return <View ref={box} style={{width: w, height: p.h}}><Skin p={p} w={w} />
    <GestureDetector gesture={Gesture.Race(pan, press)} touchAction="pan-y"><View style={[StyleSheet.absoluteFill, WEB && ({touchAction: 'pan-y', userSelect: 'none', cursor: 'pointer'} as any)]} /></GestureDetector>
    {items.map(m => <Group key={m.k} m={m} p={p} w={w} a={m.p ? 0.58 + 0.4 * (m.p / mx) : 0.1 /* no work, no light */} on={sel === m.k} dim={sel !== null && sel !== m.k} go={go} rank={rank.indexOf(m.k)} onPick={() => pick(sel === m.k ? null : m.k)} />)}</View>;
}
