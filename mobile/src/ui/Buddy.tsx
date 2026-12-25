import React, {memo, useEffect, useRef} from 'react';
import {StyleSheet, View} from 'react-native';
import Animated, {SharedValue, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming} from 'react-native-reanimated';
import Svg, {Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop, Text as ST} from 'react-native-svg';
import {AURAS, AuraId, EASE_IO, F, SPRING} from '../theme';
import {useApp} from '../lib/store';
import {useCalm, useUid} from './kit';

export type Mood = 'calm' | 'happy' | 'proud' | 'sleepy' | 'breathe' | 'wow';
const E = '#1C1440';
const VB = '0 0 120 120';
/* Buddy, the breath orb with headphones. Same drawing as the website, in layers so it can blink, look and breathe. */
export const Buddy = memo(function Buddy({size = 200, mood = 'calm', aura, breath, still, look}: {size?: number; mood?: Mood; aura?: AuraId; breath?: SharedValue<number>; still?: boolean; look?: SharedValue<{x: number; y: number}>}) {
  const mine = useApp(s => s.aura), A = AURAS[aura || mine], id = useUid(), calm = useCalm(), quiet = still || calm;
  const br = useSharedValue(0), lid = useSharedValue(1), gx = useSharedValue(0), pop = useSharedValue(0);
  const md = useRef(mood); md.current = mood;
  useEffect(() => { if (mood !== 'calm' && mood !== 'wow') { cancelAnimation(lid); lid.value = 1; } }, [mood]);
  useEffect(() => {
    if (quiet) return;
    br.value = withRepeat(withSequence(withTiming(1, {duration: 2600, easing: EASE_IO}), withTiming(0, {duration: 3400, easing: EASE_IO})), -1);
    let t: any; const blink = () => { if (md.current === 'calm' || md.current === 'wow') lid.value = withSequence(withTiming(0.08, {duration: 80}), withTiming(1, {duration: 130})); if (Math.random() < 0.45) gx.value = withSequence(withTiming((Math.random() - 0.5) * 5, {duration: 320}), withDelay(900, withTiming(0, {duration: 420}))); t = setTimeout(blink, 2400 + Math.random() * 3200); };
    t = setTimeout(blink, 1400 + Math.random() * 1500);
    return () => { clearTimeout(t); cancelAnimation(br); cancelAnimation(lid); cancelAnimation(gx); };
  }, [quiet]);
  useEffect(() => { pop.value = 0; if (!quiet) pop.value = withSequence(withTiming(1, {duration: 110}), withSpring(0, SPRING.joy)); }, [mood]);
  const k = size / 120;
  const body = useAnimatedStyle(() => { const b = breath ? breath.value : br.value * 0.32, q = pop.value; return {transform: [{translateY: -b * 5 * k}, {scaleX: 1 + b * 0.115 + q * 0.06}, {scaleY: 1 + b * 0.13 - q * 0.05}]}; });
  const cups = useAnimatedStyle(() => { const b = breath ? breath.value : br.value * 0.32; return {transform: [{translateY: -b * 4 * k}, {scaleX: 1 + b * 0.1}, {scaleY: 1 + b * 0.06}]}; });
  const eyes = useAnimatedStyle(() => ({transform: [{translateX: (gx.value + (look ? look.value.x * 4 : 0)) * k}, {translateY: (look ? look.value.y * 3 : 0) * k}, {scaleY: lid.value}]}));
  const shade = useAnimatedStyle(() => { const b = breath ? breath.value : br.value * 0.32; return {opacity: 0.34 - b * 0.12, transform: [{scaleX: 1 - b * 0.12}]}; });
  const glow = useAnimatedStyle(() => { const b = breath ? breath.value : br.value * 0.32; return {opacity: 0.4 + b * 0.5, transform: [{scale: 1 + b * 0.24}]}; });
  const S = {width: size, height: size}, fill = StyleSheet.absoluteFill;
  return (
    <View style={[S, {pointerEvents: 'none'}]} accessibilityLabel={'Buddy, looking ' + mood} accessibilityRole="image">
      <Animated.View style={[fill, glow]}><Svg {...S} viewBox={VB} style={{overflow: 'visible'}}><Defs><RadialGradient id={id + 'g'} cx=".5" cy=".5" r=".5"><Stop offset="0" stopColor={A.glow} stopOpacity=".85" /><Stop offset=".55" stopColor={A.glow} stopOpacity=".28" /><Stop offset="1" stopColor={A.glow} stopOpacity="0" /></RadialGradient></Defs><Circle cx="60" cy="62" r="60" fill={`url(#${id}g)`} /></Svg></Animated.View>
      <Animated.View style={[fill, shade]}><Svg {...S} viewBox={VB}><Ellipse cx="60" cy="112" rx="25" ry="4.500" fill="#000" /></Svg></Animated.View>
      <Animated.View style={[fill, body]}>
        <Svg {...S} viewBox={VB} style={{overflow: 'visible'}}>
          <Defs><RadialGradient id={id + 'b'} cx=".38" cy=".3" r=".78"><Stop offset="0" stopColor={A.body[0]} /><Stop offset=".5" stopColor={A.body[1]} /><Stop offset="1" stopColor={A.body[2]} /></RadialGradient></Defs>
          <Circle cx="60" cy="64" r="38" fill={`url(#${id}b)`} /><Ellipse cx="45" cy="42" rx="12" ry="6.500" fill="#fff" opacity=".7" transform="rotate(-28 45 42)" />
          <Ellipse cx="39.500" cy="72" rx="6" ry="3.600" fill="#F2A3C7" opacity=".7" /><Ellipse cx="80.500" cy="72" rx="6" ry="3.600" fill="#F2A3C7" opacity=".7" />
          {mood === 'sleepy' || mood === 'breathe' ? <Ellipse cx="60" cy="76" rx={mood === 'breathe' ? 3.8 : 3} ry={mood === 'breathe' ? 4.2 : 3.4} fill={E} />
            : mood === 'calm' ? <Path d="M53.500 72q6.500 5.500 13 0" stroke={E} strokeWidth="3.400" fill="none" strokeLinecap="round" />
            : mood === 'wow' ? <Ellipse cx="60" cy="77" rx="5.500" ry="6.500" fill={E} />
            : <G><Path d="M51.500 70h17q-1 11-8.500 11t-8.500-11z" fill={E} /><Path d="M55.500 77.500q4.500 3.400 9 0" fill="#F27BA8" /></G>}
        </Svg>
        <Animated.View style={[{position: 'absolute', left: 0, right: 0, top: size * 0.4, height: size * 0.2}, eyes]}>
          <Svg width={size} height={size * 0.2} viewBox="0 48 120 24">
            {mood === 'happy' ? [41, 67].map(x => <Path key={x} d={`M${x} 63q6-8.500 12 0`} stroke={E} strokeWidth="3.800" fill="none" strokeLinecap="round" />)
              : mood === 'proud' ? [47, 73].map(x => <Path key={x} transform={`translate(${x} 60)`} d="M0-8l2.400 5 5.400.7-4 3.700 1.100 5.400L0 4.100l-4.900 2.700 1.100-5.400-4-3.700 5.400-.7z" fill="#FFC94D" stroke="#E8A21C" strokeWidth=".8" />)
              : mood === 'sleepy' || mood === 'breathe' ? [41, 67].map(x => <Path key={x} d={`M${x} 60q6 5.500 12 0`} stroke={E} strokeWidth="3.400" fill="none" strokeLinecap="round" />)
              : [47, 73].map(x => <G key={x}><Ellipse cx={x} cy="60.500" rx={mood === 'wow' ? 5.4 : 4.6} ry={mood === 'wow' ? 7.4 : 6.2} fill={E} /><Circle cx={x + 1.8} cy="57.800" r="1.700" fill="#fff" /></G>)}
          </Svg>
        </Animated.View>
      </Animated.View>
      <Animated.View style={[fill, cups]}>
        <Svg {...S} viewBox={VB} style={{overflow: 'visible'}}>
          <Defs><LinearGradient id={id + 'c'} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={A.cups[0]} /><Stop offset="1" stopColor={A.cups[1]} /></LinearGradient></Defs>
          <Path d="M27 60a33 33 0 0 1 66 0" fill="none" stroke="#2B2160" strokeWidth="5.500" strokeLinecap="round" />
          <Rect x="16" y="52" width="15" height="25" rx="7.500" fill={`url(#${id}c)`} /><Rect x="89" y="52" width="15" height="25" rx="7.500" fill={`url(#${id}c)`} />
          <Rect x="19" y="55.500" width="3" height="11" rx="1.500" fill="#fff" opacity=".4" /><Rect x="92" y="55.500" width="3" height="11" rx="1.500" fill="#fff" opacity=".4" />
          {mood === 'sleepy' && <G><ST x="96" y="32" fontSize="15" fontFamily={F.bold} fill="#B79CFF">z</ST><ST x="107" y="20" fontSize="10" fontFamily={F.bold} fill="#B79CFF" opacity=".7">z</ST></G>}
          {mood === 'proud' && <Path d="M10 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM108 30l1.500 3.500 3.500 1.500-3.500 1.500-1.500 3.500-1.500-3.500-3.500-1.500 3.500-1.500z" fill="#FFE3A3" />}
        </Svg>
      </Animated.View>
    </View>
  );
});
