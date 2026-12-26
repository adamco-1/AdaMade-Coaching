import React, {useEffect, useState} from 'react';
import {Pressable, View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withSpring} from 'react-native-reanimated';
import {C, SPRING} from '../theme';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {clock} from '../lib/stats';
import {useApp} from '../lib/store';
import {go} from '../nav';
import {Icon} from './Icon';
import {openSheet} from './fx';
import {Fade, Press, Row, THRU, Txt, WEB, useFrame} from './kit';
import {AddSheet} from './sheets';

export type TabId = 'home' | 'journey' | 'progress';
export const TABS: [TabId, string, string][] = [['home', 'Homepage', 'home'], ['journey', 'Journey', 'path'], ['progress', 'Progress', 'chart']];
const GLASS: any = [{backgroundColor: 'rgba(31,29,38,.96)', borderWidth: 1, borderColor: 'rgba(255,255,255,.11)'}, WEB && {backgroundColor: 'rgba(38,36,46,.62)', backdropFilter: 'blur(26px) saturate(1.7)', WebkitBackdropFilter: 'blur(26px) saturate(1.7)', boxShadow: '0 14px 40px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.09)'}];
/* three labelled places in a glass pill, and one round plus for anything you want to log */
export function Dock({tab, set}: {tab: TabId; set: (t: TabId) => void}) {
  const f = useFrame(), live = useApp(s => s.live), W = Math.min(286, f.w - 40 - 78), one = (W - 10) / 3, i = TABS.findIndex(t => t[0] === tab), x = useSharedValue(i * one);
  useEffect(() => { x.value = withSpring(i * one, SPRING.settle); }, [i, one]);
  const st = useAnimatedStyle(() => ({transform: [{translateX: x.value}]}));
  return (
    <View style={[THRU.box, {position: 'absolute', left: 0, right: 0, bottom: 0}]}>
      <Fade h={f.h < 740 ? 110 : 150} style={{position: 'absolute', left: 0, right: 0, bottom: 0}} />
      <View style={[THRU.box, {paddingBottom: Math.max(14, f.bottom - 6), alignItems: 'center', gap: 10}]}>
        {live && tab !== 'home' && <Resume />}
        <Row style={{gap: 10}}>
          <Row accessibilityRole="tablist" style={[{width: W, height: 66, borderRadius: 999, padding: 4}, ...GLASS]}>
            <Animated.View style={[{position: 'absolute', left: 4, top: 4, width: one, height: 56, borderRadius: 999, backgroundColor: 'rgba(255,255,255,.13)'}, st]} />
            {TABS.map(([id, l, ic]) => { const on = id === tab; return <Pressable key={id} accessibilityRole="tab" accessibilityLabel={l} accessibilityState={{selected: on}} onPress={() => { hx.tap(); play('tap'); set(id); }} style={{width: one, height: 56, alignItems: 'center', justifyContent: 'center', gap: 2}}><Icon n={ic} s={23} c={on ? '#FFFFFF' : '#A7A3B3'} tint={on ? 0.34 : 0.06} w={on ? 2.1 : 1.8} /><Txt v="tiny" size={11.5} c={on ? C.ink : C.faint} style={{lineHeight: 15}}>{l}</Txt></Pressable>; })}
          </Row>
          <Press onPress={() => openSheet(<AddSheet />)} label="Log something" scale={0.92} style={[{width: 66, height: 66, borderRadius: 66, alignItems: 'center', justifyContent: 'center'}, ...GLASS]}><Icon n="plus" s={27} c="#fff" w={2.2} /></Press>
        </Row>
      </View>
    </View>
  );
}
function Resume() {
  const live = useApp(s => s.live)!, [, tick] = useState(0); useEffect(() => { const t = setInterval(() => tick(n => n + 1), 1000); return () => clearInterval(t); }, []);
  const done = live.ex.reduce((a, e) => a + e.sets.filter(q => q.ok).length, 0), all = live.ex.reduce((a, e) => a + e.sets.length, 0);
  return <Press onPress={() => go('Workout')} label="Return to your session"><Row style={{height: 50, borderRadius: 999, backgroundColor: '#fff', paddingLeft: 18, paddingRight: 20, gap: 10}}><View style={{width: 8, height: 8, borderRadius: 8, backgroundColor: C.violet}} /><Txt v="label" size={15} c={C.night}>{live.name}</Txt><Txt v="label" size={15} c="rgba(11,8,18,.62)">{done} of {all} sets, {clock((Date.now() - live.t0) / 1000)}</Txt></Row></Press>;
}
