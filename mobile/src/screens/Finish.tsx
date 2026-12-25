import React, {useEffect, useRef, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming} from 'react-native-reanimated';
import {C, PAD, SPRING} from '../theme';
import {EXI, heavy} from '../lib/data';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {addDays, clock, dow, lvl, monday, nfmt, stats, ymd} from '../lib/stats';
import {glowCount, nextBubble, useApp} from '../lib/store';
import {home, swap} from '../nav';
import {Aurora, Hue} from '../ui/Aurora';
import {StepSlider} from '../ui/bits';
import {Buddy, Mood} from '../ui/Buddy';
import {Cloud} from '../ui/Cloud';
import {Ring, Ticks} from '../ui/Dial';
import {Icon} from '../ui/Icon';
import {spark} from '../ui/fx';
import {Bar, Btn, Count, GradTxt, Pop, Rise, Roll, Row, Sq, Tile, Txt, useCalm, useFrame} from '../ui/kit';

const FEEL = ['Light as air', 'Comfortable', 'Just right', 'Hard work', 'Everything I had'];
/* the reward sequence. Order borrowed from the best: moment, meaning, feeling, streak, surprise. */
export function Finish() {
  const s = useApp(), h = s.last, {w, h: H, top, bottom} = useFrame(), calm = useCalm(), [st, setSt] = useState(0), [ph, setPh] = useState<0 | 1 | 2>(0), [eff, setEff] = useState(2);
  useEffect(() => { if (!h) { home(); return; }
    const t = [setTimeout(() => { setPh(1); play('whoosh'); }, 80), setTimeout(() => { setPh(2); hx.thud(); play('burst'); spark(w / 2, H * 0.4, 34, 240); }, calm ? 300 : 1900), setTimeout(() => { setSt(1); hx.win(); play('win'); }, calm ? 500 : 2350)]; return () => t.forEach(clearTimeout); }, []);
  if (!h) return <View style={{flex: 1, backgroundColor: C.bg}} />;
  const S = stats(h), before = s.xp - h.xp, n = glowCount(s.glow), hue: Hue = st < 2 ? 'violet' : st === 2 ? (['aqua', 'aqua', 'violet', 'peach', 'gold'] as Hue[])[eff] : st === 3 ? 'aqua' : 'gold';
  const next = () => { if (st === 2) { s.setEffort(eff + 1); play('log'); } if (st < 4) setSt(st + 1); else if (useApp.getState().bubbles > 0) swap('Bubble'); else home(); };
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <Aurora hue={hue} h={H * 0.6} />
      <View style={[StyleSheet.absoluteFill, {alignItems: 'center', top: H * 0.4 - w * 0.45}]}>{st < 2 && <Cloud shape="dumbbell" size={w * 0.9} phase={ph} />}</View>
      <View style={{flex: 1, paddingTop: top + 30, paddingBottom: Math.max(22, bottom), paddingHorizontal: PAD}}>
        {st === 1 && <One key="1" h={h} S={S} />}
        {st === 2 && <Two key="2" eff={eff} setEff={setEff} w={w} />}
        {st === 3 && <Three key="3" from={before} to={s.xp} S={S} gain={h.xp} />}
        {st === 4 && <Four key="4" n={n} />}
        {st > 0 && <Rise key={'b' + st} d={st === 4 ? 2100 : st === 1 ? 900 : 500}><Btn title={st === 2 ? 'Save how it felt' : st === 4 ? (s.bubbles > 0 ? 'Open your bubble' : 'Done for today') : 'Continue'} onPress={next} /></Rise>}
      </View>
    </View>
  );
}
function One({h, S}: {h: any; S: ReturnType<typeof stats>}) {
  useEffect(() => { const t = [0, 1, 2, 3].map(i => setTimeout(() => { hx.soft(); play('tick', {rate: 0.9 + i * 0.12}); }, 420 + i * 120)); return () => t.forEach(clearTimeout); }, []);
  const T: [string, string, string, string][] = [['clock', clock(h.dur), 'Time with yourself', C.aqua], ['kettlebell', nfmt(S.vol) + ' kg', S.vol ? heavy(S.vol) : 'Your own bodyweight', C.lilac], ['check', S.sets + ' sets', S.reps ? `${S.reps} controlled reps` : 'Held and breathed', C.mint], ['trophy', S.prs.length ? `${S.prs.length} ${S.prs.length > 1 ? 'records' : 'record'}` : 'Steady', S.prs.length ? [...new Set(S.prs.map(p => EXI[p[0]].n))].slice(0, 2).join(', ') : 'No records today, and that is fine', C.gold]];
  return <View style={{flex: 1, justifyContent: 'center'}}><Rise><Txt v="hero" size={46}>Session</Txt><GradTxt size={46}>complete.</GradTxt></Rise>
    <View style={{marginTop: 34, gap: 22}}>{T.map(([i, a, b, c], k) => <Rise key={i} d={380 + k * 120}><Row style={{gap: 18}}><Tile size={58} fill={c + '26'}><Icon n={i} s={30} c={c} /></Tile><View style={{flex: 1}}><Txt v="num" size={30}>{a}</Txt><Txt v="small" size={15} c={C.soft} numberOfLines={1}>{b}</Txt></View></Row></Rise>)}</View></View>;
}
function Two({eff, setEff, w}: {eff: number; setEff: (n: number) => void; w: number}) {
  const mood: Mood = (['happy', 'happy', 'proud', 'calm', 'wow'] as Mood[])[eff];
  return <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><Rise><Txt v="h1" center>How did that feel?</Txt></Rise><Rise i={1} style={{marginVertical: 30}}><Buddy size={210} mood={mood} /></Rise><Rise i={2}><Txt v="h2" center size={28} style={{marginBottom: 26}}>{FEEL[eff]}</Txt><StepSlider label="Effort" n={5} value={eff} onChange={setEff} width={w - PAD * 2} /><Txt v="small" size={15} center c={C.faint} style={{marginTop: 18}}>Adam uses this to set your next session.</Txt></Rise></View>;
}
function Three({from, to, gain, S}: {from: number; to: number; gain: number; S: ReturnType<typeof stats>}) {
  const sm = useFrame().h < 740, a = lvl(from), b = lvl(to), up = b > a, [L, setL] = useState(a), [v, setV] = useState((from % 500) / 500), [boom, setBoom] = useState(false);
  useEffect(() => { play('xp'); const t: any[] = []; if (up) { t.push(setTimeout(() => setV(1), 300), setTimeout(() => { setL(b); setBoom(true); hx.win(); play('win'); }, 1500), setTimeout(() => setV((to % 500) / 500), 1700)); } else t.push(setTimeout(() => setV((to % 500) / 500), 300)); return () => t.forEach(clearTimeout); }, []);
  const R: [string, number][] = [[`${S.sets} sets`, S.sets * 10], ...(S.prs.length ? [[`${S.prs.length} ${S.prs.length > 1 ? 'records' : 'record'}`, S.prs.length * 50] as [string, number]] : []), ['Session complete', 100]];
  return <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
    <Ring key={L} size={sm ? 176 : 236} v={v} from={L === a ? (from % 500) / 500 : 0} sw={sm ? 13 : 16}><Buddy size={sm ? 116 : 156} mood={boom ? 'proud' : 'happy'} /></Ring>
    <Row style={{marginTop: 20, alignItems: 'baseline', gap: 10}}>{boom ? <Pop key="l"><Txt v="hero" center>Level {L}</Txt></Pop> : <Txt v="hero" center>Level {L}</Txt>}</Row>
    <Txt c={C.soft} style={{marginTop: 4}}>{500 - (to % 500)} XP to level {b + 1}</Txt>
    <View style={{alignSelf: 'stretch', marginTop: sm ? 16 : 32}}>{R.map(([l, x], i) => <Rise key={l} d={300 + i * 140}><Row style={{justifyContent: 'space-between', paddingVertical: sm ? 5 : 9}}><Txt size={17} c={C.soft}>{l}</Txt><Txt v="h3" c={C.gold}>+{x}</Txt></Row></Rise>)}<Rise d={800}><Row style={{justifyContent: 'space-between', paddingTop: 14, marginTop: 6, borderTopWidth: 1, borderColor: C.line2}}><Txt v="h3">Total</Txt><Count to={gain} d={800} size={28} f={n => '+' + Math.round(n) + ' XP'} c={C.gold} /></Row></Rise></View>
  </View>;
}
/* grey number, ignite, roll, ring, week, words */
function Four({n}: {n: number}) {
  const s = useApp(), {w, h: H} = useFrame(), sm = H < 740, [on, setOn] = useState(false), box = useRef<any>(null), mon = monday(), t = dow(), flame = useSharedValue(0);
  useEffect(() => { const a = [setTimeout(() => { setOn(true); hx.thud(); play('glow'); spark(w / 2, 300, 30, 190, [C.gold, C.coral, '#fff']); flame.value = withSequence(withTiming(1.35, {duration: 160}), withSpring(1, SPRING.joy)); }, 620)]; for (let i = 0; i < 5; i++) a.push(setTimeout(() => hx.tick(), 700 + i * 90)); return () => a.forEach(clearTimeout); }, []);
  const fs = useAnimatedStyle(() => ({transform: [{scale: 0.8 + flame.value * 0.2}], opacity: 0.35 + Math.min(1, flame.value) * 0.65})), nx = nextBubble(n);
  return <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}} ref={box}>
    <Animated.View style={fs}><Icon n="glow" s={96} c={on ? C.gold : '#8D82A8'} tint={on ? 0.5 : 0.1} w={1.5} /></Animated.View>
    <Roll from={Math.max(0, n - 1)} to={n} go={on} size={sm ? 116 : 150} c={on ? '#fff' : '#8D82A8'} />
    <Txt v="h2" size={28} style={{marginTop: -2}}>{n === 1 ? 'day glowing' : 'days glowing'}</Txt>
    <Row style={{marginTop: sm ? 22 : 36, gap: 11}}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => { const g = s.glow[ymd(addDays(mon, i))]; return <View key={i} style={{alignItems: 'center', gap: 9}}><Txt v="tiny" size={13} c={i === t ? C.ink : C.faint}>{l}</Txt>{g && (i !== t || on) ? <Pop d={i === t ? 650 : 160 + i * 60}><View style={{width: 38, height: 38, borderRadius: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: g === 'train' ? C.gold : g === 'soft' ? 'rgba(156,199,255,.26)' : 'rgba(255,227,163,.26)'}}><Icon n={g === 'soft' ? 'moon' : g === 'breath' ? 'glow' : 'check'} s={20} c={g === 'train' ? '#4A2E00' : g === 'soft' ? '#9CC7FF' : C.gold} w={g === 'train' ? 2.8 : 1.9} /></View></Pop> : <View style={{width: 38, height: 38, borderRadius: 38, backgroundColor: 'rgba(255,255,255,.08)'}} />}</View>; })}</Row>
    <Rise d={1500}><Txt center c={C.soft} size={17} style={{marginTop: sm ? 18 : 30, lineHeight: 25, maxWidth: 310}}>{n === 1 ? 'Every long run starts exactly here.' : `${nx - n} more ${nx - n === 1 ? 'day' : 'days'} to your ${nx} day bubble. Tomorrow, three breaths are enough.`}</Txt></Rise>
  </View>;
}
