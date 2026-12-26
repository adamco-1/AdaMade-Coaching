import React, {useEffect, useMemo} from 'react';
import Animated, {SharedValue, useAnimatedProps, useFrameCallback, useSharedValue, withTiming} from 'react-native-reanimated';
import Svg, {Path} from 'react-native-svg';
import {Shape, points} from '../lib/particles';
import {EASE} from '../theme';
import {useCalm} from './kit';
const AP = Animated.createAnimatedComponent(Path);
/* Particle object, native: three depth layers, each one path of round dots drawn on the UI thread. */
export function Cloud({shape, size, phase = 1, n = 480, spin = 1, cols, sv, sway = 0.8}: {shape: Shape; size: number; phase?: 0 | 1 | 2; n?: number; spin?: number; cols?: readonly string[]; sv?: SharedValue<number>; sway?: number}) {
  const N = Math.min(n, 480), calm = useCalm(), ph = useSharedValue(0), a = useSharedValue(0.5), f = useSharedValue(0), b = useSharedValue(0), pts = useMemo(() => points(shape, N).flat(), [shape, N]);
  useEffect(() => { f.value = withTiming(phase >= 1 ? 1 : 0, {duration: 1200, easing: EASE}); b.value = withTiming(phase === 2 ? 1 : 0, {duration: 900, easing: EASE}); }, [phase]);
  useFrameCallback(i => { if (!calm) { ph.value += ((i.timeSincePreviousFrame || 16) / 1000) * 0.7 * spin; a.value = 0.1 + Math.sin(ph.value) * sway; } });
  return <Svg width={size} height={size}>{[0, 1, 2].map(k => <Layer key={k} k={k} {...{pts, a, f, b, size, cols, sv}} />)}</Svg>;
}
function Layer({k, pts, a, f, b, size, cols, sv}: any) {
  const ap = useAnimatedProps(() => {
    const ca = Math.cos(a.value), sa = Math.sin(a.value), R = size * 0.42, br = sv ? 0.62 + sv.value * 0.5 : 1, sc = (1 - f.value) * 1.7; let d = '';
    for (let i = 0, j = 0; i < pts.length; i += 3, j++) {
      const w0 = Math.sin(j * 12.9) * 0.5, w1 = Math.sin(j * 78.2) * 0.5, w2 = Math.sin(j * 39.4) * 0.5, m = 1 + b.value * (0.7 + Math.abs(w0) * 3.4);
      const x = (pts[i] + w0 * sc) * m, y = (pts[i + 1] + w1 * sc) * m, z = (pts[i + 2] + w2 * sc) * m, x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
      if ((z1 < -0.2 ? 0 : z1 < 0.25 ? 1 : 2) !== k) continue;
      const p = (1.75 / (1.9 - z1 * 0.7)) * br; d += 'M' + (size / 2 + (x1 * 0.94 - y * 0.17) * R * p).toFixed(1) + ' ' + (size / 2 + (y * 0.94 + x1 * 0.17) * R * p).toFixed(1) + 'h.01';
    }
    return {d: d || 'M0 0', strokeOpacity: [0.35, 0.65, 1][k] * (0.25 + f.value * 0.75) * (1 - b.value)};
  });
  return <AP animatedProps={ap} stroke={cols ? cols[[0, 2, 5][k]] : ['#FFA36B', '#FFD9A0', '#FFD0DC'][k]} strokeWidth={[1.6, 2.2, 2.8][k] * (size / 300)} strokeLinecap="round" fill="none" />;
}
