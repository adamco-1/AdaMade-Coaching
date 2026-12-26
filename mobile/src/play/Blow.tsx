import React, {useEffect, useRef} from 'react';
import {Pressable, View} from 'react-native';
import Animated, {Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';
import {C} from '../theme';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {Txt} from '../ui/kit';

export type BlowP = {t: string; w: number; h: number; gone: () => void};
/* Hold to breathe in, let go, and your breath takes the words off the page. This is the plain version for the phone builds: the words go as one */
export function Blow({t, w, h, gone}: BlowP) {
  const p = useSharedValue(0), o = useSharedValue(0), t0 = useRef(0), end = useRef(false), tm = useRef<any>(0); useEffect(() => () => { clearTimeout(tm.current); cancelAnimation(p); }, []);
  const down = () => { if (end.current) return; t0.current = Date.now(); hx.soft(); play('in'); p.value = withTiming(1, {duration: 3200, easing: Easing.linear}); }, up = () => { if (!t0.current || end.current) return; const ok = Date.now() - t0.current > 1900; t0.current = 0; play('out'); p.value = withTiming(0, {duration: 500}); if (ok) { end.current = true; hx.firm(); o.value = withTiming(1, {duration: 1300, easing: Easing.in(Easing.quad)}); tm.current = setTimeout(gone, 1400); } };
  const words = useAnimatedStyle(() => ({opacity: 1 - o.value, transform: [{translateX: o.value * w * 0.8}, {translateY: p.value * 10 - o.value * 60}, {rotate: `${o.value * 8}deg`}, {scale: 1 - p.value * 0.04}]})), ball = useAnimatedStyle(() => ({transform: [{scale: 0.5 + p.value * 0.5}], opacity: 0.25 + p.value * 0.6}));
  return <Pressable accessibilityRole="button" accessibilityLabel={`${t}. Hold to breathe in, let go to blow it away`} onPressIn={down} onPressOut={up} style={{width: w, height: h}}><Animated.View style={[{paddingHorizontal: 28, paddingTop: 20}, words]}><Txt style={{fontFamily: 'Hand'}} size={29} c={C.hand}>{t}</Txt></Animated.View><View style={{position: 'absolute', left: w / 2 - 48, bottom: 24, width: 96, height: 96, borderRadius: 48, borderWidth: 2, borderColor: C.line2, alignItems: 'center', justifyContent: 'center'}}><Animated.View style={[{width: 84, height: 84, borderRadius: 42, backgroundColor: C.btn}, ball]} /></View></Pressable>;
}
