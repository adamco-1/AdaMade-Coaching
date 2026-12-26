import React, {memo, useEffect, useMemo, useState} from 'react';
import {View} from 'react-native';
import Svg, {Defs, Ellipse, LinearGradient, Path, Stop, SvgXml} from 'react-native-svg';
import {EXI} from '../lib/data';
import {poseFrames, poseSVG} from '../lib/pose';
import {LIGHTS} from '../theme';
import {useApp} from '../lib/store';
import {useCalm, useUid} from './kit';

const cache: Record<string, any> = {};
const N = 22;
export const framesOf = (id: string) => { const x = EXI[id]; if (!(id in cache)) cache[id] = poseFrames(x.pose, x.m, x.imp, 'dark', N); return cache[id]; };
/* a slow lift, a short hold, a slower lowering */
const SEQ = (() => { const s: number[] = [], ease = (u: number) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2); for (let i = 0; i < 5; i++) s.push(0); for (let i = 0; i <= 26; i++) s.push(Math.round(ease(i / 26) * (N - 1))); for (let i = 0; i < 5; i++) s.push(N - 1); for (let i = 0; i <= 40; i++) s.push(Math.round((1 - ease(i / 40)) * (N - 1))); return s; })();
/* the website's exercise figure in brushed metal, moving through a full rep. The muscles at work light up in your own light. */
export const Figure = memo(function Figure({id, size = 260, still, ground = true}: {id: string; size?: number; still?: boolean; ground?: boolean}) {
  const calm = useCalm(), g = useUid(), R = useApp(s => LIGHTS[s.light].ramp), paint = (c: string) => (c === 'url(#xg)' ? `url(#${g})` : c === '#D8D5DF' ? `url(#${g}m)` : c), F = useMemo(() => framesOf(id), [id]), [k, setK] = useState(0), stop = still || calm || !F;
  useEffect(() => { setK(0); if (stop) return; let i = 0; const t = setInterval(() => { i = (i + 1) % SEQ.length; setK(SEQ[i]); }, 42); return () => clearInterval(t); }, [id, stop]);
  if (!F) { const x = EXI[id]; return <View style={{width: size, height: size}}><SvgXml xml={poseSVG(x.pose, x.m, x.imp, 'dark')} width={size} height={size} /></View>; }
  const f = Math.min(k, N - 1);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs><LinearGradient id={g} gradientUnits="userSpaceOnUse" x1="14" y1="10" x2="86" y2="92"><Stop offset="0" stopColor={R[2]} /><Stop offset=".55" stopColor={R[3]} /><Stop offset="1" stopColor={R[2]} /></LinearGradient><LinearGradient id={g + 'm'} gradientUnits="userSpaceOnUse" x1="26" y1="4" x2="74" y2="98"><Stop offset="0" stopColor="#FFFFFF" /><Stop offset=".45" stopColor="#D6C8C6" /><Stop offset="1" stopColor="#857484" /></LinearGradient></Defs>
      {ground && F.gy != null && <Ellipse cx="50" cy={F.gy + 1.2} rx="38" ry="1.600" fill="#000" opacity=".4" />}
      {F.parts.map((q: any, i: number) => <Path key={i} d={q.d[f]} fill={q.fill ? paint(q.fill) : 'none'} stroke={q.stroke ? paint(q.stroke) : undefined} strokeWidth={q.sw || 0} strokeLinecap="round" strokeLinejoin="round" opacity={q.op ?? 1} />)}
    </Svg>
  );
});
