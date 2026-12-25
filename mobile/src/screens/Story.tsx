import React, {useEffect, useRef, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import Svg, {Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop} from 'react-native-svg';
import {C, PAD} from '../theme';
import {DROPS} from '../lib/data';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {dow} from '../lib/stats';
import {littleOf, useApp} from '../lib/store';
import {back} from '../nav';
import {Icon} from '../ui/Icon';
import {Mark} from '../ui/Icon';
import {toast} from '../ui/fx';
import {Bar, Pop, Press, Rise, Row, Txt, WEB, useFrame, useUid} from '../ui/kit';

const LEN = 7000;
export function Story({route}: {route: {params: {i: number}}}) {
  const {w, h, top, bottom} = useFrame(), [i, setI] = useState(route.params.i), d = DROPS[i], [v, setV] = useState(0), hold = useRef(false), el = useRef(0), id = useUid(), downAt = useRef(0);
  const leave = () => back();
  useEffect(() => {
    el.current = 0; setV(0); const s = useApp.getState(); if (!s.seen.includes(i)) s.set({seen: [...s.seen, i]});
    if (i === dow() % DROPS.length && !littleOf(s).drop) { s.doLittle('drop'); s.addXp(10); setTimeout(() => toast('Today’s note read. +10 XP', 'spark'), 900); }
    play('whoosh', {vol: 0.45}); let p = Date.now();
    const t = setInterval(() => { const n = Date.now(); if (!hold.current) el.current += n - p; p = n; setV(el.current / LEN); if (el.current >= LEN) { clearInterval(t); i < DROPS.length - 1 ? setI(i + 1) : leave(); } }, 60); return () => clearInterval(t);
  }, [i]);
  const nudge = (x: number) => { hold.current = false; if (Date.now() - downAt.current > 260) return; hx.tap(); play('tap'); if (x < w * 0.33) { i ? setI(i - 1) : (el.current = 0); } else i < DROPS.length - 1 ? setI(i + 1) : leave(); };
  return (
    <View style={{flex: 1, backgroundColor: d.bg[1]}}>
      <Svg width={w} height={h} style={StyleSheet.absoluteFill}><Defs><LinearGradient id={id} x1="0" y1="0" x2=".5" y2="1"><Stop offset="0" stopColor={d.bg[0]} /><Stop offset="1" stopColor={d.bg[1]} /></LinearGradient><RadialGradient id={id + 'r'} cx=".5" cy=".38" r=".6"><Stop offset="0" stopColor="#fff" stopOpacity=".26" /><Stop offset="1" stopColor="#fff" stopOpacity="0" /></RadialGradient></Defs><Rect width={w} height={h} fill={`url(#${id})`} /><Rect width={w} height={h} fill={`url(#${id}r)`} />{[0.2, 0.31, 0.43].map((r, k) => <Circle key={k} cx={w / 2} cy={h * 0.37} r={h * r} fill="none" stroke="#fff" strokeOpacity={0.16 - k * 0.04} strokeWidth="2" />)}</Svg>
      <Pressable accessibilityLabel={`${d.n}. ${d.t}. ${d.b}`} style={[StyleSheet.absoluteFill, WEB && ({userSelect: 'none', WebkitTouchCallout: 'none', outlineStyle: 'none'} as any)]} onPressIn={() => { hold.current = true; downAt.current = Date.now(); }} onPressOut={() => (hold.current = false)} onPress={e => nudge((e.nativeEvent as any).locationX ?? w)} />
      <View style={{flex: 1, paddingTop: top + 12, paddingHorizontal: PAD, paddingBottom: Math.max(34, bottom + 14), pointerEvents: 'none'}}>
        <Row style={{gap: 5}}>{DROPS.map((_, k) => <View key={k} style={{flex: 1, height: 4, borderRadius: 4, backgroundColor: 'rgba(255,255,255,.3)', overflow: 'hidden'}}><View style={{height: 4, borderRadius: 4, backgroundColor: '#fff', width: `${(k < i ? 1 : k === i ? Math.min(1, v) : 0) * 100}%`}} /></View>)}</Row>
        <Row style={{gap: 12, marginTop: 18}}><View style={{width: 44, height: 44, borderRadius: 44, backgroundColor: 'rgba(255,255,255,.2)', alignItems: 'center', justifyContent: 'center'}}><Mark s={30} /></View><View><Txt v="h3" size={16}>Adam</Txt><Txt v="small" c="rgba(255,255,255,.8)">{d.n}</Txt></View></Row>
        <View key={i} style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><Pop from={0.7}><Icon n={d.i} s={Math.min(200, h * 0.23)} c="#fff" tint={0.24} w={1.1} /></Pop></View>
        <Rise key={'t' + i}><Txt v="hero" size={h > 700 ? 42 : 34}>{d.t}</Txt><Txt size={19} style={{lineHeight: 28, marginTop: 14}} c="rgba(255,255,255,.9)">{d.b}</Txt></Rise>
      </View>
      <View style={{position: 'absolute', right: 14, top: top + 26}}><Press onPress={leave} label="Close" scale={0.9} style={{width: 52, height: 52, alignItems: 'center', justifyContent: 'center'}}><Icon n="close" s={26} c="#fff" w={2.2} /></Press></View>
    </View>
  );
}
