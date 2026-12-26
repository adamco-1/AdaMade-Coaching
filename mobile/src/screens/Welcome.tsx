import React, {useEffect, useMemo, useRef, useState} from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {SharedValue, runOnJS, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming} from 'react-native-reanimated';
import Svg, {Path, Rect} from 'react-native-svg';
import {C, EASE, EASE_IO, F, PAD, SPRING} from '../theme';
import {lines, stage} from '../lib/glass';
import {Ans, DAYS, buildPlan} from '../lib/data';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {tierOf, useApp} from '../lib/store';
import {back, home} from '../nav';
import {Commit, Round} from '../ui/bits';
import {CHOICE, Choice} from '../ui/Choice';
import {Icon, Mark} from '../ui/Icon';
import {Glass} from '../ui/Glass';
import {From, Light} from '../ui/Light';
import {toast} from '../ui/fx';
import {Bar, Btn, Metal, Morph, Pop, Press, Rise, Row, Sq, THRU, Txt, WEB, useCalm, useFrame} from '../ui/kit';
import {DAYN} from '../ui/sheets';
import {DUST, Dust} from '../play/Dust';
import {HoldOrb, stay, useBreath} from './Breathe';

type Step = 'splash' | 'hello' | 'name' | 'goal' | 'level' | 'kit' | 'len' | 'sleep' | 'days' | 'build' | 'plan' | 'breath' | 'in';
const FLOW: Step[] = ['name', 'goal', 'level', 'kit', 'len', 'sleep', 'days', 'build', 'plan', 'breath'];
type Q = {k: 'goal' | 'level' | 'kit' | 'len' | 'sleep'; t: string; b: string; o: [string, string, string, string][]};
const ASK: Record<string, Q> = {
  goal: {k: 'goal', t: 'What are you\nhere for?', b: 'Pick the one that matters most right now.', o: [['strength', 'Get stronger', 'Heavier lifts, fewer reps', 'barbell'], ['muscle', 'Build muscle', 'Add size and shape', 'arm'], ['fat', 'Lose fat', 'Leaner, and still strong', 'fire'], ['fitness', 'Get fitter', 'More stamina, more energy', 'pulse']]},
  level: {k: 'level', t: 'Where are you\nstarting from?', b: 'Be honest. It sets your first weeks.', o: [['beginner', 'New to it', 'Less than 6 months of training', 'step1'], ['intermediate', 'Some experience', '6 months to 2 years', 'step2'], ['advanced', 'Experienced', 'More than 2 years', 'step3']]},
  kit: {k: 'kit', t: 'Where will\nyou train?', b: 'Every exercise is chosen to fit.', o: [['gym', 'Full gym', 'Bars, cables and machines', 'kettlebell'], ['home', 'Dumbbells at home', 'One pair is plenty', 'dumbbell'], ['body', 'Just my body', 'No equipment at all', 'body']]},
  len: {k: 'len', t: 'How long is\na session?', b: 'Rest is included.', o: [['30', '30 minutes', 'Short and focused', 'min30'], ['45', '45 minutes', 'The standard program', 'min45'], ['60', '60 minutes', 'Extra work at the end', 'min60']]},
  sleep: {k: 'sleep', t: 'How much do\nyou sleep?', b: 'Muscle is built at night.', o: [['low', 'Under 6 hours', 'We will start gently', 'moon1'], ['mid', '6 to 7 hours', 'Nearly there', 'moon2'], ['good', '7 hours or more', 'You recover well', 'moon3']]},
};
export function Welcome() {
  const s = useApp(), again = !!s.name, {w, h, top, bottom} = useFrame(), [st, setSt] = useState<Step>(again ? 'goal' : 'splash'), [a, setA] = useState<Ans>(s.ans), [picked, setPicked] = useState<Record<string, boolean>>({}), [name, setName] = useState(s.name), busy = useRef(false), calm = useCalm(), wait = useRef<any>(0);
  /* changing the answers later: you can leave at any step, and your old answers and program stay as they are */
  const leave = () => { clearTimeout(wait.current); if (!s.onboarded) s.set({onboarded: true}); toast('Your program stays as it was.'); back(); };
  useEffect(() => () => clearTimeout(wait.current), []);
  const i = FLOW.indexOf(st), go = (n: Step) => { busy.current = false; setSt(n); }, next = () => { if (st === 'plan' && again) { s.replan(a); toast('Your program is updated.', 'check'); home(); return; } go(FLOW[i + 1]); }, prev = () => { clearTimeout(wait.current); if (st === 'goal' && again) { leave(); return; } go(i <= 0 ? 'hello' : st === 'plan' ? 'days' : FLOW[i - 1]); };
  const end = () => { go('in'); setTimeout(() => { s.finishOnboarding(name.trim() || 'Friend', a, 7); home(); }, 1500); };
  const days = +a.days, from: From = st === 'build' ? 'bottom' : st === 'days' || st === 'in' || st === 'breath' ? 'full' : 'top', power = st === 'splash' ? 0.25 : st === 'hello' ? 1 : st === 'days' ? 0.34 + (days - 2) * 0.11 : st === 'build' ? 0.9 : st === 'plan' ? 0.9 : st === 'breath' ? 0.62 : st === 'in' ? 1 : 0.3 + i * 0.09;
  return (
    <KeyboardAvoidingView style={{flex: 1, backgroundColor: C.bg}} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {st !== 'hello' && <Light tone={st === 'plan' ? 'done' : st === 'breath' ? 'rest' : st === 'days' ? (['lantern', 'blossom', 'ember', 'solar'] as const)[days - 2] : 'lantern'} h={h} from={from} power={power} quick={st === 'days' || st === 'in'}/>}
      {st === 'splash' ? <Splash done={() => go('hello')} /> : st === 'hello' ? <Hello go={() => { play('log'); go(again ? 'goal' : 'name'); }} /> : st === 'in' ? <View style={{flex: 1, justifyContent: 'center', paddingHorizontal: PAD}}><Metal center max={64} kind="white">{`Welcome\n${name.trim() || 'in'}`}</Metal></View> : st === 'build' ? <Build done={next} /> : (
        <View style={{flex: 1, paddingTop: top + 8, paddingBottom: Math.max(18, bottom)}}>
          <Row style={{gap: 16, height: 44, paddingHorizontal: PAD}}><Round n="back" label="Back" onPress={prev} bg="rgba(12,8,19,.36)" /><View style={{flex: 1}}><Bar v={(i + 1) / FLOW.length} from={i / FLOW.length} h={4} c={C.btn} bg="rgba(255,232,224,.2)" /></View>{again ? <Round n="close" label="Close and keep my program" onPress={leave} bg="rgba(12,8,19,.36)" /> : <View style={{width: 44}} />}</Row>
          <View key={st} style={{flex: 1}}>
            {st === 'name' && <Name v={name} set={setName} next={next} />}
            {ASK[st] && <Ask q={ASK[st]} v={picked[st] || again ? (a as any)[ASK[st].k] : ''} pick={v => { if (busy.current) return; busy.current = true; clearTimeout(wait.current); setA(q => ({...q, [ASK[st].k]: v})); setPicked(q => ({...q, [st]: true})); wait.current = setTimeout(next, calm ? 320 : DUST ? 1050 : CHOICE); }} />}
            {st === 'days' && <Days v={a.days} set={d => setA(q => ({...q, days: d}))} done={() => setTimeout(next, 420)} />}
            {st === 'plan' && <Plan a={a} go={next} again={again} />}
            {st === 'breath' && <Breath end={end} />}
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

/* the mark draws itself: two plates land, then one breath joins them */
const AP = Animated.createAnimatedComponent(Path);
function Splash({done}: {done: () => void}) {
  const calm = useCalm(), d = useSharedValue(0), p1 = useSharedValue(0), p2 = useSharedValue(0);
  useEffect(() => { p1.value = withDelay(150, withSpring(1, SPRING.soft)); p2.value = withDelay(330, withSpring(1, SPRING.soft)); d.value = withDelay(620, withTiming(1, {duration: 900, easing: EASE_IO})); const t = setTimeout(done, calm ? 700 : 2100); return () => clearTimeout(t); }, []);
  const ap = useAnimatedProps(() => ({strokeDashoffset: 80 * (1 - d.value), strokeOpacity: d.value > 0.01 ? 1 : 0})), a = useAnimatedStyle(() => ({transform: [{translateY: (1 - p1.value) * -50}], opacity: p1.value})), b = useAnimatedStyle(() => ({transform: [{translateY: (1 - p2.value) * 50}], opacity: p2.value})), S = StyleSheet.absoluteFill, z = 170;
  return <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><View style={{width: z, height: z, transform: [{rotate: '-16deg'}]}}>
    <Animated.View style={[S, a]}><Svg width={z} height={z} viewBox="0 0 120 120"><Rect x="14" y="32" width="18" height="56" rx="9" fill="#fff" /></Svg></Animated.View><Animated.View style={[S, b]}><Svg width={z} height={z} viewBox="0 0 120 120"><Rect x="88" y="32" width="18" height="56" rx="9" fill="#fff" /></Svg></Animated.View>
    <View style={S}><Svg width={z} height={z} viewBox="0 0 120 120"><AP d="M30 60C40.900 76 49.100 76 60 60S79.100 44 90 60" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray="80 80" animatedProps={ap} /></Svg></View></View></View>;
}
/* The way in. A ball of glass waits at the foot of the screen. Pull it up and the light follows; the next headline can only be read through it.
   Let go early and it all runs backwards. Past halfway it settles into a small round button, and only then do the choices appear. */
function Hello({go}: {go: () => void}) {
  const st = useApp(), {w, h, top, bottom} = useFrame(), calm = useCalm(), q = useMemo(() => stage(w, h, top), [w, h, top]), L = useMemo(() => lines(w, h, q.y1), [w, h, q]), [on, setOn] = useState(false), [plain, setPlain] = useState(false), once = useRef(false);
  const x = useSharedValue(w / 2), y = useSharedValue(q.y0), s = useSharedValue(0), enter = useSharedValue(calm ? 1 : 0), ox = useSharedValue(0), oy = useSharedValue(0), past = useSharedValue(false), veil = useSharedValue(0);
  useEffect(() => { enter.value = withDelay(60, withTiming(1, {duration: calm ? 1 : 1900, easing: EASE})); }, []);
  useEffect(() => { x.value = w / 2; y.value = on ? q.y1 : q.y0; }, [q]);
  const say = (up: boolean) => { hx[up ? 'firm' : 'soft'](); play(up ? 'pop1' : 'tick', {vol: 0.7}); }, land = () => { hx.win(); play('log', {vol: 0.8}); setOn(true); }, leave = () => { hx.soft(); setOn(false); };
  const open = () => { if (once.current && on) return; once.current = true; if (calm) { veil.value = withSequence(withTiming(1, {duration: 150}), withDelay(60, withTiming(0, {duration: 220}))); setTimeout(() => { y.value = q.y1; s.value = 1; land(); }, 170); return; } play('whoosh', {vol: 0.5}); y.value = withTiming(q.y1, {duration: 1500, easing: EASE_IO}); s.value = withDelay(980, withSpring(1, SPRING.soft)); setTimeout(land, 1180); };
  const g = Gesture.Pan().activeOffsetY([-5, 5]).activeOffsetX([-8, 8]).onStart(() => { ox.value = x.value; oy.value = y.value; past.value = on; if (on) s.value = withSpring(0.84, SPRING.soft); })
    .onUpdate(e => { x.value = ox.value + e.translationX; y.value = Math.min(q.y0 + 26, oy.value + e.translationY); const p = (q.y0 - y.value) / (q.y0 - q.y1) > (on ? 0.34 : 0.38); if (p !== past.value) { past.value = p; runOnJS(say)(p); } })
    .onEnd(e => { const p = (q.y0 - y.value) / (q.y0 - q.y1), up = on ? !(p < 0.34 || e.velocityY > 1400) : p > 0.38 || e.velocityY < -650, v = {velocity: e.velocityY}; x.value = withSpring(w / 2, {...SPRING.soft, velocity: e.velocityX}); y.value = withSpring(up ? q.y1 : q.y0, {...SPRING.soft, ...v}); s.value = withSpring(up ? 1 : 0, SPRING.soft); if (up !== on) runOnJS(up ? land : leave)(); });
  const poke = () => { hx.soft(); play('pop2', {vol: 0.6}); if (!calm) s.value = withSequence(withTiming(0.9, {duration: 90}), withSpring(1, SPRING.joy)); };
  const tap = Gesture.Tap().maxDistance(8).onEnd(e => { if (!on) runOnJS(open)(); else if (Math.hypot(e.x - w / 2, e.y - q.y1) < 56) runOnJS(poke)(); });
  const hint = useAnimatedStyle(() => ({opacity: Math.max(0, enter.value * 3 - 2) * Math.max(0, 1 - ((q.y0 - y.value) / (q.y0 - q.y1)) * 7)})), mark = useAnimatedStyle(() => ({opacity: Math.max(0, s.value * 3 - 2), transform: [{translateX: x.value - w / 2}, {translateY: y.value - q.y1}, {scale: 0.7 + 0.3 * s.value}]})), vs = useAnimatedStyle(() => ({opacity: veil.value})), A = StyleSheet.absoluteFill;
  return <View style={{flex: 1}}>
    {plain ? <><Light tone="lantern" h={h} from={on ? 'top' : 'bottom'} power={0.9} /><View key={on ? 1 : 0} style={{position: 'absolute', left: PAD, right: PAD, top: on ? q.y1 + 60 : h * 0.2}}><Metal center max={56}>{on ? 'Start Making\n*Progress.*' : 'Stop Starting\nOver.'}</Metal></View></> : <Glass q={q} x={x} y={y} s={s} enter={enter} calm={calm} onFail={() => setPlain(true)} />}
    <GestureDetector gesture={Gesture.Race(g, tap)}><View accessible accessibilityRole={on ? 'header' : 'button'} accessibilityLabel={on ? 'Start Making Progress.' : 'Stop Starting Over. Swipe up, or tap, to begin'} accessibilityActions={[{name: 'activate'}]} onAccessibilityAction={open} onAccessibilityTap={open} {...(WEB ? {tabIndex: on ? -1 : 0, onKeyDown: (e: any) => { if (!on && (e.nativeEvent.key === 'Enter' || e.nativeEvent.key === ' ')) { e.preventDefault(); open(); } }} : null) as any} style={[A, WEB && ({touchAction: 'none', cursor: on ? 'default' : 'grab', userSelect: 'none', outlineStyle: 'none'} as any)]} /></GestureDetector>
    <Animated.View style={[{position: 'absolute', left: 0, right: 0, bottom: Math.max(26, bottom + 8), alignItems: 'center', pointerEvents: 'none'}, hint]}><Icon n="up" s={22} c="#fff" w={2.2} /><Txt v="med" c="rgba(255,232,224,.86)" style={{marginTop: 4}}>Swipe up to begin</Txt></Animated.View>
    <Animated.View style={[{position: 'absolute', left: w / 2 - 20, top: q.y1 - 20, pointerEvents: 'none'}, mark]}><Mark s={40} bg={false} /></Animated.View>
    {on && <View style={[THRU.fill, {justifyContent: 'flex-end', paddingHorizontal: PAD, paddingBottom: Math.max(18, bottom)}]}>
      <View style={{position: 'absolute', left: PAD, right: PAD, top: L[3].y + L[3].size * 0.42, pointerEvents: 'none'}}><Rise soft d={420}><Txt center size={17} c={C.soft} style={{lineHeight: 25}}>Calm coaching, one session at a time.</Txt></Rise></View>
      <Rise d={760} style={{gap: 9}}><Btn title="Get started" onPress={go} /><Btn kind="dark" title="Look around as Sam, week 8" onPress={() => { st.startSample(); home(); }} /></Rise></View>}
    <Animated.View style={[A, {backgroundColor: C.bg, pointerEvents: 'none'}, vs]} />
  </View>;
}
/* the question, the line and the button stand together at the top, above any keyboard */
function Name({v, set, next}: {v: string; set: (s: string) => void; next: () => void}) {
  return <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingHorizontal: PAD, paddingBottom: 12}}><View style={{marginTop: 28}}><Metal max={36}>{'What should\nI *call* you?'}</Metal></View>
    <Rise d={200} style={{marginTop: 20}}><TextInput value={v} onChangeText={t => set(t.slice(0, 14))} placeholder="Your name" placeholderTextColor="rgba(239,230,228,.34)" accessibilityLabel="Your first name" autoCapitalize="words" autoCorrect={false} returnKeyType="done" onFocus={stay} onSubmitEditing={() => v.trim() && next()} style={[{fontFamily: F.display, fontSize: 34, letterSpacing: -1.2, color: C.ink, width: '100%', height: 60}, WEB && ({outlineStyle: 'none', caretColor: C.btn} as any)]} /><View style={{height: 1.5, backgroundColor: 'rgba(255,232,224,.22)'}} /></Rise>
    <Rise d={300} style={{marginTop: 24}}><Btn title="Continue" disabled={!v.trim()} onPress={next} /></Rise></ScrollView>;
}
/* The answers: large boxes under the question, one icon each. ui/Choice is one box. In the browser, dust under the boxes makes a picture of the answer (play/Dust). */
function Ask({q, v, pick}: {q: Q; v: string; pick: (v: string) => void}) {
  const {w, h, top, bottom} = useFrame(), [hit, setHit] = useState(''), sm = h < 740, n = q.o.length, gap = sm ? 10 : 12, free = h - top - 52 - (sm ? 20 : 28) - 118 - (sm ? 18 : 24) - Math.max(18, bottom), z = Math.round(Math.max(h < 600 && n > 3 ? 66 : h < 700 ? 74 : 84, Math.min(112, (free - gap * (n - 1) - DUST) / (DUST ? n : 4)))), r = Math.min(36, z / 3.2), pad = sm ? 14 : 18, tile = Math.min(60, z - pad * 2), room = Math.min(210, free - z * n - gap * (n - 1) - 4), now = hit || v;
  return <View style={{flex: 1}}><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: PAD, paddingBottom: 4}}><View style={{marginTop: sm ? 20 : 28}}><Metal max={36}>{q.t}</Metal><Rise d={140}><Txt c={C.soft} size={h < 620 ? 15 : 16} style={{marginTop: 10}}>{q.b}</Txt></Rise></View>
    <View style={{gap, marginTop: sm ? 18 : 24}}>{q.o.map(([k, t, b, ic], i) => <Rise key={k} i={i} d={200}><Choice t={t} b={b} ic={ic} n={i} on={v === k} dim={!!hit && hit !== k} w={w - PAD * 2} z={z} r={r} pad={pad} tile={tile} sm={sm} onPick={() => { if (hit) return; setHit(k); pick(k); }} /></Rise>)}</View></ScrollView>
    {DUST > 0 && room >= 56 && <View style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: room, pointerEvents: 'none'}}><Dust w={w} h={room} pic={now || 'wave'} n={Math.max(0, q.o.findIndex(o => o[0] === now))} /></View>}</View>;
}

/* one enormous number. The room gets warmer as it climbs. */
const WORD: Record<string, string> = {2: 'A steady start', 3: 'A proper rhythm', 4: 'Real momentum', 5: 'All in'};
function Days({v, set, done}: {v: Ans['days']; set: (d: Ans['days']) => void; done: () => void}) {
  const {w, h} = useFrame(), sm = h < 740, gap = w * 0.56, x = useSharedValue(+v - 2), s0 = useSharedValue(0), cur = useRef(+v);
  const on = (k: number) => { if (k !== cur.current) { cur.current = k; hx.firm(); play('tick', {rate: 0.7 + (k - 2) * 0.2}); set(String(k) as Ans['days']); } };
  const g = Gesture.Pan().activeOffsetX([-6, 6]).onBegin(() => { s0.value = x.value; }).onUpdate(e => { x.value = Math.max(-0.25, Math.min(3.25, s0.value - e.translationX / gap)); runOnJS(on)(Math.max(2, Math.min(5, Math.round(x.value) + 2))); }).onFinalize(e => { const k = Math.max(0, Math.min(3, Math.round(x.value - e.velocityX / 2600))); runOnJS(on)(k + 2); x.value = withSpring(k, SPRING.settle); });
  const jump = (k: number) => { x.value = withSpring(k - 2, SPRING.settle); on(k); };
  return <View style={{flex: 1}}><View style={{marginTop: sm ? 20 : 36, paddingHorizontal: PAD}}><Metal max={36} kind="white">{'How often will\nyou train?'}</Metal></View>
    <GestureDetector gesture={g}><View accessible accessibilityRole="adjustable" accessibilityLabel="Days a week" accessibilityValue={{min: 2, max: 5, now: +v}} accessibilityActions={[{name: 'increment'}, {name: 'decrement'}]} onAccessibilityAction={e => jump(Math.max(2, Math.min(5, cur.current + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))} style={[{flex: 1, justifyContent: 'center', overflow: 'hidden'}, WEB && ({touchAction: 'pan-y', userSelect: 'none', cursor: 'grab'} as any)]}>{[2, 3, 4, 5].map(k => <Huge key={k} k={k} x={x} gap={gap} size={Math.min(260, h * 0.34)} />)}</View></GestureDetector>
    <Row style={{justifyContent: 'center', gap: 6}}>{[2, 3, 4, 5].map(k => <Press key={k} onPress={() => jump(k)} label={`${k} days`} hit={4} style={{height: 44, width: 40, alignItems: 'center', justifyContent: 'center'}}><Dot on={+v === k} /></Press>)}</Row>
    <View style={{paddingHorizontal: PAD}}><Morph k={v} style={{height: 56}}><Txt v="h2" size={22} center>{WORD[v]}</Txt><Txt center c={C.soft} style={{marginTop: 3}}>{DAYS[v].map(d => DAYN[d].slice(0, 3)).join(', ')} to begin with</Txt></Morph><View style={{height: sm ? 14 : 24}} /><Commit width={w - PAD * 2} title={`Drag to commit to ${v} days`} onDone={done} /></View></View>;
}
/* the dot of the chosen number grows into a small bar */
function Dot({on}: {on: boolean}) {
  const p = useSharedValue(on ? 1 : 0), st = useAnimatedStyle(() => ({width: 7 + 19 * p.value, opacity: 0.4 + 0.6 * Math.min(1, p.value)})); useEffect(() => { p.value = withSpring(on ? 1 : 0, SPRING.joy); }, [on]);
  return <Animated.View style={[{height: 7, borderRadius: 7, backgroundColor: C.btn}, st]} />;
}
function Huge({k, x, gap, size}: {k: number; x: SharedValue<number>; gap: number; size: number}) {
  const st = useAnimatedStyle(() => { const d = k - 2 - x.value, a = Math.min(1, Math.abs(d)); return {opacity: 1 - a * 0.7, transform: [{translateX: d * gap}, {scale: 1 - a * 0.42}]}; });
  return <Animated.View style={[{position: 'absolute', left: 0, right: 0, alignItems: 'center'}, st]}><Txt v="num" size={size} center style={{lineHeight: size * 1.05}}>{k}</Txt></Animated.View>;
}

/* light climbs from the floor while the program is put together */
function Build({done}: {done: () => void}) {
  const {h} = useFrame(), T = ['Choosing\nyour lifts', 'Setting\nthe pace', 'Placing\nyour rest'], [k, setK] = useState(0);
  useEffect(() => { play('whoosh'); const t = [1, 2].map(n => setTimeout(() => { hx.firm(); play('tick', {rate: 0.8 + n * 0.2}); setK(n); }, n * 1400)); t.push(setTimeout(() => { hx.win(); play('win'); done(); }, 4300)); return () => t.forEach(clearTimeout); }, []);
  return <View style={{flex: 1, justifyContent: 'center', paddingHorizontal: PAD}}><View key={k}><Metal center max={52}>{T[k]}</Metal></View><View style={{position: 'absolute', left: PAD + 60, right: PAD + 60, bottom: h * 0.1}}><Bar v={(k + 1) / 3} h={4} c={C.btn} bg="rgba(255,232,224,.24)" /></View></View>;
}
function Plan({a, go, again}: {a: Ans; go: () => void; again: boolean}) {
  const s = useApp(), p = buildPlan(a), T = tierOf(s), {h} = useFrame(), sm = h < 740;
  return <View style={{flex: 1, paddingHorizontal: PAD}}><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 14}}><View style={{marginTop: sm ? 14 : 36}}><Metal max={40} kind="mint">{`Your ${a.days} day\n*program*`}</Metal><Rise d={160}><Txt c={C.soft} style={{marginTop: 10}}>{T.weeks} weeks, {+a.days * T.weeks} sessions. You can move any day later.</Txt></Rise></View>
    <Sq r={36} fill="rgba(23,16,30,.86)" style={{paddingHorizontal: 18, paddingVertical: 4, marginTop: sm ? 16 : 26}}>{p.map((d, i) => <Rise key={d.name} i={i} d={260}><Row style={{gap: 16, paddingVertical: sm ? 13 : 16, borderTopWidth: i ? 1 : 0, borderColor: C.line}}><View style={{width: 30, height: 30, borderRadius: 30, backgroundColor: 'rgba(143,227,207,.16)', alignItems: 'center', justifyContent: 'center'}}><Txt v="num" size={14} c={C.mint}>{i + 1}</Txt></View><View style={{flex: 1}}><Txt v="h3">{d.name}</Txt><Txt v="small" c={C.faint} numberOfLines={1}>{d.ex.slice(0, 3).map(e => e.n).join(', ')}</Txt></View></Row></Rise>)}</Sq></ScrollView><Rise d={600}><Btn title={again ? 'Use this program' : 'Use this plan'} onPress={go} /></Rise></View>;
}
function Breath({end}: {end: () => void}) {
  const {w, h} = useFrame(), sm = h < 740, B = useBreath(1, () => { hx.win(); play('glow'); end(); }), T = {idle: 'One breath first', in: 'Breathe in', full: 'Let go', out: 'Breathe out'}[B.ph], S = {idle: 'Press and hold as you breathe in', in: 'slowly, for four', full: 'and let it all out', out: 'softly, for six'}[B.ph];
  return <View style={{flex: 1, paddingHorizontal: PAD}}><View style={{height: sm ? 100 : 150, justifyContent: 'flex-end'}}><Morph k={T}><Txt v="h1" size={30} center>{T}</Txt><Txt center size={17} c={C.soft} style={{marginTop: 6}}>{S}</Txt></Morph></View><View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><HoldOrb B={B} size={Math.min(w - 60, h * 0.44)} /></View>
    <Row style={{justifyContent: 'center', gap: 26, opacity: B.ph === 'idle' ? 1 : 0}}><Press onPress={B.guide} disabled={B.ph !== 'idle'} label="Guide me without holding" style={{height: 48, justifyContent: 'center'}}><Txt v="label" size={15} c={C.soft}>Guide me</Txt></Press><Press onPress={end} disabled={B.ph !== 'idle'} label="Skip the breath" style={{height: 48, justifyContent: 'center'}}><Txt v="label" size={15} c={C.soft}>Skip</Txt></Press></Row></View>;
}
