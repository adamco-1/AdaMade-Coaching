import React, {useEffect, useRef, useState} from 'react';
import {KeyboardAvoidingView, Platform, StyleSheet, TextInput, View} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import Animated, {runOnJS, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming} from 'react-native-reanimated';
import Svg, {Circle, Defs, G, LinearGradient, Path, Rect, Stop} from 'react-native-svg';
import {C, EASE, EASE_IO, F, GRAD, PAD, SPRING} from '../theme';
import {Ans, DAYS, buildPlan} from '../lib/data';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {tierOf, useApp} from '../lib/store';
import {home} from '../nav';
import {Aurora, Hue} from '../ui/Aurora';
import {BubbleArt, Round, StepSlider} from '../ui/bits';
import {Buddy, Mood} from '../ui/Buddy';
import {Cloud} from '../ui/Cloud';
import {Ticks} from '../ui/Dial';
import {Figure} from '../ui/Figure';
import {Icon} from '../ui/Icon';
import {spark, toast} from '../ui/fx';
import {Bar, Btn, Count, GradTxt, Pop, Press, Rise, Row, Sq, Tile, Txt, WEB, useCalm, useFrame} from '../ui/kit';
import {HoldBuddy, useBreath} from './Breathe';

type Step = 'splash' | 'hello' | 'breath' | 'goal' | 'level' | 'kit' | 'days' | 'len' | 'sleep' | 'build' | 'plan' | 'glow' | 'promise' | 'name';
const FLOW: Step[] = ['breath', 'goal', 'level', 'kit', 'days', 'len', 'sleep', 'build', 'plan', 'glow', 'promise', 'name'];
const HUE: Record<Step, Hue> = {splash: 'violet', hello: 'violet', breath: 'aqua', goal: 'violet', level: 'peach', kit: 'aqua', days: 'violet', len: 'aqua', sleep: 'night', build: 'violet', plan: 'peach', glow: 'gold', promise: 'peach', name: 'violet'};

export function Welcome() {
  const s = useApp(), again = !!s.name, {w, h, top, bottom} = useFrame(), [st, setSt] = useState<Step>(again ? 'goal' : 'splash'), [a, setA] = useState<Ans>(s.ans), [goalDays, setGoal] = useState(7), [name, setName] = useState(s.name), [ok, setOk] = useState(false);
  const i = FLOW.indexOf(st), go = (n: Step) => { setOk(false); setSt(n); }, next = () => { if (st === 'plan' && again) { s.replan(a); toast('Your programme is updated.', 'check'); home(); return; } go(FLOW[i + 1]); }, prev = () => go(i <= (again ? 1 : 0) ? 'hello' : FLOW[i - 1] === 'build' ? 'sleep' : FLOW[i - 1]);
  const set = (p: Partial<Ans>) => setA(q => ({...q, ...p}));
  const end = () => { s.finishOnboarding(name.trim() || 'Friend', a, goalDays); hx.win(); play('win'); home(); };
  const cta: Partial<Record<Step, string>> = {goal: 'Continue', level: 'Continue', kit: 'Continue', days: 'Continue', len: 'Continue', sleep: 'Build my programme', plan: again ? 'Use this programme' : 'This looks right', glow: `Commit to ${goalDays} days`, name: name.trim() ? `I am ready` : 'Add your name'};
  return (
    <KeyboardAvoidingView style={{flex: 1, backgroundColor: C.bg}} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Aurora hue={HUE[st]} h={h * 0.62} />
      {st === 'splash' ? <Splash done={() => go('hello')} /> : st === 'hello' ? <Hello go={() => { play('log'); go(again ? 'goal' : 'breath'); }} /> : (
        <View style={{flex: 1, paddingTop: top + 8, paddingBottom: Math.max(22, bottom), paddingHorizontal: PAD}}>
          <Row style={{gap: 18, height: 46}}>{st !== 'build' ? <Round n="back" label="Back" onPress={prev} /> : <View style={{width: 46}} />}<View style={{flex: 1}}><Bar v={(i + 1) / FLOW.length} from={i / FLOW.length} h={9} c="#fff" bg="rgba(255,255,255,.2)" /></View><View style={{width: 46}} /></Row>
          <View key={st} style={{flex: 1}}>
            {st === 'breath' && <Breath next={next} />}
            {st === 'goal' && <Goal v={a.goal} set={goal => set({goal})} />}
            {st === 'level' && <Level v={a.level} set={level => set({level})} />}
            {st === 'kit' && <Kit v={a.kit} set={kit => set({kit})} />}
            {st === 'days' && <Days v={a.days} set={days => set({days})} />}
            {st === 'len' && <Len v={a.len} set={len => set({len})} />}
            {st === 'sleep' && <Sleep v={a.sleep} set={sleep => set({sleep})} />}
            {st === 'build' && <Build done={next} />}
            {st === 'plan' && <Plan a={a} />}
            {st === 'glow' && <Glow v={goalDays} set={setGoal} />}
            {st === 'promise' && <Promise1 ok={ok} done={() => { setOk(true); setTimeout(next, 1300); }} />}
            {st === 'name' && <Name v={name} set={setName} end={end} />}
          </View>
          {cta[st] && <Btn title={cta[st]!} disabled={st === 'name' && !name.trim()} onPress={st === 'name' ? end : next} />}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
const Ask = ({t, b}: {t: string; b?: string}) => { const sm = useFrame().h < 740; return <Rise><Txt v="h1" size={sm ? 28 : undefined} center style={{marginTop: sm ? 12 : 22}} accessibilityRole="header">{t}</Txt>{b && <Txt center c={C.soft} style={{marginTop: sm ? 4 : 8}}>{b}</Txt>}</Rise>; };

/* the mark draws itself: two plates land, then one breath joins them */
const AP = Animated.createAnimatedComponent(Path);
function Splash({done}: {done: () => void}) {
  const calm = useCalm(), d = useSharedValue(0), p1 = useSharedValue(0), p2 = useSharedValue(0), {w} = useFrame();
  useEffect(() => { p1.value = withDelay(150, withSpring(1, SPRING.joy)); p2.value = withDelay(330, withSpring(1, SPRING.joy)); d.value = withDelay(620, withTiming(1, {duration: 900, easing: EASE_IO})); const t = setTimeout(done, calm ? 700 : 2300); return () => clearTimeout(t); }, []);
  const ap = useAnimatedProps(() => ({strokeDashoffset: 80 * (1 - d.value), strokeOpacity: d.value > 0.01 ? 1 : 0})), a = useAnimatedStyle(() => ({transform: [{translateY: (1 - p1.value) * -70}], opacity: p1.value})), b = useAnimatedStyle(() => ({transform: [{translateY: (1 - p2.value) * 70}], opacity: p2.value})), S = StyleSheet.absoluteFill, z = 190;
  return <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><View style={{width: z, height: z, transform: [{rotate: '-16deg'}]}}>
    <Animated.View style={[S, a]}><Svg width={z} height={z} viewBox="0 0 120 120"><Rect x="14" y="32" width="18" height="56" rx="9" fill="#fff" /></Svg></Animated.View><Animated.View style={[S, b]}><Svg width={z} height={z} viewBox="0 0 120 120"><Rect x="88" y="32" width="18" height="56" rx="9" fill="#fff" /></Svg></Animated.View>
    <View style={S}><Svg width={z} height={z} viewBox="0 0 120 120"><AP d="M30 60C40.900 76 49.100 76 60 60S79.100 44 90 60" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray="80 80" animatedProps={ap} /></Svg></View></View>
    <Rise d={1250}><Txt v="h1" size={36} style={{marginTop: 6}}>AdaMade</Txt></Rise></View>;
}
function Hello({go}: {go: () => void}) {
  const s = useApp(), {h, top, bottom} = useFrame(), sm = h < 740;
  return <View style={{flex: 1, paddingTop: top + 20, paddingBottom: Math.max(22, bottom), paddingHorizontal: PAD}}>
    <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><Pop><Buddy size={sm ? 200 : 260} mood="happy" /></Pop></View>
    <Rise d={260}><Txt v="hero" size={sm ? 44 : 54} center accessibilityRole="header">Get strong,</Txt><GradTxt size={sm ? 44 : 54} style={{textAlign: 'center', paddingBottom: 6}}>softly.</GradTxt><Txt center size={18} c={C.soft} style={{lineHeight: 26, marginTop: 10}}>Your programme, your coach and one small breath, every day.</Txt></Rise>
    <Rise d={480}><Btn title="Begin" onPress={go} style={{marginTop: 32}} /><Press onPress={() => { s.startSample(); home(); }} label="Look around as Sam" style={{height: 54, justifyContent: 'center', alignItems: 'center', marginTop: 6}}><Txt v="label" size={16} c={C.soft}>Look around as Sam, week 10</Txt></Press></Rise>
  </View>;
}
function Breath({next}: {next: () => void}) {
  const {w, h} = useFrame(), [done, setDone] = useState(false), B = useBreath(1, () => { setDone(true); hx.win(); play('glow'); spark(w / 2, h * 0.46, 26, 200); });
  const T = done ? 'That is the whole habit.' : {idle: 'Hold Buddy, breathe in', in: 'Slowly, for four', full: 'Now let go', out: 'And breathe out'}[B.ph];
  return <View style={{flex: 1}}><View style={{height: 116, justifyContent: 'center'}}><Rise key={T} y={8}><Txt v="h1" center>{T}</Txt></Rise></View><View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><HoldBuddy B={B} goal={1} size={Math.min(214, h * 0.25)} mood={done ? 'happy' : undefined} /></View>
    <View style={{minHeight: 134, justifyContent: 'flex-end'}}>{done ? <Rise><Txt center size={18} c={C.soft} style={{lineHeight: 26, marginBottom: 24}}>One breath a day keeps you close to it. The training builds from here.</Txt><Btn title="Continue" onPress={next} /></Rise> : <Press onPress={B.guide} disabled={B.ph !== 'idle'} label="Guide me without holding" style={{height: 48, justifyContent: 'center', alignItems: 'center', opacity: B.ph === 'idle' ? 1 : 0}}><Txt v="label" size={15} c={C.soft}>Guide me without holding</Txt></Press>}</View></View>;
}
function Goal({v, set}: {v: Ans['goal']; set: (v: Ans['goal']) => void}) {
  const {w, h} = useFrame(), z = (w - PAD * 2 - 12) / 2, shape = ({strength: 'dumbbell', muscle: 'orb', fat: 'drop', fitness: 'heart'} as const)[v], cl = Math.min(w * 0.72, h * 0.3), O: [Ans['goal'], string, string, string][] = [['strength', 'Get stronger', 'Lift heavier', 'kettlebell'], ['muscle', 'Build muscle', 'Add size and shape', 'dumbbell'], ['fat', 'Lose fat', 'Lean, still strong', 'drop'], ['fitness', 'Get fitter', 'Build stamina', 'heart']];
  return <View style={{flex: 1}}><Ask t="What do you want from the next 16 weeks?" /><View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><Cloud shape={shape} size={cl} /></View><Row style={{flexWrap: 'wrap', gap: 12, marginBottom: 20}}>{O.map(([k, t, b, i], n) => <Rise key={k} i={n + 1}><Press sound="tick" onPress={() => { set(k); hx.firm(); }} label={`${t}. ${b}`} selected={v === k}><Sq r={36} fill={v === k ? '#fff' : 'rgba(45,33,72,.8)'} style={{width: z, height: h < 740 ? Math.max(92, h * 0.16) : 126, padding: h < 740 ? 15 : 17, justifyContent: 'space-between'}}><Icon n={i} s={30} c={v === k ? C.violet : C.ink} /><View><Txt v="h3" size={17} c={v === k ? C.night : C.ink}>{t}</Txt><Txt v="small" size={13} c={v === k ? 'rgba(22,14,51,.66)' : C.faint} numberOfLines={1}>{b}</Txt></View></Sq></Press></Rise>)}</Row></View>;
}
/* one question, one slider, and Buddy answers with you */
function Slide<T extends string>({t, b, opts, v, set, children, colors}: {t: string; b?: string; opts: [T, string, string][]; v: T; set: (v: T) => void; children: React.ReactNode; colors?: readonly string[]}) {
  const {w, h} = useFrame(), sm = h < 740, i = opts.findIndex(o => o[0] === v);
  return <View style={{flex: 1}}><Ask t={t} b={b} /><View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>{children}</View><View style={{marginBottom: sm ? 20 : 34}}><Rise key={v} y={8}><Txt v="h2" size={sm ? 24 : 28} center>{opts[i][1]}</Txt><Txt center c={C.soft} style={{marginTop: 4}}>{opts[i][2]}</Txt></Rise><View style={{marginTop: sm ? 14 : 26}}><StepSlider label={t} n={opts.length} value={i} onChange={k => set(opts[k][0])} width={w - PAD * 2} colors={colors} /></View></View></View>;
}
function Level({v, set}: {v: Ans['level']; set: (v: Ans['level']) => void}) {
  const i = ['beginner', 'intermediate', 'advanced'].indexOf(v), {h} = useFrame();
  return <Slide t="How much training have you done?" v={v} set={set} opts={[['beginner', 'New to it', 'Less than 6 months'], ['intermediate', 'Some experience', '6 months to 2 years'], ['advanced', 'Experienced', 'More than 2 years']]}><View style={{alignItems: 'center'}}><Buddy size={Math.min(190, h * 0.22 - (h < 740 ? 24 : 0))} mood={(['calm', 'happy', 'proud'] as Mood[])[i]} /><Row style={{alignItems: 'flex-end', gap: 14, marginTop: h < 740 ? 4 : 14, height: h < 740 ? 58 : 92}}>{(h < 740 ? [26, 40, 58] : [36, 62, 92]).map((z, k) => <Pillar key={k} h={z} on={k <= i} c={GRAD[k]} />)}</Row></View></Slide>;
}
function Pillar({h, on, c}: {h: number; on: boolean; c: string}) { const p = useSharedValue(0); useEffect(() => { p.value = withSpring(on ? 1 : 0, SPRING.joy); }, [on]); const st = useAnimatedStyle(() => ({height: 20 + (h - 20) * Math.max(0, p.value), opacity: 0.25 + Math.min(1, Math.max(0, p.value)) * 0.75})); return <Animated.View style={[{width: 44, borderRadius: 18, backgroundColor: c}, st]} />; }
function Kit({v, set}: {v: Ans['kit']; set: (v: Ans['kit']) => void}) {
  const {h} = useFrame(), O: [Ans['kit'], string, string, string][] = [['gym', 'Full gym', 'Bars and machines', 'squat'], ['home', 'Dumbbells at home', 'A pair is plenty', 'goblet'], ['body', 'Just my body', 'No equipment needed', 'pushup']], z = Math.min(150, (h - 330) / 3);
  return <View style={{flex: 1}}><Ask t="Where will you train?" /><View style={{flex: 1, justifyContent: 'center', gap: 12}}>{O.map(([k, t, b, f], n) => <Rise key={k} i={n + 1}><Press sound="tick" haptic="firm" onPress={() => set(k)} label={`${t}. ${b}`} selected={v === k} scale={0.98}><Sq r={44} fill={v === k ? 'cool' : 'rgba(45,33,72,.7)'} stroke={v === k ? 'rgba(255,255,255,.7)' : undefined} sw={2} style={{height: z, paddingLeft: 24, paddingRight: 14, flexDirection: 'row', alignItems: 'center'}}><View style={{flex: 1}}><Txt v="h2" size={22}>{t}</Txt><Txt v="small" size={15} c={C.soft} style={{marginTop: 2}}>{b}</Txt></View><Figure id={f} size={z - 18} still={v !== k} ground={false} /></Sq></Press></Rise>)}</View><View style={{height: 20}} /></View>;
}
function Days({v, set}: {v: Ans['days']; set: (v: Ans['days']) => void}) {
  const {h} = useFrame(), on = DAYS[v];
  return <Slide t="How many days a week?" b="Rest days count too. More on that soon." v={v} set={set} opts={[['2', 'Full body, twice', 'Room to breathe'], ['3', 'Full body, three times', 'A steady rhythm'], ['4', 'Upper and lower', 'A strong balance'], ['5', 'Split plus conditioning', 'For the ones who love it']]}><Count to={+v} from={+v} ms={300} size={Math.min(150, h * 0.24 - 48)} /><Row style={{gap: 9, marginTop: h < 740 ? 4 : 14}}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => <DayDot key={i} l={l} on={on.includes(i)} />)}</Row></Slide>;
}
function DayDot({l, on}: {l: string; on: boolean}) { const p = useSharedValue(on ? 1 : 0); useEffect(() => { p.value = withSpring(on ? 1 : 0, SPRING.joy); }, [on]); const st = useAnimatedStyle(() => ({transform: [{scale: 0.86 + p.value * 0.14}], opacity: 0.5 + Math.min(1, Math.max(0, p.value)) * 0.5})); return <Animated.View style={[{width: 40, height: 40, borderRadius: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? '#fff' : 'rgba(255,255,255,.14)'}, st]}><Txt v="label" size={15} c={on ? C.night : C.ink}>{l}</Txt></Animated.View>; }
function Len({v, set}: {v: Ans['len']; set: (v: Ans['len']) => void}) {
  const {w, h} = useFrame(), z = Math.min(250, w - 110, h * 0.29);
  return <Slide t="How long is a session?" v={v} set={set} opts={[['30', 'Short and focused', 'Fewer exercises'], ['45', 'Just right', 'The standard programme'], ['60', 'Take your time', 'With extra volume']]}><View style={{width: z, height: z, alignItems: 'center', justifyContent: 'center'}}><View style={{position: 'absolute'}}><Ticks size={z} n={60} len={18} w={3} v={+v / 60} /></View><Count to={+v} from={+v} ms={400} size={z * 0.36} /><Txt v="label" size={16} c={C.soft} style={{marginTop: -4}}>minutes</Txt></View></Slide>;
}
function Sleep({v, set}: {v: Ans['sleep']; set: (v: Ans['sleep']) => void}) {
  const i = ['low', 'mid', 'good'].indexOf(v), {h} = useFrame();
  return <Slide t="How much do you sleep?" b="Muscle is built at night." v={v} set={set} colors={['#5C67FF', '#9CC7FF', '#CDEBFF']} opts={[['low', 'Under 6 hours', 'We will go gently'], ['mid', '6 to 7 hours', 'Nearly there'], ['good', '7 hours or more', 'You are ahead already']]}><Buddy size={Math.min(230, h * 0.27)} mood={(['sleepy', 'calm', 'happy'] as Mood[])[i]} /></Slide>;
}
function Build({done}: {done: () => void}) {
  const {w, h} = useFrame(), L = ['Choosing your exercises', 'Setting your starting weights', 'Planning your rest days'], S = ['dumbbell', 'orb', 'heart'] as const, [k, setK] = useState(0);
  useEffect(() => { play('whoosh'); const t = [1, 2, 3].map(n => setTimeout(() => { hx.soft(); play('tick', {rate: 0.9 + n * 0.12}); setK(n); }, n * 1350)); const e = setTimeout(() => { hx.win(); play('win'); done(); }, 4700); return () => { t.forEach(clearTimeout); clearTimeout(e); }; }, []);
  return <View style={{flex: 1}}><Ask t="Building your programme" /><View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><Cloud shape={S[Math.min(2, k)]} size={Math.min(w * 0.86, h * 0.42)} spin={1.6} /></View><View style={{gap: 22, marginBottom: 40}}>{L.map((l, i) => <View key={l} style={{opacity: i <= k ? 1 : 0.35}}><Row style={{justifyContent: 'space-between', marginBottom: 10, height: 26}}><Txt v="med" size={17}>{l}</Txt>{i < k && <Pop><Icon n="check" s={24} c={C.mint} w={2.8} /></Pop>}</Row><Bar v={i < k ? 1 : i === k ? 0.82 : 0} h={9} grad /></View>)}</View></View>;
}
function Plan({a}: {a: Ans}) {
  const s = useApp(), p = buildPlan(a), T = tierOf(s), {w} = useFrame(), hrs = Math.round(((+a.days * +a.len) / 60) * 10) / 10, f = p[0];
  return <View style={{flex: 1}}><Ask t="Here is your programme" b={`${T.weeks} weeks, ${a.days} sessions a week`} /><View style={{flex: 1, justifyContent: 'center', gap: 12}}>
    <Rise i={2}><Row style={{gap: 12}}>{([[+a.days * T.weeks, 'sessions in all'], [hrs, 'hours a week']] as [number, string][]).map(([n, l], i) => <Sq key={l} r={40} fill="rgba(45,33,72,.8)" style={{flex: 1, padding: 20}}><Count to={n} d={400} size={46} f={q => (n % 1 ? q.toFixed(1) : String(Math.round(q)))} /><Txt c={C.soft}>{l}</Txt></Sq>)}</Row></Rise>
    <Rise i={4}><Sq r={44} fill="cool" style={{padding: 22}}><Txt v="label" size={15} c={C.soft}>Your first session</Txt><Txt v="h2" style={{marginTop: 2}}>{f.name}</Txt><Row style={{marginTop: 14, justifyContent: 'space-between'}}>{f.ex.slice(0, 4).map((e, i) => <Pop key={e.id} d={700 + i * 110}><Sq r={(w - 132) / 4 * 0.24} fill="rgba(14,10,23,.34)" style={{width: (w - 132) / 4, height: (w - 132) / 4, alignItems: 'center', justifyContent: 'center'}}><Figure id={e.id} size={(w - 132) / 4 - 10} /></Sq></Pop>)}</Row><Txt v="small" size={15} c={C.soft} style={{marginTop: 14}}>{f.ex.map(e => e.n).slice(0, 3).join(', ')} and {f.ex.length - 3} more</Txt></Sq></Rise></View></View>;
}
function Glow({v, set}: {v: number; set: (n: number) => void}) {
  const O: [number, string, string][] = [[3, 'Three days', 'A gentle start'], [7, 'One week', 'A good place to begin'], [14, 'Two weeks', 'Feels like a routine'], [30, 'One month', 'Unlocks the Midnight aura']], {h} = useFrame();
  return <View style={{flex: 1}}><Ask t="Now meet your Glow" b="Train, or take three breaths on a rest day. The day glows either way." /><View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><Pop key={v}><View style={{alignItems: 'center', flexDirection: h < 740 ? 'row' : 'column', gap: h < 740 ? 8 : 0}}><Icon n="glow" s={h < 740 ? 56 : Math.min(110, h * 0.12)} c={C.gold} tint={0.45} w={1.3} /><Txt v="num" size={h < 740 ? 60 : Math.min(100, h * 0.11)} style={{marginTop: h < 740 ? 0 : -4}}>{v}</Txt></View></Pop></View><View style={{gap: h < 740 ? 7 : 9, marginBottom: h < 740 ? 14 : 20}}>{O.map(([n, t, b], i) => <Rise key={n} i={i + 1}><Press sound="tick" haptic="firm" onPress={() => set(n)} label={`${t}. ${b}`} selected={v === n} scale={0.98}><Sq r={34} fill={v === n ? '#fff' : 'rgba(45,33,72,.8)'} style={{height: h < 740 ? 56 : 66, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}><Txt v="h3" c={v === n ? C.night : C.ink}>{t}</Txt><Txt v="small" c={v === n ? 'rgba(22,14,51,.66)' : C.faint}>{b}</Txt></Sq></Press></Rise>)}</View></View>;
}
/* draw a tick, like signing your name to it */
function Promise1({done, ok}: {done: () => void; ok: boolean}) {
  const {w, h} = useFrame(), z = Math.min(w - PAD * 2, h * 0.42), [pts, setPts] = useState<[number, number][]>([]), len = useRef(0), last = useRef<[number, number] | null>(null), fin = useRef(false);
  const start = (x: number, y: number) => { if (fin.current) return; len.current = 0; last.current = [x, y]; setPts([[x, y]]); hx.soft(); };
  const move = (x: number, y: number) => { if (fin.current || !last.current) return; const d = Math.hypot(x - last.current[0], y - last.current[1]); if (d < 4) return; len.current += d; last.current = [x, y]; setPts(p => [...p, [x, y]]); if (Math.floor(len.current / 26) !== Math.floor((len.current - d) / 26)) { hx.tick(); play('tick', {vol: 0.5, rate: 0.8 + Math.min(0.6, len.current / 600)}); } };
  const end = () => { if (fin.current) return; if (len.current > 130) { fin.current = true; hx.win(); play('pr'); spark(w / 2, h * 0.48, 36, 220); done(); } else { setPts([]); last.current = null; } };
  const g = Gesture.Pan().minDistance(0).onBegin(e => { runOnJS(start)(e.x, e.y); }).onUpdate(e => { runOnJS(move)(e.x, e.y); }).onFinalize(() => { runOnJS(end)(); });
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  return <View style={{flex: 1}}><Ask t={ok ? 'Promise made.' : 'Draw a tick to promise yourself'} b={ok ? 'We will do this gently.' : 'I will turn up, even for three breaths.'} /><View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
    <GestureDetector gesture={g}><View accessible accessibilityRole="button" accessibilityLabel="Draw a tick, or double tap to promise" onAccessibilityTap={() => { len.current = 200; end(); }} style={[{width: z, height: z}, WEB && ({touchAction: 'none', cursor: 'crosshair', userSelect: 'none'} as any)]}><Sq r={56} fill="rgba(45,33,72,.55)" stroke="rgba(255,255,255,.18)" sw={2} dash="3 10" style={{width: z, height: z}}><View style={{position: 'absolute', pointerEvents: 'none'}}><Svg width={z} height={z}><Defs><LinearGradient id="ink" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={C.lilac} /><Stop offset=".5" stopColor={C.aqua} /><Stop offset="1" stopColor={C.peach} /></LinearGradient></Defs>{!pts.length && <Path d={`M${z * 0.28} ${z * 0.53}L${z * 0.44} ${z * 0.68}L${z * 0.74} ${z * 0.33}`} stroke="#fff" strokeOpacity=".13" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" fill="none" />}{pts.length > 1 && <Path d={d} stroke="url(#ink)" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" fill="none" />}</Svg></View></Sq></View></GestureDetector></View><View style={{height: 60}}>{!ok && <Press onPress={() => { len.current = 200; end(); }} label="Tap to promise instead" style={{height: 48, alignItems: 'center', justifyContent: 'center'}}><Txt v="label" size={15} c={C.faint}>Tap to promise instead</Txt></Press>}</View></View>;
}
function Name({v, set, end}: {v: string; set: (s: string) => void; end: () => void}) {
  const {h} = useFrame();
  return <View style={{flex: 1}}><Ask t="What should Buddy call you?" /><View style={{flex: 1, alignItems: 'center', justifyContent: 'center', gap: 30}}><Buddy size={Math.min(200, h * 0.23)} mood={v.trim() ? 'happy' : 'calm'} /><TextInput value={v} onChangeText={t => set(t.slice(0, 16))} placeholder="Your name" placeholderTextColor="rgba(246,242,255,.34)" accessibilityLabel="Your first name" autoCapitalize="words" autoCorrect={false} returnKeyType="done" onSubmitEditing={() => v.trim() && end()} style={[{fontFamily: F.display, fontSize: 44, color: C.ink, textAlign: 'center', width: '100%', height: 70}, WEB && ({outlineStyle: 'none'} as any)]} /></View></View>;
}
