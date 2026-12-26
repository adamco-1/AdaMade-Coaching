import React, {useEffect} from 'react';
import {View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withSpring} from 'react-native-reanimated';
import {C, SPRING} from '../theme';
import {Mile, dayOf} from '../lib/miles';
import {Orb} from '../ui/bits';
import {Press, Txt} from '../ui/kit';

export type PinP = {m: Mile; i: number; w: number; h: number; back: boolean; turn: (back: boolean) => void};
/* A milestone that you turn over to see its date. This is the plain version for the phone builds */
export function Pin({m, w, h, back, turn}: PinP) {
  const a = useSharedValue(back ? 1 : 0); useEffect(() => { a.value = withSpring(back ? 1 : 0, SPRING.soft); }, [back]);
  const F = useAnimatedStyle(() => ({opacity: a.value < 0.5 ? 1 : 0, transform: [{perspective: 900}, {rotateY: `${a.value * 180}deg`}]})), B = useAnimatedStyle(() => ({opacity: a.value < 0.5 ? 0 : 1, transform: [{perspective: 900}, {rotateY: `${a.value * 180 - 180}deg`}]})), z = Math.min(w, h) - 50, mid = {position: 'absolute', alignItems: 'center', justifyContent: 'center'} as const, ramp = [C.bg, m.cols[0], m.cols[1], m.cols[2], '#FFFFFF'] as [string, string, string, string, string];
  return <View style={{width: w, height: h, alignItems: 'center', justifyContent: 'center'}}><Press onPress={() => turn(!back)} label={`${m.name}. Turn it over`} style={{width: z, height: z, alignItems: 'center', justifyContent: 'center'}}>
    <Animated.View style={[mid, F]}><Orb size={z} ramp={ramp} off={!m.at}><Txt v="num" size={58}>{m.big}</Txt></Orb></Animated.View><Animated.View style={[mid, B]}><Orb size={z} ramp={ramp} off={!m.at}><Txt v="h2" center style={{maxWidth: z * 0.7}}>{m.at ? dayOf(m.at) : 'Not yet'}</Txt></Orb></Animated.View></Press></View>;
}
