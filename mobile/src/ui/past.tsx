import React, {useEffect, useMemo, useRef, useState} from 'react';
import {StyleSheet, View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';
import Svg, {Circle, Defs, LinearGradient, Stop} from 'react-native-svg';
import {C, PAD} from '../theme';
import {Mile, dayOf, milesOf} from '../lib/miles';
import {monthsOf} from '../lib/months';
import {Session, kfmt, stats} from '../lib/stats';
import {useApp} from '../lib/store';
import {Months} from '../play/Months';
import {Pin} from '../play/Pin';
import {Big, Head} from './bits';
import {Icon} from './Icon';
import {openSheet} from './fx';
import {Morph, Press, Row, Sq, Tile, Txt, useFrame, useUid} from './kit';
import {useSeen} from './seen';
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
/* all of it: the total, the milestones, and your months with the sessions of each one, newest first */
export function Behind() {
  const s = useApp(), {w} = useFrame(), n = s.hist.length;
  return <View style={{gap: 40}}><Big cap="Sessions finished" n={n} unit="" sub={n ? `${kfmt(s.hist.reduce((a, h) => a + stats(h).vol, 0))} kg lifted in all.` : 'The first one is waiting on your Homepage.'} />
    <Miles w={w} />
    {n > 0 && <History w={w - PAD * 2} />}</View>;
}
/* a paper calendar: one page for each month, and under it the sessions of the month on top */
function History({w}: {w: number}) {
  const s = useApp(), M = useMemo(() => monthsOf(s.hist, s.glow), [s.hist, s.glow]), [i, set] = useState(M.length - 1), [all, setAll] = useState(false), at = Math.min(i, M.length - 1), p = M[at], H = [...p.H].reverse(), see = (h: Session) => openSheet(<SessionSheet h={h} />, true), turn = (k: number) => { set(k); setAll(false); };
  return <View><Head t="Your months" style={{marginBottom: 16}} right={M.length > 1 ? <Row style={{gap: 8, marginVertical: -7}}>{([['back', 'The month before', at > 0, -1], ['next', 'The next month', at < M.length - 1, 1]] as [string, string, boolean, number][]).map(([ic, l, ok, d]) => <Press key={ic} disabled={!ok} label={l} onPress={() => turn(at + d)} sound={null} scale={0.92} style={{width: 44, height: 44, borderRadius: 44, backgroundColor: 'rgba(255,232,224,.08)', alignItems: 'center', justifyContent: 'center', opacity: ok ? 1 : 0.35}}><Icon n={ic} s={20} c={C.ink} /></Press>)}</Row> : undefined} />
    <Months w={w} M={M} at={at} turn={turn} onDay={see} /><View style={{marginTop: 14}}><Legend /></View>
    <Morph k={p.key + all} align="flex-start" style={{marginTop: 18}}><View style={{width: w}}>{H.length ? <Sq r={36} style={{padding: 8}}>{(all ? H : H.slice(0, 4)).map(h => <Past key={h.id} h={h} />)}{H.length > 4 && <Press onPress={() => setAll(!all)} label={all ? 'Show less' : `Show all ${H.length}`} style={{height: 48, alignItems: 'center', justifyContent: 'center'}}><Txt v="label" size={14} c={C.soft}>{all ? 'Show less' : `Show all ${H.length} in ${p.name}`}</Txt></Press>}</Sq> : <Txt center c={C.soft}>No sessions in {p.name}. That is fine.</Txt>}</View></Morph></View>;
}
export function Past({h}: {h: Session}) {
  const S = stats(h), d = new Date(h.t0);
  return <Press onPress={() => openSheet(<SessionSheet h={h} />, true)} label={`${h.name}, ${d.toLocaleDateString('en-GB')}`} scale={0.98}><Row style={{padding: 9, gap: 14}}><Tile size={52} fill={C.panel2}><Txt v="num" size={18} style={{lineHeight: 21}}>{d.getDate()}</Txt><Txt v="tiny" size={11} c={C.faint} style={{lineHeight: 13}}>{d.toLocaleDateString('en-GB', {month: 'short'})}</Txt></Tile><View style={{flex: 1}}><Txt v="med" numberOfLines={1}>{h.name}</Txt><Txt v="small" c={C.faint} numberOfLines={1}>{Math.round(h.dur / 60)} min, {kfmt(S.vol)} kg</Txt></View>{S.prs.length > 0 && <View style={{height: 28, borderRadius: 99, backgroundColor: 'rgba(255,224,160,.15)', paddingHorizontal: 11, justifyContent: 'center'}}><Txt v="label" c={C.gold}>{S.prs.length} PR</Txt></View>}<Icon n="next" s={17} c={C.faint} /></Row></Press>;
}
/* the pin you hold stands large. Turn it over to see its date, and choose another one below */
export function Miles({w}: {w: number}) {
  const hist = useApp(s => s.hist), M = useMemo(() => milesOf(hist), [hist]), got = M.filter(m => m.at).length, start = M.reduce((a, m, i) => (m.at && (!M[a].at || m.at >= M[a].at!) ? i : a), 0), [i, set] = useState(start), [back, setBack] = useState(false), box = useRef<any>(null), seen = useSeen(box, 0.05), m = M[i], h = 272, z = (w - PAD * 2 + 8) / 7;
  return <View ref={box}><Head t="Milestones" right={<Txt v="small" c={C.faint}>{got} of {M.length}</Txt>} style={{marginBottom: 4}} />
    <View style={{height: h, marginHorizontal: -PAD}}>{seen && <Pin m={m} i={i} w={w} h={h} back={back} turn={setBack} />}</View>
    <Morph k={m.name + back} style={{height: 52}}><Txt v="h2" size={22} center>{m.name}</Txt><Txt v="small" center c={C.faint} style={{marginTop: 3}}>{!m.at ? m.left : back ? `Reached on ${dayOf(m.at)}` : 'Turn it to see the date'}</Txt></Morph>
    <Row style={{marginHorizontal: -4, marginTop: 12}}>{M.map((q, k) => <Press key={k} selected={k === i} label={`${q.name}${q.at ? '' : ', not reached yet'}`} onPress={() => { if (k === i) return; setBack(false); set(k); }} scale={0.9} style={{width: z, height: 52, alignItems: 'center', justifyContent: 'center'}}><Dot m={q} on={k === i} /></Press>)}</Row></View>;
}
/* a small pin in the row: a pool of its own colours, a ring round the one you hold, and a thin line that fills for the ones to come */
function Dot({m, on}: {m: Mile; on: boolean}) {
  const id = useUid(), k = Math.min(1, m.v / m.g), L = 2 * Math.PI * 16; return <Svg width={44} height={44} viewBox="-22 -22 44 44"><Defs><LinearGradient id={id} x1="0" y1="1" x2="1" y2="0"><Stop offset="0" stopColor={m.cols[0]} /><Stop offset=".55" stopColor={m.cols[1]} /><Stop offset="1" stopColor={m.cols[2]} /></LinearGradient></Defs>
    <Circle r={13} fill={m.at ? `url(#${id})` : C.panel2} />{m.at ? null : <Circle r={16} fill="none" stroke={m.cols[1]} strokeOpacity={0.7} strokeWidth={2} strokeLinecap="round" strokeDasharray={`${L * k} ${L}`} transform="rotate(-90)" />}{on && <Circle r={19.5} fill="none" stroke={C.acc} strokeWidth={2} />}</Svg>;
}
