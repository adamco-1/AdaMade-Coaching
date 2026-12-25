import React, {useEffect, useState} from 'react';
import {Pressable, View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming} from 'react-native-reanimated';
import {AURAS, C, EASE_IO, PAD, SPRING} from '../theme';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {Reward, useApp} from '../lib/store';
import {home} from '../nav';
import {Aurora, Hue} from '../ui/Aurora';
import {BubbleArt} from '../ui/bits';
import {Buddy} from '../ui/Buddy';
import {Ticks} from '../ui/Dial';
import {Icon} from '../ui/Icon';
import {spark} from '../ui/fx';
import {Btn, Pop, Rise, Txt, WEB, useFrame} from '../ui/kit';

const LINE = ['Tap it gently', 'Something is in there', 'One more'];
export function Bubble() {
  const s = useApp(), {w, h, top, bottom} = useFrame(), [k, setK] = useState(0), [r, setR] = useState<Reward | null>(null), wob = useSharedValue(0), sc = useSharedValue(1), size = Math.min(w * 0.56, 230);
  const tap = () => {
    if (r) return; const n = k + 1;
    if (n < 3) { setK(n); hx[n === 1 ? 'soft' : 'firm'](); play(n === 1 ? 'pop1' : 'pop2'); spark(w / 2, h * 0.44, 10 + n * 6, size * 0.8); wob.value = withSequence(withTiming(1, {duration: 90}), withTiming(-0.8, {duration: 120}), withTiming(0.5, {duration: 130}), withSpring(0, SPRING.joy)); sc.value = withSpring(1 + n * 0.12, SPRING.joy); }
    else { hx.thud(); play('burst'); spark(w / 2, h * 0.44, 44, 260); sc.value = withTiming(1.7, {duration: 120}); setTimeout(() => { setR(s.openBubble()); hx.win(); play('pr'); }, 130); }
  };
  const st = useAnimatedStyle(() => ({transform: [{scale: sc.value}]})), hue: Hue = r ? (r.kind === 'aura' ? 'peach' : r.kind === 'soft' ? 'frost' : 'gold') : (['night', 'violet', 'aqua'] as Hue[])[k];
  const spin = useSharedValue(0); useEffect(() => { spin.value = withRepeat(withTiming(360, {duration: 40000}), -1); }, []); const sp = useAnimatedStyle(() => ({transform: [{rotate: spin.value + 'deg'}]}));
  const T = r && (r.kind === 'aura' ? {a: AURAS[r.id].name, b: 'A new aura for Buddy', c: 'Wear it now'} : r.kind === 'xp' ? {a: `+${r.n} XP`, b: 'A little lift towards the next level', c: 'Lovely'} : {a: 'A soft day', b: 'Life happens. This one covers you when it does.', c: 'Keep it safe'});
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <Aurora hue={hue} h={h * 0.8} />
      <View style={{flex: 1, paddingTop: top + 40, paddingBottom: Math.max(22, bottom), paddingHorizontal: PAD, alignItems: 'center'}}>
        <View style={{height: 90, justifyContent: 'flex-end'}}>{!r ? <Rise key={k} y={8}><Txt v="h1" center>{LINE[k]}</Txt></Rise> : <Rise key="r" d={260}><Txt v="label" size={16} center c={C.soft}>{T!.b}</Txt></Rise>}</View>
        <View style={{flex: 1, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch'}}>
          {!r ? <Pressable accessibilityRole="button" accessibilityLabel={`Bubble. ${3 - k} taps left`} onPress={tap} style={[{padding: 50}, WEB && ({outlineStyle: 'none', userSelect: 'none', touchAction: 'manipulation'} as any)]}><Animated.View style={st}><BubbleArt size={size} k={k} wob={wob} /></Animated.View></Pressable>
            : <View style={{alignItems: 'center', justifyContent: 'center'}}><Animated.View style={[{position: 'absolute'}, sp]}><Ticks size={Math.min(330, w - 40)} v={1} n={72} len={26} dimmed={0} color="rgba(255,255,255,.55)" /></Animated.View><Pop d={60}>{r.kind === 'aura' ? <Buddy size={220} aura={r.id} mood="proud" /> : <Icon n={r.kind === 'xp' ? 'spark' : 'moon'} s={170} c={r.kind === 'xp' ? C.gold : '#CDEBFF'} tint={0.4} w={1} />}</Pop></View>}
        </View>
        <View style={{height: 170, alignSelf: 'stretch', justifyContent: 'flex-end'}}>{r ? <Rise d={420}><Txt v="hero" center>{T!.a}</Txt><Btn title={T!.c} style={{marginTop: 26}} onPress={() => { if (r.kind === 'aura') s.set({aura: r.id}); home(); }} />{r.kind === 'aura' && <Pressable accessibilityRole="button" onPress={home} style={{height: 46, alignItems: 'center', justifyContent: 'flex-end'}}><Txt v="label" size={15} c={C.soft}>Keep it for later</Txt></Pressable>}</Rise> : <Txt center c={C.faint} style={{marginBottom: 20}}>Inside: XP, a soft day or a new aura</Txt>}</View>
      </View>
    </View>
  );
}
