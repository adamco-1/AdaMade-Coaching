import React, {useEffect, useRef, useState} from 'react';
import {Pressable, ScrollView, TextInput, View} from 'react-native';
import Animated, {cancelAnimation, useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';
import {C, EASE_IO, PAD} from '../theme';
import {hx} from '../lib/haptics';
import {useAwake} from '../lib/awake';
import {Voice, loop, play} from '../lib/sound';
import {dialsOf, glowCount, useApp} from '../lib/store';
import {back} from '../nav';
import {Blow} from '../play/Blow';
import {Round} from '../ui/bits';
import {Cloud} from '../ui/Cloud';
import {Ticks} from '../ui/Dial';
import {Icon} from '../ui/Icon';
import {Light} from '../ui/Light';
import {Btn, Metal, Morph, Press, Rise, Row, Txt, WEB, useFrame} from '../ui/kit';

const IN = 4000, OUT = 6000;
type Bed = 'rain' | 'waves' | 'hum' | null;
/* Hold to breathe in. Let go to breathe out. The phone swells under your thumb as your lungs fill. */
export function useBreath(goal: number, onDone: () => void) {
  const b = useSharedValue(0), [ph, setPh] = useState<'idle' | 'in' | 'full' | 'out'>('idle'), [n, setN] = useState(0), t0 = useRef(0), ts = useRef<any[]>([]), v = useRef<Voice | null>(null), cnt = useRef(0), auto = useRef(false);
  const clear = () => { ts.current.forEach(clearTimeout); ts.current = []; };
  const later = (f: () => void, ms: number) => ts.current.push(setTimeout(f, ms));
  const down = () => {
    if (cnt.current >= goal) return; clear(); v.current?.stop(300); t0.current = Date.now(); setPh('in');
    b.value = withTiming(1, {duration: IN, easing: EASE_IO}); v.current = play('in'); hx.soft();
    for (let i = 1; i < 14; i++) { const u = i / 14; later(() => hx.swell(u), IN * Math.pow(u, 0.72)); }
    later(() => { setPh('full'); hx.firm(); if (auto.current) later(up, 350); }, IN);
  };
  const up = () => {
    if (!t0.current) return; const held = Date.now() - t0.current, ok = held > IN * 0.62; t0.current = 0; clear(); v.current?.stop(260);
    const u = Math.min(1, held / IN), d = ok ? OUT : 900 + u * 1600; setPh('out'); v.current = play('out', {vol: 0.5 + u * 0.5}); b.value = withTiming(0, {duration: d, easing: EASE_IO});
    if (ok) { cnt.current++; const c = cnt.current; later(() => { setN(c); hx.tap(); play('tick', {rate: 0.8 + c * 0.15}); }, d * 0.55); if (c >= goal) later(onDone, d * 0.9); else later(() => (auto.current ? down() : setPh('idle')), d); }
    else later(() => setPh('idle'), d);
  };
  useEffect(() => () => { clear(); v.current?.stop(200); cancelAnimation(b); }, []);
  return {b, ph, n, down, up, guide: () => { auto.current = true; down(); }, /* one breath is already done */ had: () => { cnt.current = 1; setN(1); }, isAuto: () => auto.current};
}
/* an iPhone pushes the page up when its keyboard opens. Nothing on these pages is under the keyboard, so the page goes straight back */
export const stay = () => { if (WEB) [0, 60, 160, 320, 520].forEach(t => setTimeout(() => { window.scrollTo(0, 0); document.scrollingElement?.scrollTo(0, 0); }, t)); };
/* Before the first breath you can write what is on your mind. The words are not saved and not sent */
function Mind({v, set, go, skip}: {v: string; set: (s: string) => void; go: () => void; skip: () => void}) {
  const [on, setOn] = useState(false);
  return <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingBottom: 12}} style={{flex: 1, marginHorizontal: -PAD, paddingHorizontal: PAD}}><View style={{marginTop: 28}}><Metal max={38}>{'What is on\nyour *mind?*'}</Metal><Rise d={160}><Txt c={C.soft} style={{marginTop: 10}}>Write it down, then blow it away. Nobody sees it, and it is not saved.</Txt></Rise></View>
    <Rise d={240} style={{marginTop: 20}}><TextInput value={v} onChangeText={t => set(t.replace(/\n/g, ' ').slice(0, 80))} multiline numberOfLines={3} placeholder="One line is enough." placeholderTextColor="rgba(255,217,190,.36)" accessibilityLabel="What is on your mind" returnKeyType="done" submitBehavior="blurAndSubmit" onSubmitEditing={() => v.trim() && go()} onFocus={() => { setOn(true); stay(); }} onBlur={() => setOn(false)} style={[{fontFamily: 'Hand', fontSize: 29, lineHeight: 42, color: C.hand, width: '100%', height: 134, textAlignVertical: 'top', padding: 0}, WEB && ({outlineStyle: 'none', caretColor: C.btn, resize: 'none'} as any)]} /><View style={{height: 1.5, backgroundColor: on ? 'rgba(255,211,180,.6)' : 'rgba(255,232,224,.22)'}} /></Rise>
    <Rise d={320} style={{marginTop: 24, gap: 4}}><Btn title="Let it go" disabled={!v.trim()} onPress={go} /><Press onPress={skip} label="Nothing today, just breathe" style={{height: 52, alignItems: 'center', justifyContent: 'center'}}><Txt v="label" size={15} c={C.soft}>Nothing today, just breathe</Txt></Press></Rise></ScrollView>;
}
/* a sphere of dust you hold: it fills as you breathe in, and settles as you breathe out */
export function HoldOrb({B, size}: {B: ReturnType<typeof useBreath>; size: number}) {
  const web = useRef<any>(null), halo = useAnimatedStyle(() => ({transform: [{scale: 0.5 + B.b.value * 0.42}], opacity: 0.08 + B.b.value * 0.16}));
  useEffect(() => { if (!WEB) return; const el = web.current as HTMLElement | null, p = (e: Event) => e.preventDefault(); el?.addEventListener('contextmenu', p); return () => el?.removeEventListener('contextmenu', p); }, []);
  return <Pressable ref={web} accessibilityRole="button" accessibilityLabel="Hold to breathe in, let go to breathe out" onPressIn={() => !B.isAuto() && B.down()} onPressOut={() => !B.isAuto() && B.up()} pressRetentionOffset={300} style={[{width: size, height: size, alignItems: 'center', justifyContent: 'center'}, WEB && ({userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none', touchAction: 'none', cursor: 'pointer', outlineStyle: 'none'} as any)]}>
    <Animated.View style={[{position: 'absolute', width: size, height: size, borderRadius: size, backgroundColor: '#fff'}, halo]} />
    <View style={{position: 'absolute', pointerEvents: 'none'}}><Ticks size={size} sv={B.b} n={84} len={13} dimmed={0.2} /></View>
    <Cloud shape="orb" size={size * 0.86} sv={B.b} n={1300} cols={['#FFFFFF', '#FFF0E4', '#FFD3B4', '#FFFFFF', '#E3D6FF', '#FFF0E4']} spin={0.7} />
  </Pressable>;
}
export function Breathe() {
  useAwake();
  const s = useApp(), {w, h, top, bottom} = useFrame(), sm = h < 740, [done, setDone] = useState(false), [bed, setBed] = useState<Bed>(null), [step, setStep] = useState<'mind' | 'blow' | 'gone' | 'breathe'>('mind'), [mind, setMind] = useState(''), tm = useRef<any>(0), [z, setZ] = useState(0), first = useRef(!dialsOf(s).breathe), was = useRef(glowCount(s.glow)), all = useRef(false);
  const B = useBreath(3, () => { const g = useApp.getState(); g.markGlow('breath'); if (first.current) { all.current = g.close('breathe'); g.addXp(20); } setDone(true); hx.win(); play('glow'); });
  useEffect(() => () => { loop(null); clearTimeout(tm.current); }, []);
  const gone = () => { setStep('gone'); setMind(''); B.had(); hx.tap(); play('pluck', {vol: 0.5}); tm.current = setTimeout(() => setStep('breathe'), 2200); };
  const n = glowCount(useApp(q => q.glow)), T = {idle: B.n ? 'Hold again' : 'Press and hold', in: 'Breathe in', full: 'Let go', out: 'Breathe out'}[B.ph], S = {idle: B.n ? 'and breathe in' : 'and breathe in through your nose', in: 'slowly, for four', full: 'and let it all out', out: 'softly, for six'}[B.ph];
  const pick = (k: Bed) => { const v = bed === k ? null : k; setBed(v); loop(v, 0.7); };
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}><Light tone={done ? 'done' : 'rest'} h={h} from="full" power={done ? 1.05 : 0.72} sv={done ? undefined : B.b} />
      <View style={{flex: 1, paddingTop: top + 8, paddingBottom: Math.max(18, bottom), paddingHorizontal: PAD}}>
        <Row style={{justifyContent: 'space-between'}}><Round n="close" label="Close" onPress={back} bg="rgba(12,8,19,.36)" /><Row style={{gap: 7}} accessible accessibilityLabel={`${B.n} of 3 breaths`}>{[0, 1, 2].map(i => <View key={i} style={{width: 26, height: 5, borderRadius: 5, backgroundColor: i < B.n ? C.btn : 'rgba(255,232,224,.26)'}} />)}</Row><View style={{width: 44}} /></Row>
        {done ? <View style={{flex: 1, justifyContent: 'center'}}><Metal center max={70} kind="dark">{'That is\n*three*'}</Metal><Rise d={260}><Txt center size={17} c="rgba(26,16,32,.82)" style={{lineHeight: 25, marginTop: 16}}>{all.current ? 'All three dials are closed. A light is waiting.' : first.current ? (n > was.current ? `${n} ${n === 1 ? 'day' : 'days'} in a row, kept in 30 seconds.` : 'Your streak is safe for today.') : 'A little calmer than before.'}</Txt></Rise></View>
          : step === 'mind' ? <Mind v={mind} set={setMind} go={() => setStep('blow')} skip={() => setStep('breathe')} />
          : step !== 'breathe' ? <><View style={{height: sm ? 88 : 116, justifyContent: 'flex-end'}}><Morph k={step}><View style={{alignItems: 'center'}}><Metal center still max={34}>{step === 'blow' ? 'Breathe it *in*' : 'One breath, *and gone*'}</Metal><Txt center size={17} c={C.soft} style={{marginTop: 6}}>{step === 'blow' ? 'Hold to breathe in. Let go to blow.' : 'That was the first of three.'}</Txt></View></Morph></View>
            <View style={{flex: 1, marginHorizontal: -PAD, marginTop: 20}} onLayout={e => setZ(Math.round(e.nativeEvent.layout.height))}>{step === 'blow' && z > 0 && <Blow t={mind} w={w} h={z} gone={gone} />}</View></>
          : <><View style={{height: sm ? 88 : 128, justifyContent: 'flex-end'}}><Morph k={T}><Txt v="h1" size={30} center>{T}</Txt><Txt center size={17} c={C.soft} style={{marginTop: 6}}>{S}</Txt></Morph></View>
            <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><HoldOrb B={B} size={Math.min(w - 60, h * 0.42)} /></View></>}
        {done ? <Rise d={400}><Btn title="Carry on" onPress={back} /></Rise> : step !== 'breathe' ? null
          : <View style={{gap: sm ? 6 : 14}}><Press onPress={B.guide} disabled={B.ph !== 'idle'} label="Guide me without holding" style={{height: 44, alignItems: 'center', justifyContent: 'center', opacity: B.ph === 'idle' ? 1 : 0}}><Txt v="label" size={15} c={C.soft}>Guide me without holding</Txt></Press>
            <Row style={{gap: 9}}>{([['rain', 'Rain', 'drop'], ['waves', 'Waves', 'breath'], ['hum', 'Hum', 'headphones']] as [Bed, string, string][]).map(([k, l, i]) => <View key={l} style={{flex: 1}}><Press onPress={() => pick(k)} label={l + ' sound'} selected={bed === k} sound="tick"><Row style={{height: 48, borderRadius: 99, justifyContent: 'center', gap: 7, backgroundColor: bed === k ? C.btn : 'rgba(255,232,224,.12)'}}><Icon n={i} s={19} c={bed === k ? C.night : C.ink} /><Txt v="label" size={14} c={bed === k ? C.night : C.ink}>{l}</Txt></Row></Press></View>)}</Row></View>}
      </View>
    </View>
  );
}
