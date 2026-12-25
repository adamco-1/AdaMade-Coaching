import React, {useEffect, useState} from 'react';
import {Pressable, View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming} from 'react-native-reanimated';
import {C, SPRING} from '../theme';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {clock} from '../lib/stats';
import {useApp} from '../lib/store';
import {go} from '../nav';
import {Icon} from './Icon';
import {Fade, Press, Row, THRU, Txt, WEB, useFrame} from './kit';

export type TabId = 'today' | 'journey' | 'progress' | 'coach';
export const TABS: [TabId, string, string][] = [['today', 'Today', 'orb'], ['journey', 'Journey', 'path'], ['progress', 'Progress', 'chart'], ['coach', 'Coach', 'chat']];
function Tab({id, label, icon, on, set}: {id: TabId; label: string; icon: string; on: boolean; set: (t: TabId) => void}) {
  const p = useSharedValue(on ? 1 : 0), hop = useSharedValue(0), [lw, setLw] = useState(60);
  useEffect(() => { p.value = withSpring(on ? 1 : 0, SPRING.settle); if (on) hop.value = withSequence(withTiming(1, {duration: 110}), withSpring(0, SPRING.joy)); }, [on]);
  const box = useAnimatedStyle(() => ({width: 56 + p.value * (lw + 10), backgroundColor: `rgba(255,255,255,${0.15 * Math.max(0, p.value)})`}));
  const ic = useAnimatedStyle(() => ({transform: [{translateY: -hop.value * 5}, {scale: 1 + hop.value * 0.14}]})), tx = useAnimatedStyle(() => ({opacity: Math.max(0, p.value * 1.6 - 0.6)}));
  return (
    <Pressable accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{selected: on}} onPress={() => { hx.tap(); play('tap'); set(id); }}>
      <Animated.View style={[{height: 52, borderRadius: 999, flexDirection: 'row', alignItems: 'center', overflow: 'hidden', paddingLeft: 15}, box]}>
        <Animated.View style={ic}><Icon n={icon} s={26} c={on ? C.ink : '#A79DC2'} tint={on ? 0.45 : 0.1} w={on ? 2.1 : 1.8} /></Animated.View>
        <Animated.View style={[{position: 'absolute', left: 49}, tx]} onLayout={e => setLw(e.nativeEvent.layout.width)}><Txt v="label" size={15} numberOfLines={1}>{label}</Txt></Animated.View>
      </Animated.View>
    </Pressable>
  );
}
export function Dock({tab, set}: {tab: TabId; set: (t: TabId) => void}) {
  const f = useFrame(), {bottom} = f, live = useApp(s => s.live);
  return (
    <View style={[THRU.box, {position: 'absolute', left: 0, right: 0, bottom: 0}]}>
      <Fade h={f.h < 740 ? 96 : 150} style={{position: 'absolute', left: 0, right: 0, bottom: 0}} />
      <View style={[THRU.box, {paddingBottom: Math.max(16, bottom), alignItems: 'center', gap: 10}]}>
        {live && <Resume />}
        <Row accessibilityRole="tablist" style={[{height: 68, borderRadius: 999, paddingHorizontal: 8, gap: 2, backgroundColor: 'rgba(45,33,72,.94)', borderWidth: 1, borderColor: 'rgba(255,255,255,.08)'}, WEB && ({backgroundColor: 'rgba(45,33,72,.72)', backdropFilter: 'blur(24px) saturate(1.5)', WebkitBackdropFilter: 'blur(24px) saturate(1.5)'} as any)]}>
          {TABS.map(([id, l, i]) => <Tab key={id} id={id} label={l} icon={i} on={id === tab} set={set} />)}
        </Row>
      </View>
    </View>
  );
}
function Resume() {
  const live = useApp(s => s.live)!, [, tick] = useState(0); useEffect(() => { const t = setInterval(() => tick(n => n + 1), 1000); return () => clearInterval(t); }, []);
  const done = live.ex.reduce((a, e) => a + e.sets.filter(q => q.ok).length, 0), all = live.ex.reduce((a, e) => a + e.sets.length, 0);
  return <Press onPress={() => go('Workout')} label="Return to your session"><Row style={{height: 52, borderRadius: 999, backgroundColor: '#fff', paddingLeft: 18, paddingRight: 20, gap: 10}}><View style={{width: 9, height: 9, borderRadius: 9, backgroundColor: C.violet}} /><Txt v="label" size={15} c={C.night}>{live.name}</Txt><Txt v="label" size={15} c="rgba(22,14,51,.62)">{done} of {all} sets, {clock((Date.now() - live.t0) / 1000)}</Txt></Row></Press>;
}
