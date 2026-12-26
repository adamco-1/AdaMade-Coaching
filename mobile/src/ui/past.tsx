import React, {useEffect, useState} from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';
import {C, LIGHTS, LightId, PAD} from '../theme';
import {Session, kfmt, stats} from '../lib/stats';
import {useApp} from '../lib/store';
import {Big, Head, LinkTxt, Orb} from './bits';
import {Icon} from './Icon';
import {openSheet} from './fx';
import {Bar, Morph, Press, Row, Sq, Tile, Txt} from './kit';
import {SessionSheet} from './sheets';

/* What is behind you, inside Journey: the seven days of the week under the glass, then every session you finished. */
/* t: trained, b: breathed, s: a cover day, n: nothing, f: still to come */
export type Mark = 't' | 'b' | 's' | 'n' | 'f';
export type Day = {key: string; date: Date; k: Mark; today: boolean; h?: Session};
export const MARKS: Record<'t' | 'b' | 's', {fill: string | string[]; dot: string; l: string}> = {t: {fill: ['#FFD9A0', '#E08A5E'], dot: '#F0B482', l: 'Trained'}, b: {fill: 'rgba(255,143,180,.24)', dot: '#C0708F', l: 'Breathed'}, s: {fill: 'rgba(169,139,255,.24)', dot: '#8570C6', l: 'Cover day'}};
/* one day. Its colour fades in and out when another week comes under the glass */
function Fade({on, children}: {on: boolean; children: React.ReactNode}) { const o = useSharedValue(on ? 1 : 0), st = useAnimatedStyle(() => ({opacity: o.value})); useEffect(() => { o.value = withTiming(on ? 1 : 0, {duration: on ? 260 : 180}); }, [on]); return <Animated.View style={[StyleSheet.absoluteFill, {pointerEvents: 'none'}, st]}>{children}</Animated.View>; }
export function Days({days, w}: {days: Day[]; w: number}) {
  const z = (w - 36) / 7;
  return <Row style={{gap: 6}}>{days.map((d, i) => { const n = d.date.getDate(), long = d.date.toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'}), box = {width: z, height: 48}; return <View key={i} style={{width: z, alignItems: 'center'}}><Txt v="tiny" c={d.today ? C.ink : C.faint} center style={{marginBottom: 6}}>{d.date.toLocaleDateString('en-GB', {weekday: 'narrow'})}</Txt>
    <Press disabled={!d.h} hit={3} onPress={() => d.h && openSheet(<SessionSheet h={d.h} />, true)} label={`${long}${d.h ? `, ${d.h.name}. See the session` : d.k === 'b' ? ', breathed' : d.k === 's' ? ', cover day' : d.k === 'f' ? ', to come' : ''}`} scale={0.92}><View style={[box, {alignItems: 'center', justifyContent: 'center', opacity: d.k === 'f' ? 0.5 : 1}]}>
      <View style={[StyleSheet.absoluteFill, {pointerEvents: 'none'}]}><Sq r={z * 0.26} fill="rgba(255,232,224,.045)" stroke={d.today ? C.btn : 'transparent'} sw={1.5} style={box} /></View>
      {(['t', 'b', 's'] as const).map(k => <Fade key={k} on={d.k === k}><Sq r={z * 0.26} fill={MARKS[k].fill} stroke={d.today ? C.btn : 'transparent'} sw={1.5} style={box} /></Fade>)}
      <Morph k={d.key} style={{alignItems: 'center'}}><Txt v="label" size={14} c={d.k === 't' ? '#3A1E10' : d.k === 'b' || d.k === 's' ? C.ink : C.faint}>{n}</Txt></Morph></View></Press></View>; })}</Row>;
}
export const Legend = () => <Row style={{gap: 16, flexWrap: 'wrap', justifyContent: 'center'}}>{(['t', 'b', 's'] as const).map(k => <Row key={k} style={{gap: 7}}><View style={{width: 8, height: 8, borderRadius: 8, backgroundColor: MARKS[k].dot}} /><Txt v="small" size={13} c={C.faint}>{MARKS[k].l}</Txt></Row>)}</Row>;
/* all of it: the total, the milestones, and the sessions, newest first */
export function Behind() {
  const s = useApp(), [all, setAll] = useState(false), n = s.hist.length;
  return <View style={{gap: 36}}><Big cap="Sessions finished" n={n} unit="" sub={n ? `${kfmt(s.hist.reduce((a, h) => a + stats(h).vol, 0))} kg lifted in all.` : 'The first one is waiting on your Homepage.'} />
    <Miles />
    {n > 0 && <View><Head t={all ? 'Every session' : 'Latest sessions'} right={n > 6 ? <LinkTxt t={all ? 'Show less' : `Show all ${n}`} onPress={() => setAll(!all)} /> : undefined} /><Sq r={36} style={{padding: 8}}>{(all ? [...s.hist] : s.hist.slice(-6)).reverse().map(h => <Past key={h.id} h={h} />)}</Sq></View>}</View>;
}
export function Past({h}: {h: Session}) {
  const S = stats(h), d = new Date(h.t0);
  return <Press onPress={() => openSheet(<SessionSheet h={h} />, true)} label={`${h.name}, ${d.toLocaleDateString('en-GB')}`} scale={0.98}><Row style={{padding: 9, gap: 14}}><Tile size={52} fill={C.panel2}><Txt v="num" size={18} style={{lineHeight: 21}}>{d.getDate()}</Txt><Txt v="tiny" size={11} c={C.faint} style={{lineHeight: 13}}>{d.toLocaleDateString('en-GB', {month: 'short'})}</Txt></Tile><View style={{flex: 1}}><Txt v="med">{h.name}</Txt><Txt v="small" c={C.faint}>{Math.round(h.dur / 60)} min, {kfmt(S.vol)} kg</Txt></View>{S.prs.length > 0 && <View style={{height: 28, borderRadius: 99, backgroundColor: 'rgba(255,224,160,.15)', paddingHorizontal: 11, justifyContent: 'center'}}><Txt v="label" c={C.gold}>{S.prs.length} PR</Txt></View>}<Icon n="next" s={17} c={C.faint} /></Row></Press>;
}
export function Miles() {
  const s = useApp(), n = s.hist.length, vol = s.hist.reduce((a, h) => a + stats(h).vol, 0), prs = s.hist.reduce((a, h) => a + stats(h).prs.length, 0);
  const M: [string, string, number, number, LightId][] = [['1', 'First session', n, 1, 'dusk'], ['10', 'Sessions', n, 10, 'tide'], ['25', 'Personal bests', prs, 25, 'blossom'], ['10k', 'Kilos lifted', vol, 10000, 'moss'], ['50', 'Sessions', n, 50, 'solar'], ['100k', 'Kilos lifted', vol, 100000, 'ember'], ['100', 'Sessions', n, 100, 'silver']];
  return <View><Head t="Milestones" right={<Txt v="small" c={C.faint}>{M.filter(m => m[2] >= m[3]).length} of {M.length}</Txt>} /><ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginHorizontal: -PAD}} contentContainerStyle={{paddingHorizontal: PAD, gap: 10}}>{[...M].sort((a, b) => +(b[2] >= b[3]) - +(a[2] >= a[3])).map(([t, b, v, g, l]) => { const ok = v >= g; return <Sq key={t + b} r={32} style={{width: 124, padding: 16, alignItems: 'center'}}><Orb size={82} ramp={LIGHTS[l].ramp} off={!ok}><Txt v="num" size={t.length > 3 ? 17 : 23}>{t}</Txt></Orb><Txt v="label" size={13} center style={{marginTop: 11}} c={ok ? C.ink : C.soft} numberOfLines={1}>{b}</Txt>{ok ? <Txt v="small" size={13} c={C.mint}>Reached</Txt> : <Bar v={v / g} h={5} c={C.btn} style={{width: 76, marginTop: 9, marginBottom: 5}} />}</Sq>; })}</ScrollView></View>;
}
