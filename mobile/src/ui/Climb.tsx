import React, {memo, useEffect, useMemo, useRef, useState} from 'react';
import {View} from 'react-native';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import {runOnJS} from 'react-native-reanimated';
import Svg, {Circle, ClipPath, Defs, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop, Text as T} from 'react-native-svg';
import {C, LIGHTS} from '../theme';
import {clamp, dateGlow, hill, roller} from '../lib/climb';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {squircle} from '../lib/squircle';
import {useApp} from '../lib/store';
import {useCalm, useUid} from './kit';

export type ClimbP = {vals: number[]; dates: string[]; says: string[]; w: number; h: number; r: number; onWeek: (i: number) => void};
/* The mountain of your weeks for iPhone and Android, drawn as vectors. The browser draws the same picture on a canvas (Climb.web.tsx). */
export const Climb = memo(function Climb({vals, dates, says, w, h, r, onWeek}: ClimbP) {
  const calm = useCalm(), g = useUid(), Z = LIGHTS[useApp(s => s.light)].ramp, H = useMemo(() => hill(vals, w, h), [vals, w, h]), [, draw] = useState(0), cb = useRef(onWeek); cb.current = onWeek;
  const A = useMemo(() => roller(H, {calm, at: H.last, paint: () => draw(n => n + 1), week: (i, own) => { cb.current(i); play('pluck', {rate: H.note(i), vol: own ? 0.8 : 0.35}); if (own) hx.tick(); }}), [H, calm]);
  useEffect(() => { const t = setTimeout(() => A.enter(), 500); return () => { clearTimeout(t); A.stop(); }; }, [A]);
  const down = (x: number) => { hx.tap(); A.down(x); }, tap = (x: number) => { A.down(x); A.up(0); };
  const pan = Gesture.Pan().activeOffsetX([-6, 6]).failOffsetY([-12, 12]).onStart(e => runOnJS(down)(e.x)).onUpdate(e => runOnJS(A.move)(e.x)).onEnd(e => runOnJS(A.up)(e.velocityX)), press = Gesture.Tap().onEnd(e => runOnJS(tap)(e.x));
  const s = A.s, b = H.ball(s.x), bx = H.X(clamp(s.x, 0, H.n - 1)), fx = H.X(Math.max(0, H.best)), fy = H.P[Math.max(0, H.best)], k = s.flag * 6;
  const Glow = ({id, R, y = 0, st}: {id: string; R: number; y?: number; st: [number, string, number][]}) => <RadialGradient id={g + id} gradientUnits="userSpaceOnUse" cx={b.x} cy={b.y + y} r={R}>{st.map(([o, c, a]) => <Stop key={o} offset={o} stopColor={c} stopOpacity={a} />)}</RadialGradient>;
  return <GestureDetector gesture={Gesture.Race(pan, press)}><View accessible accessibilityRole="adjustable" accessibilityLabel="Weight lifted, week by week" accessibilityValue={{text: says[A.week]}} accessibilityActions={[{name: 'increment'}, {name: 'decrement'}]} onAccessibilityAction={e => A.step(e.nativeEvent.actionName === 'increment' ? 1 : -1)} style={{position: 'absolute', left: 0, top: 0, width: w, height: h}}>
    <Svg width={w} height={h}>
      <Defs><ClipPath id={g + 'c'}><Path d={squircle(w - 2, h - 2, r - 1, 1)} /></ClipPath><ClipPath id={g + 'd'}><Rect x={0} y={0} width={Math.max(0.1, bx)} height={h} /></ClipPath>
        {Glow({id: 's', R: 190, st: [[0, Z[3], 0.5], [0.22, Z[2], 0.3], [0.6, Z[2], 0.1], [1, Z[2], 0]]})}{Glow({id: 'm', R: 150, y: 14, st: [[0, Z[3], 0.46], [1, Z[2], 0]]})}{Glow({id: 'l', R: 215, st: [[0, Z[4], 1], [0.2, Z[3], 1], [0.45, Z[3], 0.62], [0.75, Z[2], 0.6], [1, '#6E5B68', 0.16]]})}{Glow({id: 'h', R: 46, st: [[0, Z[4], 0.75], [1, Z[3], 0]]})}
        <RadialGradient id={g + 'b'} gradientUnits="userSpaceOnUse" cx={b.x - 3} cy={b.y - 4} r={H.R + 4}><Stop offset="0" stopColor="#fff" /><Stop offset=".55" stopColor={Z[4]} /><Stop offset="1" stopColor={Z[3]} /></RadialGradient>
        <LinearGradient id={g + 'a'} gradientUnits="userSpaceOnUse" x1={0} y1={H.yb - 200} x2={0} y2={H.yb}><Stop offset="0" stopColor="#2C1C33" /><Stop offset="1" stopColor={C.panel} /></LinearGradient><LinearGradient id={g + 't'} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={Math.max(1, bx)} y2={0}><Stop offset="0" stopColor={Z[3]} stopOpacity=".35" /><Stop offset="1" stopColor={Z[4]} /></LinearGradient></Defs>
      <G clipPath={`url(#${g}c)`}>
        <Rect x={0} y={0} width={w} height={h} fill={`url(#${g}s)`} />{H.ticks.map(v => <Line key={v} x1={0} x2={w} y1={H.y(v)} y2={H.y(v)} stroke="rgba(255,232,224,.09)" />)}
        <Path d={H.area} fill={`url(#${g}a)`} /><Path d={H.area} fill={`url(#${g}m)`} />{H.lines.map((d, i) => <Path key={i} d={d} fill="none" stroke={`url(#${g}l)`} strokeWidth={1.1} />)}
        {H.ticks.map(v => <T key={v} x={H.side(v) === 'left' ? 12 : w - 12} textAnchor={H.side(v) === 'left' ? 'start' : 'end'} y={H.y(v) - 6} fontFamily="OnestMedium" fontSize={13} fill={C.faint}>{v >= 1000 ? String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ',') : String(+v.toFixed(1))}</T>)}
        <Path d={H.top} fill="none" stroke="rgba(239,230,228,.26)" strokeWidth={2} /><G clipPath={`url(#${g}d)`}><Path d={H.top} fill="none" stroke={`url(#${g}t)`} strokeWidth={3} /></G>
        {H.best >= 0 && <><Line x1={fx} x2={fx} y1={fy} y2={fy - 32} stroke={C.gold} strokeWidth={1.8} strokeLinecap="round" /><Path d={`M${fx} ${fy - 32}Q${fx + 8} ${fy - 34 - k} ${fx + 17} ${fy - 26 + k}Q${fx + 8} ${fy - 22 + k * 0.6} ${fx} ${fy - 20}Z`} fill={C.gold} /></>}
        <Circle cx={b.x} cy={b.y} r={46} fill={`url(#${g}h)`} /><Circle cx={b.x} cy={b.y} r={H.R} fill={`url(#${g}b)`} /><Path d="M-7.4 0C-2.4 6 2.4 -6 7.4 0" fill="none" stroke={Z[2]} strokeOpacity={0.6} strokeWidth={1.6} strokeLinecap="round" transform={`translate(${b.x} ${b.y}) rotate(${(b.turn * 180) / Math.PI})`} />
        {dates.map((t, i) => { const on = Math.abs(s.x - i) < 0.5; return <T key={i} x={H.X(i) - (i ? 0 : 6)} y={h - 22} textAnchor="middle" fontFamily={on ? 'OnestSemi' : 'OnestMedium'} fontSize={13} fill={on ? C.ink : C.faint} opacity={dateGlow(i, s.x, H.step, H.n)}>{t}</T>; })}
      </G></Svg></View></GestureDetector>;
});
