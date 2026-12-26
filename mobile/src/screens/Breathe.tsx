import React, {useEffect, useRef, useState} from 'react';
import {Pressable, View} from 'react-native';
import Animated, {cancelAnimation, useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';
import {C, EASE_IO, PAD} from '../theme';
import {hx} from '../lib/haptics';
import {useAwake} from '../lib/awake';
import {Voice, loop, play} from '../lib/sound';
import {dialsOf, glowCount, useApp} from '../lib/store';
import {back} from '../nav';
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
  return {b, ph, n, down, up, guide: () => { auto.current = true; down(); }, isAuto: () => auto.current};
}
/* a sphere of dust you hold: it fills as you breathe in, and settles as you breathe out */
export function HoldOrb({B, size}: {B: ReturnType<typeof useBreath>; size: number}) {
  const web = useRef<any>(null), halo = useAnimatedStyle(() => ({transform: [{scale: 0.5 + B.b.value * 0.42}], opacity: 0.08 + B.b.value * 0.16}));
  useEffect(() => { if (!WEB) return; const el = web.current as HTMLElement | null, p = (e: Event) => e.preventDefault(); el?.addEventListener('contextmenu', p); return () => el?.removeEventListener('contextmenu', p); }, []);
  return <Pressable ref={web} accessibilityRole="button" accessibilityLabel="Hold to breathe in, let go to breathe out" onPressIn={() => !B.isAuto() && B.down()} onPressOut={() => !B.isAuto() && B.up()} pressRetentionOffset={300} style={[{width: size, height: size, alignItems: 'center', justifyContent: 'center'}, WEB && ({userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none', touchAction: 'none', cursor: 'pointer', outlineStyle: 'none'} as any)]}>
    <Animated.View style={[{position: 'absolute', width: size, height: size, borderRadius: size, backgroundColor: '#fff'}, halo]} />
    <View style={{position: 'absolute', pointerEvents: 'none'}}><Ticks size={size} sv={B.b} n={84} len={13} dimmed={0.2} /></View>
    <Cloud shape="orb" size={size * 0.86} sv={B.b} n={1300} cols={['#FFFFFF', '#FFFFFF', '#E6EAFF', '#FFFFFF', '#CFE0FF', '#FFFFFF']} spin={0.7} />
  </Pressable>;
}
export function Breathe() {
  useAwake();
  const s = useApp(), {w, h, top, bottom} = useFrame(), sm = h < 740, [done, setDone] = useState(false), [bed, setBed] = useState<Bed>(null), first = useRef(!dialsOf(s).breathe), was = useRef(glowCount(s.glow)), all = useRef(false);
  const B = useBreath(3, () => { const g = useApp.getState(); g.markGlow('breath'); if (first.current) { all.current = g.close('breathe'); g.addXp(20); } setDone(true); hx.win(); play('glow'); });
  useEffect(() => () => loop(null), []);
  const n = glowCount(useApp(q => q.glow)), T = {idle: B.n ? 'Hold again' : 'Press and hold', in: 'Breathe in', full: 'Let go', out: 'Breathe out'}[B.ph], S = {idle: B.n ? 'and breathe in' : 'and breathe in through your nose', in: 'slowly, for four', full: 'and let it all out', out: 'softly, for six'}[B.ph];
  const pick = (k: Bed) => { const v = bed === k ? null : k; setBed(v); loop(v, 0.7); };
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}><Light tone={done ? 'done' : 'rest'} h={h} from="full" power={done ? 1.05 : 0.72} sv={done ? undefined : B.b} />
      <View style={{flex: 1, paddingTop: top + 8, paddingBottom: Math.max(18, bottom), paddingHorizontal: PAD}}>
        <Row style={{justifyContent: 'space-between'}}><Round n="close" label="Close" onPress={back} bg="rgba(10,8,16,.36)" /><Row style={{gap: 7}} accessible accessibilityLabel={`${B.n} of 3 breaths`}>{[0, 1, 2].map(i => <View key={i} style={{width: 26, height: 5, borderRadius: 5, backgroundColor: i < B.n ? '#fff' : 'rgba(255,255,255,.26)'}} />)}</Row><View style={{width: 44}} /></Row>
        {done ? <View style={{flex: 1, justifyContent: 'center'}}><Metal center max={70} kind="dark">{'That is\n*three*'}</Metal><Rise d={260}><Txt center size={17} c="rgba(11,8,18,.82)" style={{lineHeight: 25, marginTop: 16}}>{all.current ? 'All three dials are closed. A light is waiting.' : first.current ? (n > was.current ? `${n} ${n === 1 ? 'day' : 'days'} in a row, kept in 30 seconds.` : 'Your streak is safe for today.') : 'A little calmer than before.'}</Txt></Rise></View>
          : <><View style={{height: sm ? 88 : 128, justifyContent: 'flex-end'}}><Morph k={T}><Txt v="h1" size={30} center>{T}</Txt><Txt center size={17} c={C.soft} style={{marginTop: 6}}>{S}</Txt></Morph></View>
            <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><HoldOrb B={B} size={Math.min(w - 60, h * 0.42)} /></View></>}
        {done ? <Rise d={400}><Btn title="Carry on" onPress={back} /></Rise>
          : <View style={{gap: sm ? 6 : 14}}><Press onPress={B.guide} disabled={B.ph !== 'idle'} label="Guide me without holding" style={{height: 44, alignItems: 'center', justifyContent: 'center', opacity: B.ph === 'idle' ? 1 : 0}}><Txt v="label" size={15} c={C.soft}>Guide me without holding</Txt></Press>
            <Row style={{gap: 9}}>{([['rain', 'Rain', 'drop'], ['waves', 'Waves', 'breath'], ['hum', 'Hum', 'headphones']] as [Bed, string, string][]).map(([k, l, i]) => <View key={l} style={{flex: 1}}><Press onPress={() => pick(k)} label={l + ' sound'} selected={bed === k} sound="tick"><Row style={{height: 48, borderRadius: 99, justifyContent: 'center', gap: 7, backgroundColor: bed === k ? '#fff' : 'rgba(255,255,255,.12)'}}><Icon n={i} s={19} c={bed === k ? C.night : C.ink} /><Txt v="label" size={14} c={bed === k ? C.night : C.ink}>{l}</Txt></Row></Press></View>)}</Row></View>}
      </View>
    </View>
  );
}
