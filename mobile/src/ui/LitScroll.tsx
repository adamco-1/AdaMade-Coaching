import React from 'react';
import {StyleSheet} from 'react-native';
import Animated, {useAnimatedScrollHandler, useAnimatedStyle, useSharedValue} from 'react-native-reanimated';
import type {Tone} from '../theme';
import {Light} from './Light';

/* a page under a pool of light. The light leaves with the page, so words never have to fight it, and stretches when you pull down */
export function LitScroll({tone, h, power, pad, children}: {tone: Tone; h: number; power?: number; pad?: object; children: React.ReactNode}) {
  const y = useSharedValue(0), on = useAnimatedScrollHandler(e => { y.value = e.contentOffset.y; });
  const st = useAnimatedStyle(() => { const v = y.value; return {opacity: v > 0 ? Math.max(0.2, 1 - (v / h) * 1.05) : 1, transform: [{translateY: v > 0 ? -v * 0.86 : 0}, {scale: v < 0 ? 1 - v / 420 : 1}]}; });
  return <><Animated.View style={[{position: 'absolute', top: 0, left: 0, right: 0, height: h, transformOrigin: 'top'}, {pointerEvents: 'none'}, st]}><Light tone={tone} h={h} power={power} /></Animated.View>
    <Animated.ScrollView style={S.f} onScroll={on} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={pad}>{children}</Animated.ScrollView></>;
}
const S = StyleSheet.create({f: {flex: 1}});
