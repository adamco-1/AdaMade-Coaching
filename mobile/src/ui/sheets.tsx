import React, {useEffect, useMemo, useState} from 'react';
import {FlatList, ScrollView, TextInput, View} from 'react-native';
import {AURAS, AuraId, C, F, PAD} from '../theme';
import {EXI, EXL, GRP6, LABEL, MUSCLE, TIERS, heavy} from '../lib/data';
import {hx} from '../lib/haptics';
import {loop, looping, play} from '../lib/sound';
import {Session, SetLog, addDays, clock, dow, kfmt, monday, nfmt, recOf, stats, ymd} from '../lib/stats';
import {glowCount, nextBubble, suggest, todayOf, useApp} from '../lib/store';
import {go} from '../nav';
import {LineChart, Segs, StepSlider, Wave} from './bits';
import {Buddy} from './Buddy';
import {Figure} from './Figure';
import {Icon} from './Icon';
import {Bar, Btn, Count, Fade, Pill, Press, Row, Sq, Tile, Txt, WEB, useFrame} from './kit';
import {Wheel} from './Wheel';
import {SheetScroll, closeSheet, openSheet, toast} from './fx';

const day = (t: number, o: Intl.DateTimeFormatOptions) => new Date(t).toLocaleDateString('en-GB', o);
export const fmtSet = (id: string, s: SetLog) => { const t = EXI[id].t; if (t === 't') return `${s.sec} s`; if (t === 'm') return `${s.m} m`; if (t === 'd') return `${nfmt(s.kg || 0)} kg × ${s.m} m`; return s.kg ? `${nfmt(s.kg)} kg × ${s.r}` : `${s.r} reps`; };
const Info = ({k, v, c}: {k: string; v: string; c?: string}) => <Row style={{justifyContent: 'space-between', paddingVertical: 14, borderTopWidth: 1, borderColor: C.line, gap: 16}}><Txt c={C.soft}>{k}</Txt><Txt v="med" c={c} style={{flexShrink: 1, textAlign: 'right'}}>{v}</Txt></Row>;

/* ---------- Glow ---------- */
export function GlowSheet() {
  const s = useApp(), n = glowCount(s.glow), nx = nextBubble(n), now = new Date(), first = new Date(now.getFullYear(), now.getMonth(), 1), days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(), lead = dow(first), {w} = useFrame(), cell = (w - 48) / 7;
  return <SheetScroll>
    <View style={{alignItems: 'center', paddingTop: 4}}><Icon n="glow" s={54} c={C.gold} tint={0.4} /><Txt v="num" size={86} style={{marginTop: 2}}>{n}</Txt><Txt v="h2" size={22} style={{marginTop: -4}}>{n === 1 ? 'day glowing' : 'days glowing'}</Txt><Txt v="small" size={15} c={C.soft} style={{marginTop: 8}}>{nx - n} {nx - n === 1 ? 'day' : 'days'} to your {nx} day bubble. Your best is {Math.max(s.bestGlow, n)}.</Txt></View>
    <Row style={{flexWrap: 'wrap', marginTop: 26}}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <Txt key={'h' + i} v="tiny" c={C.faint} center style={{width: cell, marginBottom: 8}}>{d}</Txt>)}{Array.from({length: lead}, (_, i) => <View key={'e' + i} style={{width: cell, height: 42}} />)}{Array.from({length: days}, (_, i) => { const g = s.glow[ymd(addDays(first, i))], today = i + 1 === now.getDate(), fut = i + 1 > now.getDate(); return <View key={i} style={{width: cell, height: 42, alignItems: 'center', justifyContent: 'center'}}><View style={{width: 35, height: 35, borderRadius: 35, alignItems: 'center', justifyContent: 'center', backgroundColor: g === 'train' ? C.gold : g === 'breath' ? 'rgba(255,227,163,.24)' : g === 'soft' ? 'rgba(156,199,255,.24)' : 'transparent', borderWidth: today ? 2 : 0, borderColor: '#fff'}}><Txt v="label" c={g === 'train' ? '#4A2E00' : g ? C.ink : fut ? C.ghost : C.faint}>{i + 1}</Txt></View></View>; })}</Row>
    <Row style={{gap: 16, marginTop: 14, justifyContent: 'center', flexWrap: 'wrap'}}>{[[C.gold, 'Trained'], ['rgba(255,227,163,.34)', 'Breathed'], ['rgba(156,199,255,.4)', 'Soft day']].map(([c, l]) => <Row key={l} style={{gap: 7}}><View style={{width: 11, height: 11, borderRadius: 11, backgroundColor: c}} /><Txt v="small" c={C.soft}>{l}</Txt></Row>)}</Row>
    <Sq r={36} fill={C.panel2} style={{padding: 18, marginTop: 24, flexDirection: 'row', gap: 16, alignItems: 'center'}}><Tile size={50} fill="rgba(156,199,255,.18)"><Icon n="moon" s={27} c="#9CC7FF" /></Tile><View style={{flex: 1}}><Txt v="h3" size={17}>{s.softDays} soft {s.softDays === 1 ? 'day' : 'days'} in reserve</Txt><Txt v="small" c={C.soft} style={{marginTop: 2}}>Miss a day and one is used for you, quietly.</Txt></View></Sq>
    <Txt v="small" size={15} c={C.soft} center style={{marginTop: 22, lineHeight: 22, paddingHorizontal: 12}}>Rest is part of the plan, so rest days count. Train, or take three breaths with Buddy, and the day glows.</Txt>
  </SheetScroll>;
}

/* ---------- a session, before you start ---------- */
export function DaySheet({day: d}: {day: number}) {
  const s = useApp(), t = todayOf(s), p = t.plan[d], done = t.doneMap[d], [pl, setPl] = useState(false);
  const DN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  useEffect(() => () => { if (looping() === 'hum') loop(null); }, []);
  const start = () => { if (!s.live) s.begin(d); loop(null); closeSheet(); setTimeout(() => go('Workout'), 180); };
  return <View style={{flex: 1}}>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: PAD, paddingBottom: 110}}>
      <Txt v="label" size={15} c={C.lilac}>{s.wd[d] === dow() ? 'Today' : DN[s.wd[d]]}</Txt><Txt v="h1" style={{marginTop: 4}}>{p.name}</Txt>
      <Row style={{gap: 8, marginTop: 14, flexWrap: 'wrap'}}><Pill><Icon n="clock" s={17} /><Txt v="label" size={14}>{s.ans.len} min</Txt></Pill><Pill><Icon n="dumbbell" s={17} /><Txt v="label" size={14}>{p.ex.length} exercises</Txt></Pill><Pill><Txt v="label" size={14}>{LABEL.kit[s.ans.kit]}</Txt></Pill></Row>
      <Press label="Play the soft spoken walkthrough" onPress={() => { loop(pl ? null : 'hum'); setPl(!pl); }} style={{marginTop: 20}} scale={0.98}><Sq r={36} fill="deep" style={{padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14}}><View style={{width: 48, height: 48, borderRadius: 48, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center'}}><Icon n={pl ? 'pause' : 'play'} s={24} c={C.night} /></View><View style={{flex: 1}}><Txt v="med">Soft spoken walkthrough</Txt><Txt v="small" c={C.soft}>7 min, best with headphones</Txt></View><Wave w={70} h={34} n={12} v={pl ? 1 : 0.3} /></Sq></Press>
      <View style={{marginTop: 24, gap: 4}}>{p.ex.map((e, i) => <Press key={i} onPress={() => openSheet(<ExSheet id={e.id} back={() => openSheet(<DaySheet day={d} />, true)} />, true)} label={e.n} scale={0.98}><Row style={{gap: 16, minHeight: 92}}><Sq r={26} fill={C.panel2} style={{width: 80, height: 80, alignItems: 'center', justifyContent: 'center'}}><Figure id={e.id} size={68} still /></Sq><View style={{flex: 1}}><Txt v="h3" size={18}>{e.n}</Txt><Txt v="small" size={15} c={C.faint} style={{marginTop: 2}}>{e.rx}{EXI[e.id].t === 'w' ? `, start at ${nfmt(suggest(s, e.id, e.rx, 0, []).kg || 0)} kg` : ''}</Txt></View><Icon n="next" s={20} c={C.faint} /></Row></Press>)}</View>
    </ScrollView>
    <Fade h={120} c={C.panel} style={{position: 'absolute', left: 0, right: 0, bottom: 0}} /><View style={{position: 'absolute', left: PAD, right: PAD, bottom: 4}}><Btn title={s.live ? 'Return to your session' : done ? 'Do it again' : s.wd[d] === dow() ? 'Start session' : 'Train this one now'} onPress={start} /></View>
  </View>;
}

/* ---------- one exercise ---------- */
export function ExSheet({id, back}: {id: string; back?: () => void}) {
  const x = EXI[id], hist = useApp(s => s.hist), {w} = useFrame(), r = useMemo(() => recOf(hist, id), [hist, id]);
  const runs = useMemo(() => hist.map(h => ({h, e: h.ex.find(e => e.id === id)})).filter(q => q.e), [hist, id]), best = runs.map(q => Math.max(...q.e!.sets.map(s => (x.t === 't' ? s.sec || 0 : x.t === 'm' ? s.m || 0 : s.kg ? s.kg * (1 + (s.r || 0) / 30) : s.r || 0))));
  const T: [string, string][] = x.t === 't' ? [['Longest', `${r.sec} s`]] : x.t === 'm' ? [['Longest', `${r.m} m`]] : x.t === 'b' && !r.kg ? [['Most reps', String(r.r)]] : [['Heaviest', `${nfmt(r.kg)} kg`], ['Est. 1RM', r.rm ? `${nfmt(r.rm)} kg` : '-'], ['Best set', r.vol ? `${nfmt(r.vol)} kg` : '-']];
  return <SheetScroll>
    {back && <Press onPress={back} label="Back" hit={10}><Row style={{gap: 4, marginBottom: 4}}><Icon n="back" s={18} c={C.lilac} /><Txt v="label" size={15} c={C.lilac}>Back</Txt></Row></Press>}
    <Sq r={44} fill="deep" style={{alignItems: 'center', paddingVertical: 10}}><Figure id={id} size={Math.min(270, w - 110)} /></Sq>
    <Txt v="h1" size={31} style={{marginTop: 22}}>{x.n}</Txt>
    <Row style={{gap: 8, marginTop: 12, flexWrap: 'wrap'}}>{x.m.map(m => <Pill key={m} bg={C.aqua + '2E'}><Txt v="label" size={14} c={C.aqua}>{MUSCLE[m]}</Txt></Pill>)}{x.s.map(m => <Pill key={m}><Txt v="label" size={14} c={C.soft}>{MUSCLE[m]}</Txt></Pill>)}</Row>
    <Txt style={{marginTop: 18, lineHeight: 25}} c={C.soft}>{x.cue}</Txt>
    {r.n > 0 ? <><Row style={{gap: 10, marginTop: 24}}>{T.map(([k, v]) => <Sq key={k} r={30} fill={C.panel2} style={{flex: 1, padding: 15}}><Txt v="small" c={C.faint}>{k}</Txt><Txt v="num" size={24} style={{marginTop: 4}} numberOfLines={1}>{v}</Txt></Sq>)}</Row>
      {best.length > 2 && <View style={{marginTop: 26}}><Txt v="h3">Your line</Txt><View style={{marginTop: 8}}><LineChart vals={best} w={w - 48} h={120} /></View></View>}
      <Txt v="h3" style={{marginTop: 22, marginBottom: 6}}>Last times</Txt>{runs.slice(-3).reverse().map(q => <Info key={q.h.id} k={day(q.h.t0, {day: 'numeric', month: 'short'})} v={q.e!.sets.map(s => (x.t === 'w' ? `${nfmt(s.kg || 0)}×${s.r}` : fmtSet(id, s))).join('  ')} />)}</>
      : <Sq r={34} fill={C.panel2} style={{padding: 18, marginTop: 24}}><Txt c={C.soft}>Your records appear here after your first set.</Txt></Sq>}
  </SheetScroll>;
}

/* ---------- the library ---------- */
export function LibrarySheet({title = 'Exercise library', near, onPick}: {title?: string; near?: string; onPick?: (id: string) => void}) {
  const [q, setQ] = useState(''), [g, setG] = useState<string>(near ? 'near' : 'all'), kit = useApp(s => s.ans.kit);
  const list = useMemo(() => { const n = q.trim().toLowerCase(), base = near ? EXI[near] : null, mus = g === 'near' ? base!.m : g === 'all' ? null : GRP6.find(x => x[0] === g)![3];
    return EXL.filter(x => (!n || x.n.toLowerCase().includes(n) || x.q.toLowerCase().includes(n)) && (!mus || n || x.m.some(m => mus.includes(m))) && x.id !== near).sort((a, b) => (kit === 'home' ? +(b.q === 'Dumbbell') - +(a.q === 'Dumbbell') : kit === 'body' ? +(b.q === 'Bodyweight') - +(a.q === 'Bodyweight') : 0)); }, [q, g, near, kit]);
  const G: [string, string][] = [...(near ? [['near', 'Same muscle'] as [string, string]] : []), ['all', 'All'], ...GRP6.map(x => [x[0], x[1]] as [string, string])];
  return <View style={{flex: 1}}>
    <View style={{paddingHorizontal: PAD}}><Txt v="h1" size={30}>{title}</Txt>
      <Row style={{height: 54, borderRadius: 999, backgroundColor: 'rgba(255,255,255,.08)', paddingHorizontal: 18, gap: 10, marginTop: 16}}><Icon n="search" s={21} c={C.faint} /><TextInput value={q} onChangeText={setQ} placeholder="Search by name or equipment" placeholderTextColor={C.faint} accessibilityLabel="Search exercises" style={[{flex: 1, color: C.ink, fontFamily: F.med, fontSize: 16, height: 54}, WEB && ({outlineStyle: 'none'} as any)]} /></Row></View>
    <View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: PAD, gap: 8, paddingVertical: 14}}>{G.map(([k, l]) => <Press key={k} sound="tick" haptic="tick" onPress={() => setG(k)} label={l} selected={g === k} style={{height: 42, borderRadius: 999, paddingHorizontal: 17, justifyContent: 'center', backgroundColor: g === k ? '#fff' : 'rgba(255,255,255,.08)'}}><Txt v="label" size={15} c={g === k ? C.night : C.soft}>{l}</Txt></Press>)}</ScrollView></View>
    <FlatList data={list} keyExtractor={x => x.id} initialNumToRender={8} windowSize={5} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: PAD, paddingBottom: 30}} ListEmptyComponent={<Txt c={C.soft} style={{paddingVertical: 24}}>Nothing by that name. Try a muscle or a piece of kit.</Txt>}
      renderItem={({item: x}) => <Press onPress={() => (onPick ? onPick(x.id) : openSheet(<ExSheet id={x.id} back={() => openSheet(<LibrarySheet />, true)} />, true))} label={x.n} scale={0.98}><Row style={{gap: 15, minHeight: 82}}><Sq r={22} fill={C.panel2} style={{width: 66, height: 66, alignItems: 'center', justifyContent: 'center'}}><Figure id={x.id} size={57} still /></Sq><View style={{flex: 1}}><Txt v="med" size={17}>{x.n}</Txt><Txt v="small" c={C.faint}>{MUSCLE[x.m[0]]}, {x.q.toLowerCase()}</Txt></View><Icon n={onPick ? 'plus' : 'next'} s={20} c={C.faint} /></Row></Press>} />
  </View>;
}

/* ---------- a finished session ---------- */
export function SessionSheet({h}: {h: Session}) {
  const s = stats(h);
  return <SheetScroll><Txt v="label" size={15} c={C.lilac}>{day(h.t0, {weekday: 'long', day: 'numeric', month: 'long'})}</Txt><Txt v="h1" size={31} style={{marginTop: 4}}>{h.name}</Txt>
    <Row style={{marginTop: 20, gap: 10}}>{([['Time', clock(h.dur)], ['Lifted', kfmt(s.vol) + ' kg'], ['Records', String(s.prs.length)]] as const).map(([k, v]) => <Sq key={k} r={30} fill={C.panel2} style={{flex: 1, padding: 15}}><Txt v="small" c={C.faint}>{k}</Txt><Txt v="num" size={24} style={{marginTop: 4}} numberOfLines={1}>{v}</Txt></Sq>)}</Row>
    {s.vol > 0 && <Txt c={C.soft} style={{marginTop: 16}}>{heavy(s.vol)}.</Txt>}
    <View style={{marginTop: 14}}>{h.ex.map((e, i) => <View key={i} style={{paddingVertical: 15, borderTopWidth: 1, borderColor: C.line}}><Txt v="h3" size={17}>{EXI[e.id].n}</Txt><Row style={{flexWrap: 'wrap', gap: 8, marginTop: 10}}>{e.sets.map((q, j) => <View key={j} style={{paddingHorizontal: 12, height: 32, justifyContent: 'center', borderRadius: 99, backgroundColor: q.pr ? 'rgba(255,227,163,.18)' : 'rgba(255,255,255,.08)'}}><Txt v="label" size={14} c={q.pr ? C.gold : C.soft}>{fmtSet(e.id, q)}</Txt></View>)}</Row></View>)}</View>
  </SheetScroll>;
}

/* ---------- auras ---------- */
export function AurasSheet() {
  const s = useApp(), {w} = useFrame(), cw = (w - 48 - 12) / 2;
  return <SheetScroll><Txt v="h1" size={31}>Buddy’s auras</Txt><Txt c={C.soft} style={{marginTop: 6}}>Collected by turning up, never for sale.</Txt>
    <Row style={{flexWrap: 'wrap', gap: 12, marginTop: 20}}>{(Object.keys(AURAS) as AuraId[]).map(k => { const A = AURAS[k], got = s.auras.includes(k), on = s.aura === k; return <Press key={k} disabled={!got} onPress={() => { s.set({aura: k}); play('glow', {vol: 0.5}); }} label={`${A.name}. ${got ? (on ? 'Wearing' : 'Tap to wear') : A.how}`} selected={on}><Sq r={36} fill={on ? 'deep' : C.panel2} stroke={on ? C.lilac : undefined} sw={2} style={{width: cw, padding: 16, alignItems: 'center'}}><View style={{opacity: got ? 1 : 0.22}}><Buddy size={96} aura={k} mood={on ? 'happy' : 'calm'} still /></View>{!got && <View style={{position: 'absolute', top: 14, right: 14}}><Icon n={A.limited ? 'snow' : 'lock'} s={20} c={C.faint} /></View>}<Txt v="h3" size={17} style={{marginTop: 8}}>{A.name}</Txt><Txt v="small" c={on ? C.lilac : C.faint} center style={{marginTop: 2, minHeight: 20}}>{on ? 'Wearing now' : got ? 'Tap to wear' : A.how}</Txt></Sq></Press>; })}</Row>
  </SheetScroll>;
}

/* ---------- bodyweight ---------- */
export function WeightSheet() {
  const s = useApp(), last = s.logs.length ? s.logs[s.logs.length - 1].kg : 75, [kg, setKg] = useState(last), {w} = useFrame(), d = Math.round((kg - last) * 10) / 10;
  return <View style={{paddingHorizontal: PAD, alignItems: 'center'}}><Txt v="h1" size={30}>Today’s weight</Txt><Txt c={C.soft} style={{marginTop: 6}}>{s.logs.length ? (d === 0 ? 'Same as last time.' : `${Math.abs(d)} kg ${d < 0 ? 'down' : 'up'} on last time.`) : 'Your first weigh in.'}</Txt><View style={{marginVertical: 14}}><Wheel label="Weight" value={last} onChange={setKg} min={40} max={180} step={0.1} unit="kg" rows={5} width={Math.min(300, w - 48)} /></View><Btn title="Save" style={{width: w - 48}} onPress={() => { s.logWeight(kg); closeSheet(); toast('Weight saved.', 'check'); play('log'); }} /></View>;
}

/* ---------- weekly check-in ---------- */
export function CheckinSheet() {
  const s = useApp(), {w} = useFrame(), last = s.logs.length ? s.logs[s.logs.length - 1].kg : 75, [st, setSt] = useState(0), [kg, setKg] = useState(last), [en, setEn] = useState(3), [winT, setWin] = useState('');
  const W = ['Trained when I did not feel like it', 'Slept better', 'Lifted heavier', 'Moved with more control'], mood = (['sleepy', 'calm', 'calm', 'happy', 'proud'] as const)[en];
  const done = () => { s.logWeight(kg); s.set({checkin: ymd(monday())}); s.say({who: 'me', text: `Weekly check-in: ${kg} kg, energy ${en + 1} of 5. My win: ${winT.toLowerCase()}.`}); s.addXp(30); closeSheet(); play('win'); hx.win(); toast('Sent to Adam. +30 XP', 'spark'); };
  return <View style={{paddingHorizontal: PAD}}><Row style={{gap: 6, marginBottom: 20}}>{[0, 1, 2].map(i => <View key={i} style={{flex: 1}}><Bar v={i <= st ? 1 : 0} h={6} c={C.aqua} /></View>)}</Row>
    {st === 0 && <View style={{alignItems: 'center'}}><Txt v="h1" size={30} center>Where is your weight?</Txt><View style={{marginVertical: 10}}><Wheel label="Weight" value={kg} onChange={setKg} min={40} max={180} step={0.1} unit="kg" rows={3} width={280} /></View></View>}
    {st === 1 && <View style={{alignItems: 'center'}}><Txt v="h1" size={30} center>How was your energy?</Txt><View style={{marginVertical: 10}}><Buddy size={130} mood={mood} /></View><StepSlider label="Energy" n={5} value={en} onChange={setEn} width={w - 48} /><Row style={{justifyContent: 'space-between', width: w - 48, marginTop: 10, marginBottom: 6}}><Txt v="small" c={C.faint}>Running low</Txt><Txt v="small" c={C.faint}>Full of it</Txt></Row></View>}
    {st === 2 && <View><Txt v="h1" size={30} center>One win from the week</Txt><View style={{gap: 10, marginTop: 20}}>{W.map(x => <Press key={x} onPress={() => setWin(x)} label={x} selected={winT === x}><Sq r={30} fill={winT === x ? '#fff' : C.panel2} style={{padding: 19}}><Txt v="med" size={17} c={winT === x ? C.night : C.ink}>{x}</Txt></Sq></Press>)}</View></View>}
    <Btn title={st < 2 ? 'Next' : 'Send to Adam'} disabled={st === 2 && !winT} onPress={() => (st < 2 ? setSt(st + 1) : done())} style={{marginTop: 22}} /></View>;
}

/* ---------- food targets, same sum as the website ---------- */
export function TargetsSheet() {
  const s = useApp(), kg = s.logs.length ? s.logs[s.logs.length - 1].kg : 75, fx = ({fat: 0.85, muscle: 1.1} as Record<string, number>)[s.ans.goal] || 1, kc = Math.round((kg * 30 * fx) / 50) * 50, pr = Math.round((kg * 1.8) / 5) * 5, palms = Math.round(pr / 28);
  return <SheetScroll><Txt v="h1" size={31}>Your daily targets</Txt><Txt c={C.soft} style={{marginTop: 6}}>Worked out from {kg} kg and your goal to {LABEL.goal[s.ans.goal].toLowerCase()}. Adam reviews them at each check-in.</Txt>
    <Row style={{gap: 12, marginTop: 22}}><Sq r={40} fill="warm" style={{flex: 1, padding: 20, minHeight: 150, justifyContent: 'space-between'}}><Txt v="label" size={15}>Energy</Txt><View><Count to={kc} from={kc - 600} size={42} f={n => nfmt(Math.round(n / 10) * 10)} /><Txt c={C.soft}>kcal, about</Txt></View></Sq><Sq r={40} fill="cool" style={{flex: 1, padding: 20, minHeight: 150, justifyContent: 'space-between'}}><Txt v="label" size={15}>Protein</Txt><View><Count to={pr} size={42} f={n => Math.round(n) + ' g'} /><Txt c={C.soft}>a day</Txt></View></Sq></Row>
    <Txt v="h3" style={{marginTop: 26}}>That is about {palms} palms of protein</Txt><Row style={{flexWrap: 'wrap', gap: 10, marginTop: 14}}>{Array.from({length: palms}, (_, i) => <Tile key={i} size={50} fill={C.panel2}><Icon n="bowl" s={26} c={C.peach} /></Tile>)}</Row></SheetScroll>;
}

/* ---------- plans ---------- */
export function PlansSheet() {
  const s = useApp(), [pick, setPick] = useState(s.tier);
  return <SheetScroll><Txt v="h1" size={31}>Coaching plans</Txt><Segs style={{marginTop: 18}} value={s.bill} set={b => s.set({bill: b})} items={[['weekly', 'Weekly'], ['monthly', 'Monthly, save 20%']]} />
    <View style={{gap: 12, marginTop: 16}}>{TIERS.map(t => { const on = t.id === pick; return <Press key={t.id} onPress={() => setPick(t.id)} label={t.name} selected={on} scale={0.98}><Sq r={40} fill={on ? 'cool' : C.panel2} style={{padding: 20}}><Row style={{justifyContent: 'space-between', gap: 10}}><Txt v="h2" size={22} style={{flex: 1}}>{t.name}</Txt><Txt v="num" size={26}>${s.bill === 'weekly' ? t.w : t.mo}</Txt></Row><Txt v="small" c={C.soft} style={{marginTop: 4}}>{t.weeks}-week programme, billed {s.bill}</Txt>{on && <View style={{gap: 9, marginTop: 14}}>{t.items.map(x => <Row key={x} style={{gap: 10, alignItems: 'flex-start'}}><Icon n="check" s={19} c={C.mint} w={2.4} /><Txt v="small" size={15} style={{flex: 1}}>{x}</Txt></Row>)}</View>}</Sq></Press>; })}</View>
    <Btn style={{marginTop: 18}} title={pick === s.tier ? 'This is your plan' : 'Switch to this plan'} disabled={pick === s.tier} onPress={() => { s.set({tier: pick, status: 'active'}); closeSheet(); toast('Plan changed. This is a prototype, so nothing was charged.', 'check'); }} /></SheetScroll>;
}
