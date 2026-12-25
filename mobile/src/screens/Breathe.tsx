import React, {useEffect, useRef, useState} from 'react';
import {Pressable, View} from 'react-native';
import Animated, {cancelAnimation, useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';
import {C, EASE_IO, PAD} from '../theme';
import {hx} from '../lib/haptics';
import {useAwake} from '../lib/awake';
import {Voice, loop, play} from '../lib/sound';
import {glowCount, littleOf, useApp} from '../lib/store';
import {back} from '../nav';
import {Aurora} from '../ui/Aurora';
import {Round} from '../ui/bits';
import {Buddy, Mood} from '../ui/Buddy';
import {Ticks} from '../ui/Dial';
import {Icon} from '../ui/Icon';
import {spark} from '../ui/fx';
import {Btn, GradTxt, Press, Rise, Row, Txt, WEB, useFrame} from '../ui/kit';

const IN = 4000, OUT = 6000;
type Bed = 'rain' | 'waves' | 'hum' | null;
/* Hold Buddy to breathe in. Let go to breathe out. The phone swells under your thumb as your lungs fill. */
export function useBreath(goal: number, onDone: () => void) {
  const b = useSharedValue(0), tk = useSharedValue(0), [ph, setPh] = useState<'idle' | 'in' | 'full' | 'out'>('idle'), [n, setN] = useState(0), t0 = useRef(0), ts = useRef<any[]>([]), v = useRef<Voice | null>(null), cnt = useRef(0), auto = useRef(false);
  const clear = () => { ts.current.forEach(clearTimeout); ts.current = []; };
  const later = (f: () => void, ms: number) => ts.current.push(setTimeout(f, ms));
  const down = () => {
    if (cnt.current >= goal) return; clear(); v.current?.stop(300); t0.current = Date.now(); setPh('in');
    b.value = withTiming(1, {duration: IN, easing: EASE_IO}); tk.value = withTiming(1, {duration: IN, easing: EASE_IO}); v.current = play('in'); hx.soft();
    for (let i = 1; i < 14; i++) { const u = i / 14; later(() => hx.swell(u), IN * Math.pow(u, 0.72)); }
    later(() => { setPh('full'); hx.firm(); if (auto.current) later(up, 350); }, IN);
  };
  const up = () => {
    if (!t0.current) return; const held = Date.now() - t0.current, ok = held > IN * 0.62; t0.current = 0; clear(); v.current?.stop(260);
    const u = Math.min(1, held / IN), d = ok ? OUT : 900 + u * 1600; setPh('out'); v.current = play('out', {vol: 0.5 + u * 0.5}); b.value = withTiming(0, {duration: d, easing: EASE_IO}); tk.value = withTiming(0, {duration: d, easing: EASE_IO});
    if (ok) { cnt.current++; const c = cnt.current; later(() => { setN(c); hx.tap(); play('tick', {rate: 0.8 + c * 0.15}); }, d * 0.55); if (c >= goal) later(onDone, d * 0.9); else later(() => (auto.current ? down() : setPh('idle')), d); }
    else later(() => setPh('idle'), d);
  };
  useEffect(() => () => { clear(); v.current?.stop(200); cancelAnimation(b); }, []);
  return {b, tk, ph, n, down, up, guide: () => { auto.current = true; down(); }, again: () => { cnt.current = 0; auto.current = false; setN(0); setPh('idle'); }, isAuto: () => auto.current};
}
export function HoldBuddy({B, size, goal, mood}: {B: ReturnType<typeof useBreath>; size: number; goal: number; mood?: Mood}) {
  const halo = useAnimatedStyle(() => ({transform: [{scale: 0.72 + B.b.value * 0.34}], opacity: 0.12 + B.b.value * 0.16})), ring = size * 1.52;
  const web = useRef<any>(null);
  useEffect(() => { if (!WEB) return; const el = web.current as HTMLElement | null, p = (e: Event) => e.preventDefault(); el?.addEventListener('contextmenu', p); return () => el?.removeEventListener('contextmenu', p); }, []);
  return <Pressable ref={web} accessibilityRole="button" accessibilityLabel="Hold Buddy to breathe in, let go to breathe out" onPressIn={() => !B.isAuto() && B.down()} onPressOut={() => !B.isAuto() && B.up()} pressRetentionOffset={300} hitSlop={30} style={[{width: ring, height: ring, alignItems: 'center', justifyContent: 'center'}, WEB && ({userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none', touchAction: 'none', cursor: 'pointer', outlineStyle: 'none'} as any)]}>
    <Animated.View style={[{position: 'absolute', width: ring, height: ring, borderRadius: ring, backgroundColor: '#fff'}, halo]} />
    <View style={{position: 'absolute', pointerEvents: 'none'}}><Ticks size={ring} sv={B.tk} n={84} len={13} /></View>
    <Buddy size={size} mood={mood || (B.ph === 'idle' ? 'calm' : 'breathe')} breath={B.b} />
  </Pressable>;
}
export function Breathe() {
  useAwake();
  const s = useApp(), {w, h, top, bottom} = useFrame(), [done, setDone] = useState(false), [bed, setBed] = useState<Bed>(null), first = useRef(!littleOf(s).breathe), was = useRef(glowCount(s.glow));
  const B = useBreath(3, () => { const g = useApp.getState(); g.markGlow('breath'); if (first.current) { g.doLittle('breathe'); g.addXp(20); } setDone(true); hx.win(); play('glow'); spark(w / 2, h * 0.42, 28, 200); });
  useEffect(() => () => loop(null), []);
  const n = glowCount(useApp(q => q.glow)), T = {idle: B.n ? 'Hold again' : 'Hold Buddy', in: 'Breathe in', full: 'Let go', out: 'Breathe out'}[B.ph], S = {idle: B.n ? 'and breathe in' : 'and breathe in through your nose', in: 'slowly, for four', full: 'and let it all out', out: 'softly, for six'}[B.ph];
  const pick = (k: Bed) => { const v = bed === k ? null : k; setBed(v); loop(v, 0.7); };
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <Aurora hue={done ? 'gold' : 'aqua'} h={h * 0.72} />
      <View style={{flex: 1, paddingTop: top + 8, paddingBottom: Math.max(22, bottom), paddingHorizontal: PAD}}>
        <Row style={{justifyContent: 'space-between'}}><Round n="close" label="Close" onPress={back} /><Row style={{gap: 9}} accessible accessibilityLabel={`${B.n} of 3 breaths`}>{[0, 1, 2].map(i => <View key={i} style={{width: 13, height: 13, borderRadius: 13, backgroundColor: i < B.n ? '#fff' : 'rgba(255,255,255,.24)'}} />)}</Row><View style={{width: 46}} /></Row>
        <View style={{alignItems: 'center', height: 108, justifyContent: 'flex-end'}}>{done ? <Rise key="d"><Txt v="hero" center>That is three.</Txt></Rise> : <Rise key={T} y={8}><Txt v="hero" size={40} center>{T}</Txt><Txt center size={18} c={C.soft} style={{marginTop: 6}}>{S}</Txt></Rise>}</View>
        <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><HoldBuddy B={B} goal={3} size={Math.min(214, h * 0.255)} mood={done ? 'happy' : undefined} /></View>
        {done ? <Rise><Txt center size={18} c={C.soft} style={{lineHeight: 26}}>{first.current ? (n > was.current ? `Day ${n} of your Glow, kept with 30 seconds.` : 'Your Glow is safe for today. +20 XP') : 'A little softer than before.'}</Txt><Btn title="Carry on" onPress={back} style={{marginTop: 26}} /></Rise>
          : <View style={{alignItems: 'center', gap: 20}}><Press onPress={B.guide} disabled={B.ph !== 'idle'} label="Guide me without holding" style={{height: 44, justifyContent: 'center', opacity: B.ph === 'idle' ? 1 : 0}}><Txt v="label" size={15} c={C.soft}>Guide me without holding</Txt></Press>
            <Row style={{gap: 12}}>{([['rain', 'Rain', 'drop'], ['waves', 'Waves', 'breath'], ['hum', 'Hum', 'headphones']] as [Bed, string, string][]).map(([k, l, i]) => <Press key={l} onPress={() => pick(k)} label={l + ' sound'} selected={bed === k} sound="tick"><View style={{width: 92, height: 74, borderRadius: 32, alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: bed === k ? '#fff' : 'rgba(255,255,255,.08)'}}><Icon n={i} s={25} c={bed === k ? C.night : C.ink} /><Txt v="tiny" size={13} c={bed === k ? C.night : C.soft}>{l}</Txt></View></Press>)}</Row></View>}
      </View>
    </View>
  );
}
