import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {Pressable, ScrollView, View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withSpring} from 'react-native-reanimated';
import {C, PAD, SPRING} from '../theme';
import {EXI, KEYLIFTS, exByName, libName} from '../lib/data';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {addDays, kfmt, monday, muscles, nfmt, parseYmd, recOf, score, stats, weeks8, win} from '../lib/stats';
import {glowCount, useApp} from '../lib/store';
import {Aurora} from '../ui/Aurora';
import {BarChart, BarD, Head, LineChart, LinkTxt, Segs} from '../ui/bits';
import {Buddy} from '../ui/Buddy';
import {Ring, Ticks} from '../ui/Dial';
import {Figure} from '../ui/Figure';
import {Icon} from '../ui/Icon';
import {openSheet} from '../ui/fx';
import {Bar, Btn, Count, Press, Row, Sq, Tile, Txt, useFrame} from '../ui/kit';
import {TopBar} from '../ui/sections';
import {ExSheet, LibrarySheet, SessionSheet, WeightSheet, fmtSet} from '../ui/sheets';

export function Progress() {
  const s = useApp(), {w, top} = useFrame(), S = score(s.hist, s.ans), P = score(s.hist, s.ans, 1), d = S.s - P.s, cw = w - PAD * 2, vp = S.p.vol ? Math.round(((S.w.vol - S.p.vol) / S.p.vol) * 100) : 0, size = Math.min(250, w - 130);
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 170}}>
      <Aurora hue="aqua" h={500} />
      <View style={{paddingTop: top + 8}}><TopBar title="Progress" /></View>
      <View style={{alignItems: 'center', marginTop: 26}}>
        <Ring size={size} v={S.s / 100} sw={18} sweep={270} colors={['#fff', '#FFE1F0', C.peach]} track="rgba(255,255,255,.18)"><Count to={S.s} size={88} style={{marginTop: 6}} /><Txt v="label" size={15} c={C.soft} style={{marginTop: -4}}>out of 100</Txt></Ring>
        <Txt v="h2" center style={{marginTop: 0, maxWidth: 300}}>{!s.hist.length ? 'Your score starts with one session.' : d > 0 ? `Up ${d} on the week before.` : S.s >= 70 ? 'A strong, steady rhythm.' : 'Every session lifts this.'}</Txt>
        <Txt center c={C.soft} style={{marginTop: 8, maxWidth: 310}}>{!s.hist.length ? 'Sessions, volume and records from the last 7 days.' : S.w.prs ? `${S.w.prs} ${S.w.prs > 1 ? 'records' : 'record'} in the last 7 days. Your strength is climbing.` : 'Rest is part of the plan. A good sleep makes the next one easier.'}</Txt>
      </View>
      <Row style={{gap: 12, marginTop: 28, paddingHorizontal: PAD}}>{([['Sessions', `${S.w.n}/${S.target}`, S.sessions, C.lilac, 'of your plan'], ['Volume', (vp > 0 ? '+' : '') + vp + '%', S.volume, C.aqua, 'on last week'], ['Records', String(S.w.prs), S.records, C.gold, 'this week']] as const).map(([k, v, u, c, n], i) => <Sq key={k} r={36} fill={C.panel} style={{flex: 1, alignItems: 'center', paddingVertical: 18}}><Ring size={76} v={u} sw={8} colors={[c]} d={250 + i * 120}><Txt v="num" size={v.length > 3 ? 19 : 22}>{v}</Txt></Ring><Txt v="label" size={14} style={{marginTop: 11}}>{k}</Txt><Txt v="small" size={13} c={C.faint}>{n}</Txt></Sq>)}</Row>
      <View style={{paddingHorizontal: PAD, gap: 56, marginTop: 56}}>
        <Volume cw={cw} />
        <Muscles cw={cw} />
        <Weight cw={cw} />
        <Lifts cw={cw} />
        <Medals cw={cw} />
        <History />
      </View>
    </ScrollView></View>
  );
}
function Volume({cw}: {cw: number}) {
  const hist = useApp(s => s.hist), [m, setM] = useState<'8w' | 'wk'>('8w'), [i, setI] = useState<number | null>(null);
  const data: BarD[] = useMemo(() => (m === '8w' ? weeks8(hist).map(q => ({l: q.k ? q.k + 'w' : 'Now', v: q.vol, name: q.k ? 'Week of ' + new Date(q.a).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}) : 'This week'})) : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((n, k) => ({l: n[0], name: n, v: win(hist, +addDays(monday(), k), +addDays(monday(), k + 1)).vol}))), [hist, m]);
  const pick = useCallback((k: number | null) => setI(k), []), cur = data[i ?? data.length - 1] || data[0];
  return <View><Head t="Volume" /><Sq r={44} fill={C.panel} style={{padding: 22}}><Txt v="small" size={15} c={C.faint}>{cur.name}</Txt><Row style={{alignItems: 'baseline', gap: 7}}><Count to={cur.v} from={0} ms={420} size={46} f={v => nfmt(Math.round(v))} /><Txt v="label" size={16} c={C.faint}>kg</Txt></Row><View style={{marginTop: 18}}><BarChart data={data} w={cw - 44} onPick={pick} fmt={v => nfmt(Math.round(v)) + ' kg'} /></View><Segs style={{marginTop: 20}} value={m} set={setM} items={[['8w', '8 weeks'], ['wk', 'This week']]} /></Sq></View>;
}
function Muscles({cw}: {cw: number}) {
  const hist = useApp(s => s.hist), M = useMemo(() => muscles(hist), [hist]), mx = Math.max(0.01, ...M.map(m => m.pc)), low = M.filter(m => m.pc < 0.1), none = !M.some(m => m.sets);
  return <View><Head t="Muscle balance" right={<Txt v="small" size={15} c={C.faint}>4 weeks</Txt>} /><Sq r={44} fill={C.panel} style={{padding: 22, gap: 17}}>{M.map((m, i) => <Row key={m.k} style={{gap: 14}}><Txt v="med" style={{width: 86}}>{m.l}</Txt><View style={{flex: 1}}><Bar v={m.pc / mx} h={14} c={m.c} bg="rgba(255,255,255,.07)" d={i * 70} /></View><Txt v="num" size={18} style={{width: 42, textAlign: 'right'}}>{Math.round(m.pc * 100)}%</Txt></Row>)}<Txt v="small" size={15} c={C.soft} style={{marginTop: 4}}>{none ? 'Log a session and this fills in.' : low.length ? `${low.map(m => m.l).join(' and ')} could do with a little more love.` : 'Nicely balanced. Nothing is being left behind.'}</Txt></Sq></View>;
}
function Weight({cw}: {cw: number}) {
  const L = useApp(s => s.logs), a = L[0], b = L[L.length - 1], d = L.length > 1 ? Math.round((b.kg - a.kg) * 10) / 10 : 0;
  return <View><Head t="Bodyweight" right={<LinkTxt t="Log weight" onPress={() => openSheet(<WeightSheet />)} />} /><Sq r={44} fill={C.panel} style={{padding: 22}}>{L.length ? <><Row style={{alignItems: 'baseline', gap: 7}}><Count to={b.kg} from={a.kg} size={46} f={v => v.toFixed(1)} /><Txt v="label" size={16} c={C.faint}>kg</Txt></Row><Txt v="small" size={15} c={C.soft}>{L.length > 1 ? `${Math.abs(d)} kg ${d < 0 ? 'down' : 'up'} since ${parseYmd(a.d).toLocaleDateString('en-GB', {day: 'numeric', month: 'long'})}` : 'Your first weigh in. The line starts next time.'}</Txt>{L.length > 1 && <View style={{marginTop: 10}}><LineChart vals={L.map(q => q.kg)} w={cw - 44} h={132} /></View>}</> : <><Txt c={C.soft}>Weigh in once a week, same time, same scales. Adam uses it to set your food targets.</Txt><Btn small kind="dark" title="Log your first weight" onPress={() => openSheet(<WeightSheet />)} style={{marginTop: 16}} /></>}</Sq></View>;
}
function Lifts({cw}: {cw: number}) {
  const s = useApp(), z = (cw - 12) / 2;
  return <View><Head t="Best lifts" right={<LinkTxt t="Library" onPress={() => openSheet(<LibrarySheet />, true)} />} /><Row style={{flexWrap: 'wrap', gap: 12}}>{KEYLIFTS.map(k => { const x = exByName(libName(k, s.ans.kit))!, r = recOf(s.hist, x.id); return <Press key={k} onPress={() => openSheet(<ExSheet id={x.id} />, true)} label={`${x.n}, best ${r.best ? fmtSet(x.id, r.best) : 'not logged'}`}><Sq r={40} fill={C.panel} style={{width: z, padding: 18, height: 212, justifyContent: 'space-between'}}><View style={{alignItems: 'center'}}><Figure id={x.id} size={96} still /></View><View><Txt v="num" size={24}>{r.best ? (r.best.kg ? `${nfmt(r.best.kg)} kg` : fmtSet(x.id, r.best)) : 'Not yet'}</Txt><Txt v="small" size={15} c={C.faint} numberOfLines={1}>{x.n}</Txt></View></Sq></Press>; })}</Row></View>;
}

/* medals turn over in your hand */
function Medals({cw}: {cw: number}) {
  const s = useApp(), n = s.hist.length, vol = s.hist.reduce((a, h) => a + stats(h).vol, 0), prs = s.hist.reduce((a, h) => a + stats(h).prs.length, 0), g = Math.max(s.bestGlow, glowCount(s.glow));
  const M: [string, string, string, number, number, [string, string]][] = [['First rep', 'One session finished', 'dumbbell', n, 1, [C.lilac, C.violet]], ['Ten quiet hours', '10 sessions finished', 'clock', n, 10, [C.aqua, '#1E8DA8']], ['Three weeks lit', '21 day Glow', 'glow', g, 21, [C.gold, '#E79A6B']], ['Record keeper', '25 records', 'trophy', prs, 25, [C.peach, '#C76BA6']], ['Elephant', '6,000 kg lifted in total', 'kettlebell', vol, 6000, [C.mint, '#2F8F7F']], ['Fifty strong', '50 sessions finished', 'star', n, 50, ['#9CC7FF', '#5C67FF']]];
  const got = M.filter(m => m[3] >= m[4]).length;
  return <View><Head t="Medals" right={<Txt v="small" size={15} c={C.faint}>{got} of {M.length}</Txt>} /><Row style={{flexWrap: 'wrap', gap: 12}}>{M.map(m => <Medal key={m[0]} m={m} z={(cw - 24) / 3} />)}</Row></View>;
}
function Medal({m: [t, b, i, v, goal, c], z}: {m: [string, string, string, number, number, [string, string]]; z: number}) {
  const got = v >= goal, [f, setF] = useState(false), p = useSharedValue(0); useEffect(() => { p.value = withSpring(f ? 1 : 0, {damping: 16, stiffness: 110}); }, [f]);
  const A = useAnimatedStyle(() => ({transform: [{perspective: 700}, {rotateY: p.value * 180 + 'deg'}], opacity: p.value < 0.5 ? 1 : 0})), B = useAnimatedStyle(() => ({transform: [{perspective: 700}, {rotateY: p.value * 180 - 180 + 'deg'}], opacity: p.value < 0.5 ? 0 : 1}));
  return <Pressable accessibilityRole="button" accessibilityLabel={`${t}. ${b}. ${got ? 'Earned' : `${kfmt(v)} of ${kfmt(goal)}`}`} onPress={() => { hx.firm(); play('tap'); setF(!f); }} style={{width: z, alignItems: 'center'}}>
    <View style={{width: z - 8, height: z - 8}}><Animated.View style={[{position: 'absolute', width: z - 8, height: z - 8}, A]}><Ring size={z - 8} v={Math.min(1, v / goal)} sw={5} colors={got ? [c[0]] : ['rgba(255,255,255,.5)']} track="rgba(255,255,255,.08)"><View style={{width: z - 30, height: z - 30, borderRadius: z, overflow: 'hidden'}}><Sq r={z} fill={got ? c : [C.panel2, C.panel2]} style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><Icon n={i} s={z * 0.36} c={got ? '#fff' : '#8D82A8'} tint={got ? 0.3 : 0.1} w={1.7} /></Sq></View></Ring></Animated.View>
      <Animated.View style={[{position: 'absolute', width: z - 8, height: z - 8, borderRadius: z, backgroundColor: C.panel3, alignItems: 'center', justifyContent: 'center', padding: 10}, B]}><Txt v="num" size={22}>{got ? 'Done' : `${Math.floor((v / goal) * 100)}%`}</Txt><Txt v="tiny" center c={C.soft} style={{marginTop: 2}}>{b}</Txt></Animated.View></View>
    <Txt v="label" size={14} center style={{marginTop: 8, minHeight: 36}} c={got ? C.ink : C.faint}>{t}</Txt></Pressable>;
}
function History() {
  const hist = useApp(s => s.hist);
  return <View><Head t="Sessions" />{hist.length ? <Sq r={40} fill={C.panel} style={{padding: 8}}>{hist.slice(-6).reverse().map(h => { const S = stats(h), d = new Date(h.t0); return <Press key={h.id} onPress={() => openSheet(<SessionSheet h={h} />)} label={`${h.name}, ${d.toLocaleDateString('en-GB')}`} scale={0.98}><Row style={{padding: 12, gap: 15}}><Tile size={54} fill={C.panel2}><Txt v="num" size={21} style={{lineHeight: 23}}>{d.getDate()}</Txt><Txt v="tiny" size={11} c={C.faint} style={{lineHeight: 13}}>{d.toLocaleDateString('en-GB', {month: 'short'})}</Txt></Tile><View style={{flex: 1}}><Txt v="med" size={17}>{h.name}</Txt><Txt v="small" c={C.faint}>{Math.round(h.dur / 60)} min, {kfmt(S.vol)} kg</Txt></View>{S.prs.length > 0 && <View style={{height: 30, borderRadius: 99, backgroundColor: 'rgba(255,227,163,.16)', paddingHorizontal: 11, justifyContent: 'center'}}><Txt v="label" c={C.gold}>{S.prs.length} PR</Txt></View>}<Icon n="next" s={18} c={C.faint} /></Row></Press>; })}</Sq> : <Row style={{gap: 16}}><Buddy size={84} still /><Txt c={C.soft} style={{flex: 1}}>Your finished sessions gather here. The first one is waiting on Today.</Txt></Row>}</View>;
}
