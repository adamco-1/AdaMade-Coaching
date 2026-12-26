import React, {ReactNode, memo, useEffect, useRef} from 'react';
import {BackHandler, Pressable, ScrollView, StyleSheet, View} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {runOnJS, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming} from 'react-native-reanimated';
import {create} from 'zustand';
import {C, EASE, SPRING} from '../theme';
import {Sq, THRU, Txt, WEB, useCalm, useFrame} from './kit';
import {Icon} from './Icon';

/* Things that float above every screen: sheets, toasts, sparks and flying XP. */
type Spark = {id: number; x: number; y: number; n: number; r: number; c: string[]};
type Fly = {id: number; x: number; y: number; tx: number; ty: number; text: string; c: string};
type S = {sheet: {node: ReactNode; full?: boolean} | null; toast: {id: number; text: string; icon?: string} | null; sparks: Spark[]; flies: Fly[]; ox: number; oy: number};
export const useFx = create<S>(() => ({sheet: null, toast: null, sparks: [], flies: [], ox: 0, oy: 0}));
let uid = 1;
export const openSheet = (node: ReactNode, full = false) => useFx.setState({sheet: {node, full}});
let closer: (() => void) | null = null;
export const closeSheet = () => (closer ? closer() : useFx.setState({sheet: null}));
let tt: any;
export const toast = (text: string, icon?: string) => { clearTimeout(tt); useFx.setState({toast: {id: uid++, text, icon}}); tt = setTimeout(() => useFx.setState({toast: null}), 4100); };
const BRAND = [C.coral, C.gold, C.peach, C.violet, '#fff'];
export const spark = (x: number, y: number, n = 16, r = 90, c = BRAND) => { const id = uid++; useFx.setState(s => ({sparks: [...s.sparks, {id, x, y, n, r, c}]})); setTimeout(() => useFx.setState(s => ({sparks: s.sparks.filter(q => q.id !== id)})), 1100); };
export const fly = (x: number, y: number, tx: number, ty: number, text: string, c = C.gold) => { const id = uid++; useFx.setState(s => ({flies: [...s.flies, {id, x, y, tx, ty, text, c}]})); setTimeout(() => useFx.setState(s => ({flies: s.flies.filter(q => q.id !== id)})), 1300); };
/* centre of a view, inside the app frame */
export const centre = (ref: React.RefObject<any>, f: (x: number, y: number) => void) => { const {ox, oy} = useFx.getState(); ref.current?.measureInWindow?.((x: number, y: number, w: number, h: number) => f(x - ox + w / 2, y - oy + h / 2)); };

const Dot = memo(function Dot({a, r, c, s, d}: {a: number; r: number; c: string; s: number; d: number}) {
  const p = useSharedValue(0); useEffect(() => { p.value = withDelay(d, withTiming(1, {duration: 820, easing: EASE})); }, []);
  const st = useAnimatedStyle(() => ({opacity: p.value === 0 ? 0 : 1 - Math.max(0, (p.value - 0.55) / 0.45), transform: [{translateX: Math.cos(a) * r * p.value}, {translateY: Math.sin(a) * r * p.value + 26 * p.value * p.value}, {scale: 1 - p.value * 0.6}]}));
  return <Animated.View style={[{position: 'absolute', width: s, height: s, left: -s / 2, top: -s / 2, borderRadius: s, backgroundColor: c}, st]} />;
});
const FlyIt = memo(function FlyIt({x, y, tx, ty, text, c}: Fly) {
  const p = useSharedValue(0), o = useSharedValue(0); useEffect(() => { o.value = withSpring(1, SPRING.joy); p.value = withDelay(380, withTiming(1, {duration: 640, easing: EASE})); }, []);
  const st = useAnimatedStyle(() => ({opacity: Math.min(1, o.value) * (1 - Math.max(0, (p.value - 0.8) / 0.2)), transform: [{translateX: x + (tx - x) * p.value - 60}, {translateY: y - 26 * o.value + (ty - y) * p.value * p.value}, {scale: (0.6 + 0.4 * o.value) * (1 - p.value * 0.4)}]}));
  return <Animated.View style={[{position: 'absolute', width: 120, alignItems: 'center'}, st]}><Txt v="h3" size={22} c={c}>{text}</Txt></Animated.View>;
});

function Sheet({node, full}: {node: ReactNode; full?: boolean}) {
  const {h, bottom, top} = useFrame(), y = useSharedValue(h), calm = useCalm(), done = useRef(false), G = 6;
  const end = () => useFx.setState({sheet: null});
  const close = () => { if (done.current) return; done.current = true; closer = null; y.value = withTiming(h, {duration: 280, easing: EASE}, () => { runOnJS(end)(); }); };
  useEffect(() => { closer = close; y.value = calm ? withTiming(0, {duration: 1}) : withSpring(0, {damping: 28, stiffness: 240, mass: 0.9}); const b = WEB ? null : BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; }); const k = (e: any) => e.key === 'Escape' && close(); if (WEB) window.addEventListener('keydown', k); return () => { b?.remove(); if (WEB) window.removeEventListener('keydown', k); if (closer === close) closer = null; }; }, []);
  const pan = Gesture.Pan().onUpdate(e => { y.value = e.translationY > 0 ? e.translationY : e.translationY / 8; }).onEnd(e => { if (e.translationY > 110 || e.velocityY > 700) runOnJS(close)(); else y.value = withSpring(0, SPRING.settle); });
  const st = useAnimatedStyle(() => ({transform: [{translateY: Math.max(-20, y.value)}]})), dim = useAnimatedStyle(() => ({opacity: Math.max(0, 1 - y.value / (h * 0.7))}));
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, {backgroundColor: 'rgba(7,4,11,.8)'}, WEB && ({backgroundColor: 'rgba(7,4,11,.6)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)'} as any), dim]}><Pressable accessibilityLabel="Close" style={{flex: 1}} onPress={close} /></Animated.View>
      <Animated.View style={[{position: 'absolute', left: G, right: G, bottom: Math.max(G, bottom - 16), maxHeight: h - top - 14, height: full ? h - top - 14 : undefined}, st]}>
        <Sq r={44} fill="#1C1523" stroke="rgba(255,232,224,.10)" style={{paddingBottom: 18, flexShrink: 1, flexGrow: full ? 1 : 0, overflow: 'hidden', borderRadius: 40}}>
          <GestureDetector gesture={pan}><View style={[{height: 58, justifyContent: 'center', alignItems: 'center', zIndex: 2}, WEB && ({touchAction: 'none', cursor: 'grab'} as any)]}><View style={{width: 36, height: 4, borderRadius: 4, backgroundColor: C.line2, marginBottom: 24}} />
            <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close" style={{position: 'absolute', right: 10, top: 8, width: 48, height: 48, alignItems: 'center', justifyContent: 'center'}}><View style={{width: 36, height: 36, borderRadius: 36, backgroundColor: 'rgba(255,232,224,.09)', alignItems: 'center', justifyContent: 'center'}}><Icon n="close" s={18} c={C.soft} w={2.2} /></View></Pressable></View></GestureDetector>
          {node}
        </Sq>
      </Animated.View>
    </View>
  );
}
export const SheetScroll = ({children, pad = 24}: {children: ReactNode; pad?: number}) => <ScrollView showsVerticalScrollIndicator={false} style={{flexShrink: 1, marginTop: -52}} contentContainerStyle={{paddingTop: 52, paddingHorizontal: pad, paddingBottom: 12}}>{children}</ScrollView>;
function Toast({text, icon}: {text: string; icon?: string}) {
  const {top} = useFrame(), p = useSharedValue(0); useEffect(() => { p.value = withSpring(1, SPRING.settle); }, []);
  const st = useAnimatedStyle(() => ({opacity: p.value, transform: [{translateY: (1 - p.value) * -30}]}));
  return <Animated.View accessibilityLiveRegion="polite" style={[{position: 'absolute', top: top + 8, left: 20, right: 20, alignItems: 'center', pointerEvents: 'none'}, st]}><View style={{flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: '#2E2433', borderWidth: 1, borderColor: 'rgba(255,232,224,.1)', borderRadius: 999, paddingLeft: icon ? 14 : 20, paddingRight: 20, paddingVertical: 11}}>{icon && <Icon n={icon} s={20} c={C.gold} />}<Txt v="label" size={15} style={{flexShrink: 1}}>{text}</Txt></View></Animated.View>;
}
export function FxHost() {
  const {sheet, toast: t, sparks, flies} = useFx(), calm = useCalm(), box = useRef<any>(null);
  return (
    <View ref={box} onLayout={() => setTimeout(() => box.current?.measureInWindow?.((x: number, y: number) => useFx.setState({ox: x || 0, oy: y || 0})), 0)} style={THRU.fill}>
      {sheet && <Sheet key="s" node={sheet.node} full={sheet.full} />}
      <View style={[StyleSheet.absoluteFill, {pointerEvents: 'none'}]}>
        {!calm && sparks.map(q => <View key={q.id} style={{position: 'absolute', left: q.x, top: q.y}}>{Array.from({length: q.n}, (_, i) => <Dot key={i} a={(i / q.n) * 6.283 + (i % 3) * 0.21} r={q.r * (0.62 + ((i * 37) % 40) / 100)} c={q.c[i % q.c.length]} s={4 + ((i * 7) % 6)} d={(i % 4) * 16} />)}</View>)}
        {flies.map(q => <FlyIt key={q.id} {...q} />)}
      </View>
      {t && <Toast key={t.id} text={t.text} icon={t.icon} />}
    </View>
  );
}
