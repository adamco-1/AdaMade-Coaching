import React, {useEffect, useRef, useState} from 'react';
import {Pressable, View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withSpring, withTiming} from 'react-native-reanimated';
import {C, EASE_IO, LIGHTS, LightId, PAD, Ramp, SPRING, Tone} from '../theme';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {Reward as R, useApp} from '../lib/store';
import {home} from '../nav';
import {Orb, Round} from '../ui/bits';
import {Ticks} from '../ui/Dial';
import {Light, rampOf} from '../ui/Light';
import {spark} from '../ui/fx';
import {Btn, Metal, Morph, Rise, Row, Txt, WEB, useCalm, useFrame} from '../ui/kit';

const bright = (r: Ramp) => { const v = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), a = v(r[2]), b = v(r[3]), L = a.map((x, i) => (x + (b[i] - x) * 0.6) ** 2.2); return L[0] * 0.2126 + L[1] * 0.7152 + L[2] * 0.0722 > 0.27; };
const MS = 1500, TEASE: LightId[] = ['dusk', 'tide', 'ember', 'blossom', 'moss', 'solar', 'silver'];
/* hold a glass sphere, feel it fill, and the room takes its colour */
export function Reward() {
  const s = useApp(), {w, h, top, bottom} = useFrame(), calm = useCalm(), p = useSharedValue(0), out = useSharedValue(0), [r, setR] = useState<R | null>(null), [i, setI] = useState(0), [held, setHeld] = useState(false), t = useRef<any[]>([]), z = Math.min(210, w * 0.54);
  useEffect(() => { if (r) return; const k = setInterval(() => setI(n => n + 1), held ? 170 : 1500); return () => clearInterval(k); }, [held, !!r]);
  useEffect(() => { if (!s.waiting && !r) home(); return () => t.current.forEach(clearTimeout); }, []);
  const stop = () => { if (r) return; setHeld(false); t.current.forEach(clearTimeout); t.current = []; p.value = withTiming(0, {duration: 400}); };
  const start = () => { if (r) return; setHeld(true); play('in', {rate: 2.2}); p.value = withTiming(1, {duration: MS, easing: EASE_IO}); for (let k = 1; k < 12; k++) t.current.push(setTimeout(() => hx.swell(k / 12), (MS / 12) * k)); t.current.push(setTimeout(() => { const q = useApp.getState().openLight(); setR(q); setHeld(false); hx.win(); play('burst'); setTimeout(() => play('win'), 160); spark(w / 2, h * 0.46, 34, 250); out.value = calm ? withTiming(1, {duration: 1}) : withSpring(1, SPRING.soft); }, MS)); };
  const orb = useAnimatedStyle(() => ({transform: [{translateY: -out.value * h * 0.22}, {scale: 1 + p.value * 0.16 - out.value * 0.5}]})), rg = useAnimatedStyle(() => ({opacity: 1 - out.value}));
  const show: LightId = r?.kind === 'light' ? r.id : r ? 'solar' : TEASE[i % TEASE.length], tone: Tone = r ? (r.kind === 'light' ? r.id : 'gold') : 'todo', N = r ? (r.kind === 'light' ? LIGHTS[r.id].name : r.kind === 'xp' ? `+${r.n} XP` : 'Cover\nday') : '';
  /* pale lights carry night coloured words, deep lights carry white ones */
  const pale = r ? bright(rampOf(tone, s.light)) : false, ink = pale ? 'rgba(26,16,32,.84)' : C.ink;
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}><Light tone={tone} h={h} from={r ? 'full' : 'bottom'} power={r ? (pale ? 1 : 0.8) : held ? 1 : 0.42} quick={!!r || held} />
      <View style={{flex: 1, paddingTop: top + 8, paddingHorizontal: PAD, paddingBottom: Math.max(18, bottom)}}>
        <Row style={{justifyContent: 'space-between', height: 44}}>{!r && <Round n="close" label="Close" onPress={home} />}</Row>
        <View style={{height: 120, justifyContent: 'center', opacity: r ? 0 : 1}}><Metal center max={38}>{'Hold it\nto *open* it'}</Metal></View>
        <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><Pressable accessibilityRole="button" accessibilityLabel="Hold to open your light" onPressIn={start} onPressOut={stop} disabled={!!r} pressRetentionOffset={200} style={[{width: z * 1.45, height: z * 1.45, alignItems: 'center', justifyContent: 'center'}, WEB && ({touchAction: 'none', userSelect: 'none', WebkitTouchCallout: 'none', cursor: 'pointer', outlineStyle: 'none'} as any)]}>
          <Animated.View style={[{position: 'absolute'}, rg]}><Ticks size={z * 1.45} n={80} len={14} sv={p} dimmed={0.2} /></Animated.View><Animated.View style={orb}><Orb size={z} ramp={LIGHTS[show].ramp} /></Animated.View></Pressable></View>
        {r && <View style={{position: 'absolute', left: PAD, right: PAD, top: h * 0.46}}><Metal center max={72} d={200} kind={pale ? 'dark' : 'white'}>{N}</Metal><Rise d={460}><Txt center size={17} c={ink} style={{lineHeight: 25, marginTop: 16}}>{r.kind === 'light' ? 'A new light for your whole app. Earned, never sold.' : r.kind === 'xp' ? 'Straight towards your next level.' : 'If you miss a day, this one keeps your streak.'}</Txt></Rise></View>}
        <View style={{minHeight: 122, justifyContent: 'flex-end', gap: 9}}>{r && <Rise d={700} style={{gap: 9}}>{r.kind === 'light' && <Btn title={`Use ${LIGHTS[r.id].name} now`} onPress={() => { s.set({light: r.id}); hx.firm(); home(); }} />}<Btn kind={r.kind === 'light' ? 'dark' : 'white'} title={r.kind === 'light' ? 'Keep it for later' : 'Lovely'} onPress={home} /></Rise>}</View>
      </View>
    </View>
  );
}
