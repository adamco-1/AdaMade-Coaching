import React, {useEffect, useRef, useState} from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {SharedValue, runOnJS, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming} from 'react-native-reanimated';
import Svg, {Path, Rect} from 'react-native-svg';
import {C, EASE_IO, F, LIGHTS, PAD, SPRING} from '../theme';
import {Ans, DAYS, buildPlan} from '../lib/data';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {tierOf, useApp} from '../lib/store';
import {home} from '../nav';
import {Commit, Round} from '../ui/bits';
import {Cloud} from '../ui/Cloud';
import {Icon} from '../ui/Icon';
import {From, Light} from '../ui/Light';
import {toast} from '../ui/fx';
import {Bar, Btn, Metal, Morph, Pop, Press, Rise, Row, Sq, Txt, WEB, useCalm, useFrame} from '../ui/kit';
import {DAYN} from '../ui/sheets';
import {HoldOrb, useBreath} from './Breathe';

type Step = 'splash' | 'hello' | 'name' | 'goal' | 'level' | 'kit' | 'len' | 'sleep' | 'days' | 'build' | 'plan' | 'breath' | 'in';
const FLOW: Step[] = ['name', 'goal', 'level', 'kit', 'len', 'sleep', 'days', 'build', 'plan', 'breath'];
type Q = {k: 'goal' | 'level' | 'kit' | 'len' | 'sleep'; t: string; b: string; o: [string, string, string][]};
const ASK: Record<string, Q> = {
  goal: {k: 'goal', t: 'What are you\nhere for?', b: 'Pick the one that matters most right now.', o: [['strength', 'Get stronger', 'Heavier lifts, fewer reps'], ['muscle', 'Build muscle', 'Add size and shape'], ['fat', 'Lose fat', 'Leaner, and still strong'], ['fitness', 'Get fitter', 'More stamina, more energy']]},
  level: {k: 'level', t: 'Where are you\nstarting from?', b: 'Be honest. It sets your first weeks.', o: [['beginner', 'New to it', 'Less than 6 months of training'], ['intermediate', 'Some experience', '6 months to 2 years'], ['advanced', 'Experienced', 'More than 2 years']]},
  kit: {k: 'kit', t: 'Where will\nyou train?', b: 'Every exercise is chosen to fit.', o: [['gym', 'Full gym', 'Bars, cables and machines'], ['home', 'Dumbbells at home', 'One pair is plenty'], ['body', 'Just my body', 'No equipment at all']]},
  len: {k: 'len', t: 'How long is\na session?', b: 'Rest is included.', o: [['30', '30 minutes', 'Short and focused'], ['45', '45 minutes', 'The standard programme'], ['60', '60 minutes', 'Extra work at the end']]},
  sleep: {k: 'sleep', t: 'How much do\nyou sleep?', b: 'Muscle is built at night.', o: [['low', 'Under 6 hours', 'We will start gently'], ['mid', '6 to 7 hours', 'Nearly there'], ['good', '7 hours or more', 'You recover well']]},
};
export function Welcome() {
  const s = useApp(), again = !!s.name, {w, h, top, bottom} = useFrame(), [st, setSt] = useState<Step>(again ? 'goal' : 'splash'), [a, setA] = useState<Ans>(s.ans), [picked, setPicked] = useState<Record<string, boolean>>({}), [name, setName] = useState(s.name), busy = useRef(false);
  const i = FLOW.indexOf(st), go = (n: Step) => { busy.current = false; setSt(n); }, next = () => { if (st === 'plan' && again) { s.replan(a); toast('Your programme is updated.', 'check'); home(); return; } go(FLOW[i + 1]); }, prev = () => go(st === 'goal' && again ? 'goal' : i <= 0 ? 'hello' : st === 'plan' ? 'days' : FLOW[i - 1]);
  const end = () => { go('in'); setTimeout(() => { s.finishOnboarding(name.trim() || 'Friend', a, 7); home(); }, 1500); };
  const days = +a.days, from: From = st === 'build' ? 'bottom' : st === 'days' || st === 'in' || st === 'breath' ? 'full' : 'top', power = st === 'splash' ? 0.25 : st === 'hello' ? 1 : st === 'days' ? 0.34 + (days - 2) * 0.11 : st === 'build' ? 0.9 : st === 'plan' ? 0.9 : st === 'breath' ? 0.62 : st === 'in' ? 1 : 0.3 + i * 0.09;
  return (
    <KeyboardAvoidingView style={{flex: 1, backgroundColor: C.bg}} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Light tone={st === 'plan' ? 'done' : st === 'breath' ? 'rest' : st === 'days' ? (['tide', 'dusk', 'blossom', 'ember'] as const)[days - 2] : 'dusk'} h={h} from={from} power={power} quick={st === 'days' || st === 'in'} />
      {st === 'splash' ? <Splash done={() => go('hello')} /> : st === 'hello' ? <Hello go={() => { play('log'); go(again ? 'goal' : 'name'); }} /> : st === 'in' ? <View style={{flex: 1, justifyContent: 'center', paddingHorizontal: PAD}}><Metal center max={64} kind="white">{`Welcome\n${name.trim() || 'in'}`}</Metal></View> : st === 'build' ? <Build done={next} /> : (
        <View style={{flex: 1, paddingTop: top + 8, paddingBottom: Math.max(18, bottom)}}>
          <Row style={{gap: 16, height: 44, paddingHorizontal: PAD}}><Round n="back" label="Back" onPress={prev} bg="rgba(10,8,16,.36)" /><View style={{flex: 1}}><Bar v={(i + 1) / FLOW.length} from={i / FLOW.length} h={4} c="#fff" bg="rgba(255,255,255,.2)" /></View><View style={{width: 44}} /></Row>
          <View key={st} style={{flex: 1}}>
            {st === 'name' && <Name v={name} set={setName} next={next} />}
            {ASK[st] && <Ask q={ASK[st]} v={picked[st] || again ? (a as any)[ASK[st].k] : ''} pick={v => { if (busy.current) return; busy.current = true; setA(q => ({...q, [ASK[st].k]: v})); setPicked(q => ({...q, [st]: true})); setTimeout(next, 430); }} />}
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
function Hello({go}: {go: () => void}) {
  const s = useApp(), {w, h, top, bottom} = useFrame(), R = LIGHTS.dusk.ramp;
  return <View style={{flex: 1, paddingTop: top, paddingBottom: Math.max(18, bottom), paddingHorizontal: PAD}}>
    <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><Cloud shape="dumbbell" size={Math.min(w * 0.86, h * 0.42)} n={1900} cols={['#FFFFFF', R[4], '#FFFFFF', R[3], '#FFFFFF', R[4]]} /></View>
    <Metal max={92} lh={0.9}>{'Strong,\nsoftly.'}</Metal><Rise d={300}><Txt size={17} c={C.soft} style={{marginTop: 14, lineHeight: 25}}>Calm coaching, one session at a time.</Txt></Rise>
    <Rise d={420} style={{marginTop: 24, gap: 9}}><Btn title="Get started" onPress={go} /><Btn kind="dark" title="Look around as Sam, week 10" onPress={() => { s.startSample(); home(); }} /></Rise></View>;
}
function Name({v, set, next}: {v: string; set: (s: string) => void; next: () => void}) {
  return <View style={{flex: 1, paddingHorizontal: PAD}}><View style={{marginTop: 28}}><Metal max={36}>{'What should\nI call you?'}</Metal></View><View style={{flex: 1, justifyContent: 'center'}}><TextInput value={v} onChangeText={t => set(t.slice(0, 14))} placeholder="Your name" placeholderTextColor="rgba(248,246,253,.26)" accessibilityLabel="Your first name" autoCapitalize="words" autoCorrect={false} returnKeyType="done" onSubmitEditing={() => v.trim() && next()} style={[{fontFamily: F.wide, fontSize: 38, letterSpacing: -1.4, color: C.ink, width: '100%', height: 70}, WEB && ({outlineStyle: 'none'} as any)]} /><View style={{height: 1.5, backgroundColor: 'rgba(255,255,255,.22)'}} /></View><Btn title="Continue" disabled={!v.trim()} onPress={next} /></View>;
}
function Ask({q, v, pick}: {q: Q; v: string; pick: (v: string) => void}) {
  const {h} = useFrame(), sm = h < 740;
  return <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{flexGrow: 1, paddingHorizontal: PAD}}><View style={{marginTop: sm ? 20 : 36}}><Metal max={36}>{q.t}</Metal><Rise d={140}><Txt c={C.soft} style={{marginTop: 10}}>{q.b}</Txt></Rise></View><View style={{flex: 1, minHeight: 20}} /><View style={{gap: 9, paddingBottom: 4}}>{q.o.map(([k, t, b], i) => { const on = v === k; return <Rise key={k} i={i} d={200}><Press sound="tick" haptic="firm" onPress={() => pick(k)} label={`${t}. ${b}`} selected={on} scale={0.98}><Sq r={36} fill={on ? 'rgba(255,255,255,.16)' : 'rgba(24,22,30,.78)'} stroke={on ? '#fff' : 'rgba(255,255,255,.09)'} sw={on ? 2 : 1} style={{padding: sm ? 15 : 18, paddingLeft: 20, minHeight: sm ? 72 : 82, flexDirection: 'row', alignItems: 'center'}}><View style={{flex: 1}}><Txt v="h3" size={18}>{t}</Txt><Txt v="small" c={C.soft} style={{marginTop: 1}}>{b}</Txt></View>{on && <Pop><View style={{width: 28, height: 28, borderRadius: 28, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center'}}><Icon n="check" s={17} c={C.night} w={3} /></View></Pop>}</Sq></Press></Rise>; })}</View></ScrollView>;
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
    <Row style={{justifyContent: 'center', gap: 6}}>{[2, 3, 4, 5].map(k => <Press key={k} onPress={() => jump(k)} label={`${k} days`} hit={4} style={{height: 44, width: 40, alignItems: 'center', justifyContent: 'center'}}><View style={{width: +v === k ? 26 : 7, height: 7, borderRadius: 7, backgroundColor: +v === k ? '#fff' : 'rgba(255,255,255,.4)'}} /></Press>)}</Row>
    <View style={{paddingHorizontal: PAD}}><Morph k={v} style={{height: 56}}><Txt v="h2" size={22} center>{WORD[v]}</Txt><Txt center c={C.soft} style={{marginTop: 3}}>{DAYS[v].map(d => DAYN[d].slice(0, 3)).join(', ')} to begin with</Txt></Morph><View style={{height: sm ? 14 : 24}} /><Commit width={w - PAD * 2} title={`Drag to commit to ${v} days`} onDone={done} /></View></View>;
}
function Huge({k, x, gap, size}: {k: number; x: SharedValue<number>; gap: number; size: number}) {
  const st = useAnimatedStyle(() => { const d = k - 2 - x.value, a = Math.min(1, Math.abs(d)); return {opacity: 1 - a * 0.7, transform: [{translateX: d * gap}, {scale: 1 - a * 0.42}]}; });
  return <Animated.View style={[{position: 'absolute', left: 0, right: 0, alignItems: 'center'}, st]}><Txt v="num" size={size} center style={{lineHeight: size * 1.05}}>{k}</Txt></Animated.View>;
}

/* light climbs from the floor while the programme is put together */
function Build({done}: {done: () => void}) {
  const {h} = useFrame(), T = ['Choosing\nyour lifts', 'Setting\nthe pace', 'Placing\nyour rest'], [k, setK] = useState(0);
  useEffect(() => { play('whoosh'); const t = [1, 2].map(n => setTimeout(() => { hx.firm(); play('tick', {rate: 0.8 + n * 0.2}); setK(n); }, n * 1400)); t.push(setTimeout(() => { hx.win(); play('win'); done(); }, 4300)); return () => t.forEach(clearTimeout); }, []);
  return <View style={{flex: 1, justifyContent: 'center', paddingHorizontal: PAD}}><View key={k}><Metal center max={52}>{T[k]}</Metal></View><View style={{position: 'absolute', left: PAD + 60, right: PAD + 60, bottom: h * 0.1}}><Bar v={(k + 1) / 3} h={4} c="#fff" bg="rgba(255,255,255,.24)" /></View></View>;
}
function Plan({a, go, again}: {a: Ans; go: () => void; again: boolean}) {
  const s = useApp(), p = buildPlan(a), T = tierOf(s), {h} = useFrame(), sm = h < 740;
  return <View style={{flex: 1, paddingHorizontal: PAD}}><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 14}}><View style={{marginTop: sm ? 14 : 36}}><Metal max={40} kind="mint">{`Your ${a.days} day\nprogramme`}</Metal><Rise d={160}><Txt c={C.soft} style={{marginTop: 10}}>{T.weeks} weeks, {+a.days * T.weeks} sessions. You can move any day later.</Txt></Rise></View>
    <Sq r={36} fill="rgba(19,18,23,.86)" style={{paddingHorizontal: 18, paddingVertical: 4, marginTop: sm ? 16 : 26}}>{p.map((d, i) => <Rise key={d.name} i={i} d={260}><Row style={{gap: 16, paddingVertical: sm ? 13 : 16, borderTopWidth: i ? 1 : 0, borderColor: C.line}}><View style={{width: 30, height: 30, borderRadius: 30, backgroundColor: 'rgba(143,227,207,.16)', alignItems: 'center', justifyContent: 'center'}}><Txt v="num" size={14} c={C.mint}>{i + 1}</Txt></View><View style={{flex: 1}}><Txt v="h3">{d.name}</Txt><Txt v="small" c={C.faint} numberOfLines={1}>{d.ex.slice(0, 3).map(e => e.n).join(', ')}</Txt></View></Row></Rise>)}</Sq></ScrollView><Rise d={600}><Btn title={again ? 'Use this programme' : 'Use this plan'} onPress={go} /></Rise></View>;
}
function Breath({end}: {end: () => void}) {
  const {w, h} = useFrame(), sm = h < 740, B = useBreath(1, () => { hx.win(); play('glow'); end(); }), T = {idle: 'One breath first', in: 'Breathe in', full: 'Let go', out: 'Breathe out'}[B.ph], S = {idle: 'Press and hold as you breathe in', in: 'slowly, for four', full: 'and let it all out', out: 'softly, for six'}[B.ph];
  return <View style={{flex: 1, paddingHorizontal: PAD}}><View style={{height: sm ? 100 : 150, justifyContent: 'flex-end'}}><Morph k={T}><Txt v="h1" size={30} center>{T}</Txt><Txt center size={17} c={C.soft} style={{marginTop: 6}}>{S}</Txt></Morph></View><View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><HoldOrb B={B} size={Math.min(w - 60, h * 0.44)} /></View>
    <Row style={{justifyContent: 'center', gap: 26, opacity: B.ph === 'idle' ? 1 : 0}}><Press onPress={B.guide} disabled={B.ph !== 'idle'} label="Guide me without holding" style={{height: 48, justifyContent: 'center'}}><Txt v="label" size={15} c={C.soft}>Guide me</Txt></Press><Press onPress={end} disabled={B.ph !== 'idle'} label="Skip the breath" style={{height: 48, justifyContent: 'center'}}><Txt v="label" size={15} c={C.soft}>Skip</Txt></Press></Row></View>;
}
