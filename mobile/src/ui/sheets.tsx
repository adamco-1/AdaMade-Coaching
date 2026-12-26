import React, {useEffect, useMemo, useState} from 'react';
import {FlatList, ScrollView, TextInput, View} from 'react-native';
import {C, F, PAD} from '../theme';
import {DROPS, EXI, EXL, GRP6, LABEL, MUSCLE, TIERS, heavy} from '../lib/data';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {Session, SetLog, clock, dow, kfmt, nfmt, recOf, stats, ymd} from '../lib/stats';
import {energyOf, glowCount, kgOf, nextMile, proteinOf, todayOf, useApp} from '../lib/store';
import {go} from '../nav';
import {HoldBtn, LineChart, Segs} from './bits';
import {Ring} from './Dial';
import {Figure} from './Figure';
import {Icon} from './Icon';
import {Btn, Count, Metal, Morph, Pill, Press, Rise, Row, Sq, Tile, Txt, WEB, useFrame} from './kit';
import {Wheel} from './Wheel';
import {SheetScroll, closeSheet, openSheet, toast} from './fx';

const day = (t: number, o: Intl.DateTimeFormatOptions) => new Date(t).toLocaleDateString('en-GB', o);
export const DAYN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const fmtSet = (id: string, s: SetLog) => { const t = EXI[id].t; if (t === 't') return `${s.sec} s`; if (t === 'm') return `${s.m} m`; if (t === 'd') return `${nfmt(s.kg || 0)} kg × ${s.m} m`; return s.kg ? `${nfmt(s.kg)} kg × ${s.r}` : `${s.r} reps`; };
const Info = ({k, v, c}: {k: string; v: string; c?: string}) => <Row style={{justifyContent: 'space-between', paddingVertical: 13, borderTopWidth: 1, borderColor: C.line, gap: 16}}><Txt c={C.soft}>{k}</Txt><Txt v="med" c={c} style={{flexShrink: 1, textAlign: 'right'}}>{v}</Txt></Row>;
/* every sheet opens with its name on the grab line */
const Ttl = ({t, b}: {t: string; b?: string}) => <View style={{marginTop: -34, marginBottom: 4, paddingRight: 46}}><Txt v="h1" size={24} accessibilityRole="header">{t}</Txt>{b && <Txt c={C.soft} style={{marginTop: 8}}>{b}</Txt>}</View>;
const Stat = ({k, v}: {k: string; v: string}) => <Sq r={26} fill={C.panel2} style={{flex: 1, padding: 13}}><Txt v="small" size={13} c={C.faint}>{k}</Txt><Txt v="num" size={19} style={{marginTop: 4}} numberOfLines={1} adjustsFontSizeToFit>{v}</Txt></Sq>;

/* ---------- plus: anything you want to log ---------- */
export function AddSheet() {
  const s = useApp(), {w} = useFrame(), z = (w - 12 - PAD * 2 - 12) / 2, hop = (f: () => void) => () => { closeSheet(); setTimeout(f, 300); };
  const T: [string, string, string, string, () => void][] = [['bowl', 'Protein', `${s.fuel[ymd(Date.now())] || 0} of ${proteinOf(s)} g today`, C.peach, () => openSheet(<FuelSheet />)], ['scale', 'Weight', s.logs.length ? `Last ${kgOf(s)} kg` : 'Your first weigh in', C.aqua, () => openSheet(<WeightSheet />)], ['breath', 'Three breaths', '30 seconds', C.sky, hop(() => go('Breathe'))], ['dumbbell', 'Free session', 'Outside your plan', C.lilac, () => (s.live ? hop(() => go('Workout'))() : openSheet(<LibrarySheet title="Start with" onPick={id => { s.beginFree(id); closeSheet(); setTimeout(() => go('Workout'), 260); }} />, true))]];
  return <View style={{paddingHorizontal: PAD}}><Ttl t="Log something" /><Row style={{flexWrap: 'wrap', gap: 12, marginTop: 14}}>{T.map(([i, t, b, c, f], k) => <Rise key={t} i={k}><Press onPress={f} label={`${t}. ${b}`}><Sq r={36} fill={C.panel2} style={{width: z, padding: 18, height: 138, justifyContent: 'space-between'}}><Icon n={i} s={30} c={c} /><View><Txt v="h3">{t}</Txt><Txt v="small" size={13} c={C.faint} style={{marginTop: 1}}>{b}</Txt></View></Sq></Press></Rise>)}</Row></View>;
}

/* ---------- protein: one number, four taps ---------- */
const FOOD: [string, number, string][] = [['Palm of meat', 28, 'bowl'], ['Protein shake', 25, 'glass'], ['Pot of yoghurt', 10, 'drop'], ['One egg', 6, 'orb']];
export function FuelSheet() {
  const s = useApp(), g = s.fuel[ymd(Date.now())] || 0, T = proteinOf(s), {w} = useFrame(), z = (w - 12 - PAD * 2 - 10) / 2, [last, setLast] = useState(0), left = T - g;
  const add = (n: number) => { const was = g; s.addFuel(n); setLast(n); if (was < T && was + n >= T) { hx.win(); play('win'); } else { hx.firm(); play('log'); } };
  return <SheetScroll pad={PAD}><Ttl t="Protein" />
    <View style={{alignItems: 'center', marginTop: 10}}><Ring size={176} v={g / T} sw={10} colors={g >= T ? ['#8FE3CF', '#E8FFF6'] : ['#F2A3C7', '#FFD9E8']}><Count to={g} from={g} ms={500} size={50} /><Txt v="small" c={C.faint}>of {T} g</Txt></Ring><Morph k={left > 0 ? 'a' + left : 'done'} style={{marginTop: 12, height: 22}}><Txt v="small" center c={C.soft}>{left > 0 ? `${left} g to go. About ${Math.max(1, Math.round(left / 28))} ${Math.round(left / 28) > 1 ? 'palms' : 'palm'} of meat or fish.` : 'Target met. Your muscles have what they need.'}</Txt></Morph></View>
    <Row style={{flexWrap: 'wrap', gap: 10, marginTop: 16}}>{FOOD.map(([t, n, i]) => <Press key={t} onPress={() => add(n)} sound={null} haptic={null} label={`Add ${n} grams, ${t}`}><Sq r={30} fill={C.panel2} style={{width: z, padding: 15, height: 92, justifyContent: 'space-between'}}><Txt v="med" size={15} numberOfLines={1}>{t}</Txt><Row style={{justifyContent: 'space-between'}}><Txt v="num" size={20}>+{n}</Txt><Icon n="plus" s={20} c={C.faint} /></Row></Sq></Press>)}</Row>
    <Row style={{justifyContent: 'space-between', marginTop: 14, minHeight: 44}}><Txt v="small" c={C.faint} style={{flex: 1}}>Energy guide: about {nfmt(energyOf(s))} kcal a day</Txt>{last > 0 && <Press onPress={() => { s.addFuel(-last); setLast(0); }} label="Undo the last one" hit={8} style={{height: 44, justifyContent: 'center', paddingLeft: 14}}><Txt v="label" size={14} c={C.soft}>Undo</Txt></Press>}</Row>
  </SheetScroll>;
}

/* ---------- a rest day still counts ---------- */
export function WalkSheet() {
  const s = useApp();
  return <View style={{paddingHorizontal: PAD}}><Ttl t="Ten easy minutes" b="A walk, a stretch, the stairs at work. On rest days, easy movement helps you recover." /><View style={{height: 20}} /><HoldBtn title="Hold when it is done" onDone={() => { const all = s.close('move'); s.addXp(15); closeSheet(); toast(all ? 'All three closed. A light is waiting.' : 'Movement closed for today.', 'check'); }} /></View>;
}

/* ---------- today's note ---------- */
export const noteOf = () => DROPS[dow() % DROPS.length];
export function NoteSheet() { const d = noteOf(); return <View style={{paddingHorizontal: PAD}}><Txt v="cap" c={C.faint} style={{marginTop: -30}}>{d.n}</Txt><View style={{marginTop: 26}}><Metal max={32}>{d.t.length > 18 ? d.t.replace(/^(.{8,}?\S*) (.*)$/, '$1\n$2') : d.t}</Metal></View><Rise d={160}><Txt size={18} c={C.soft} style={{marginTop: 16, lineHeight: 27}}>{d.b}</Txt></Rise><Btn title="Got it" onPress={closeSheet} style={{marginTop: 26}} /></View>; }

/* ---------- streak ---------- */
export function StreakSheet() {
  const s = useApp(), n = glowCount(s.glow), nx = nextMile(n), mk = ymd(Date.now()).slice(0, 7), mc = Object.keys(s.glow).filter(d => d.startsWith(mk)).length, month = new Date().toLocaleDateString('en-GB', {month: 'long'});
  return <SheetScroll pad={PAD}>
    <View style={{alignItems: 'center', marginTop: -20}}><Ring size={208} v={n / nx} sw={8} colors={['#D79A74', '#FFE3A3', '#FFF9E6']}><Txt v="num" size={80}>{n}</Txt><Txt v="small" c={C.soft} style={{marginTop: -2}}>{n === 1 ? 'day in a row' : 'days in a row'}</Txt></Ring><Txt center c={C.soft} style={{marginTop: 18, maxWidth: 300}}>Train, or take three breaths on a rest day. Either one keeps your streak.</Txt></View>
    <View style={{marginTop: 22}}><Info k={`At ${nx} days`} v="A new light" /><Info k="Your best" v={`${Math.max(s.bestGlow, n)} days`} /><Info k="Cover days left" v={`${s.softDays}`} /><Info k={`${month} light, Frost`} v={mc >= 15 ? 'Yours' : `${mc} of 15 days`} c={mc >= 15 ? C.mint : undefined} /></View>
    <Txt v="small" c={C.faint} style={{marginTop: 10}}>If you miss a day, a cover day is used for you.</Txt>
  </SheetScroll>;
}

/* ---------- one exercise ---------- */
export function ExSheet({id, back}: {id: string; back?: () => void}) {
  const x = EXI[id], hist = useApp(s => s.hist), {w} = useFrame(), r = useMemo(() => recOf(hist, id), [hist, id]);
  const runs = useMemo(() => hist.map(h => ({h, e: h.ex.find(e => e.id === id)})).filter(q => q.e), [hist, id]), best = runs.map(q => Math.max(...q.e!.sets.map(s => (x.t === 't' ? s.sec || 0 : x.t === 'm' ? s.m || 0 : s.kg ? s.kg * (1 + (s.r || 0) / 30) : s.r || 0))));
  const T: [string, string][] = x.t === 't' ? [['Longest', `${r.sec} s`]] : x.t === 'm' ? [['Longest', `${r.m} m`]] : x.t === 'b' && !r.kg ? [['Most reps', String(r.r)]] : [['Heaviest', `${nfmt(r.kg)} kg`], ['Est. 1RM', r.rm ? `${nfmt(r.rm)} kg` : '-'], ['Best set', r.vol ? `${nfmt(r.vol)} kg` : '-']];
  const cues = x.cue.split(/(?<=\.)\s+/).filter(Boolean);
  return <SheetScroll pad={PAD}>
    <View style={{marginTop: -34, paddingRight: 46, minHeight: 30}}>{back ? <Press onPress={back} label="Back" hit={10}><Row style={{gap: 4, height: 34}}><Icon n="back" s={18} c={C.soft} /><Txt v="label" size={15} c={C.soft}>Back</Txt></Row></Press> : <Txt v="cap" c={C.faint} style={{lineHeight: 34}}>How to</Txt>}</View>
    <View style={{alignItems: 'center', paddingVertical: 4}}><Figure id={id} size={Math.min(250, w - 120)} /></View>
    <Metal max={34} width={w - 12 - PAD * 2}>{x.n.length > 15 ? x.n.replace(/^(\S+(?: \S+)*?) (\S+)$/, '$1\n$2') : x.n}</Metal>
    <Row style={{gap: 7, marginTop: 12, flexWrap: 'wrap'}}>{x.m.map(m => <Pill key={m} bg={C.mint + '24'} style={{height: 30}}><Txt v="label" c={C.mint}>{MUSCLE[m]}</Txt></Pill>)}{x.s.map(m => <Pill key={m} style={{height: 30}}><Txt v="label" c={C.soft}>{MUSCLE[m]}</Txt></Pill>)}</Row>
    <View style={{marginTop: 18, gap: 12}}>{cues.map((q, i) => <Row key={i} style={{gap: 14, alignItems: 'flex-start'}}><Txt v="num" size={15} c={C.faint} style={{lineHeight: 23, width: 16}}>{i + 1}</Txt><Txt style={{flex: 1}} c={C.soft}>{q}</Txt></Row>)}</View>
    {r.n > 0 ? <><Row style={{gap: 8, marginTop: 24}}>{T.map(([k, v]) => <Stat key={k} k={k} v={v} />)}</Row>
      {best.length > 2 && <View style={{marginTop: 20}}><LineChart vals={best} w={w - 12 - PAD * 2} h={110} colors={[C.violet, C.lilac]} /></View>}
      <Txt v="cap" c={C.faint} style={{marginTop: 18, marginBottom: 8}}>Last times</Txt>{runs.slice(-3).reverse().map(q => <Info key={q.h.id} k={day(q.h.t0, {day: 'numeric', month: 'short'})} v={q.e!.sets.map(s => (x.t === 'w' ? `${nfmt(s.kg || 0)}×${s.r}` : fmtSet(id, s))).join('  ')} />)}</>
      : <Txt v="small" c={C.faint} style={{marginTop: 20}}>Your records appear here after your first set.</Txt>}
  </SheetScroll>;
}

/* ---------- the library ---------- */
export function LibrarySheet({title = 'Exercise library', near, onPick}: {title?: string; near?: string; onPick?: (id: string) => void}) {
  const [q, setQ] = useState(''), [g, setG] = useState<string>(near ? 'near' : 'all'), kit = useApp(s => s.ans.kit);
  /* closest match first: same movement, then same main muscle */
  const near_ = (x: (typeof EXL)[number]) => { const b = near ? EXI[near] : null; return b ? (x.pose === b.pose ? 2 : 0) + (x.m[0] === b.m[0] ? 1 : 0) : 0; };
  const list = useMemo(() => { const n = q.trim().toLowerCase(), base = near ? EXI[near] : null, mus = g === 'near' ? base!.m : g === 'all' ? null : GRP6.find(x => x[0] === g)![3];
    return EXL.filter(x => (!n || x.n.toLowerCase().includes(n) || x.q.toLowerCase().includes(n)) && (!mus || n || x.m.some(m => mus.includes(m))) && x.id !== near).sort((a, b) => (g === 'near' ? near_(b) - near_(a) : 0) || (kit === 'home' ? +(b.q === 'Dumbbell') - +(a.q === 'Dumbbell') : kit === 'body' ? +(b.q === 'Bodyweight') - +(a.q === 'Bodyweight') : 0)); }, [q, g, near, kit]);
  const G: [string, string][] = [...(near ? [['near', 'Same muscle'] as [string, string]] : []), ['all', 'All'], ...GRP6.map(x => [x[0], x[1]] as [string, string])];
  return <View style={{flex: 1}}>
    <View style={{paddingHorizontal: PAD}}><Txt v="h1" size={24} style={{marginTop: -30, marginRight: 50}}>{title}</Txt>
      <Row style={{height: 50, borderRadius: 999, backgroundColor: 'rgba(255,255,255,.07)', paddingHorizontal: 18, gap: 10, marginTop: 18}}><Icon n="search" s={21} c={C.faint} /><TextInput value={q} onChangeText={setQ} placeholder="Search by name or equipment" placeholderTextColor={C.faint} accessibilityLabel="Search exercises" style={[{flex: 1, color: C.ink, fontFamily: F.med, fontSize: 16, height: 50}, WEB && ({outlineStyle: 'none'} as any)]} /></Row></View>
    <View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: PAD, gap: 8, paddingVertical: 14}}>{G.map(([k, l]) => <Press key={k} sound="tick" haptic="tick" onPress={() => setG(k)} label={l} selected={g === k} style={{height: 40, borderRadius: 999, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: g === k ? '#fff' : 'rgba(255,255,255,.07)'}}><Txt v="label" size={14} c={g === k ? C.night : C.soft}>{l}</Txt></Press>)}</ScrollView></View>
    <FlatList data={list} keyExtractor={x => x.id} initialNumToRender={8} windowSize={5} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: PAD, paddingBottom: 30}} ListEmptyComponent={<Txt c={C.soft} style={{paddingVertical: 24}}>Nothing by that name. Try a muscle or a piece of kit.</Txt>}
      renderItem={({item: x}) => <Press onPress={() => (onPick ? onPick(x.id) : openSheet(<ExSheet id={x.id} back={() => openSheet(<LibrarySheet />, true)} />, true))} label={x.n} scale={0.98}><Row style={{gap: 15, minHeight: 82}}><Sq r={16} fill={C.panel2} style={{width: 66, height: 66, alignItems: 'center', justifyContent: 'center'}}><Figure id={x.id} size={57} still /></Sq><View style={{flex: 1}}><Txt v="med" size={17}>{x.n}</Txt><Txt v="small" c={C.faint}>{MUSCLE[x.m[0]]}, {x.q.toLowerCase()}</Txt></View><Icon n={onPick ? 'plus' : 'next'} s={20} c={C.faint} /></Row></Press>} />
  </View>;
}

/* ---------- a finished session ---------- */
export function SessionSheet({h}: {h: Session}) {
  const s = stats(h);
  return <SheetScroll pad={PAD}><View style={{marginTop: -32, paddingRight: 46}}><Txt v="cap" c={C.faint}>{day(h.t0, {weekday: 'long', day: 'numeric', month: 'long'})}</Txt></View><View style={{marginTop: 14}}><Metal max={34} width={300}>{h.name}</Metal></View>
    <Row style={{marginTop: 18, gap: 8}}>{([['Time', clock(h.dur)], ['Lifted', kfmt(s.vol) + ' kg'], ['Records', String(s.prs.length)]] as const).map(([k, v]) => <Stat key={k} k={k} v={v} />)}</Row>
    {s.vol > 0 && <Txt v="small" c={C.soft} style={{marginTop: 14}}>{heavy(s.vol)}.{h.effort ? ` You rated the effort ${h.effort} of 10.` : ''}</Txt>}
    <View style={{marginTop: 12}}>{h.ex.map((e, i) => <View key={i} style={{paddingVertical: 14, borderTopWidth: 1, borderColor: C.line}}><Txt v="med">{EXI[e.id].n}</Txt><Row style={{flexWrap: 'wrap', gap: 7, marginTop: 9}}>{e.sets.map((q, j) => <View key={j} style={{paddingHorizontal: 11, height: 30, justifyContent: 'center', borderRadius: 99, backgroundColor: q.pr ? 'rgba(255,227,163,.18)' : 'rgba(255,255,255,.07)'}}><Txt v="label" c={q.pr ? C.gold : C.soft}>{fmtSet(e.id, q)}</Txt></View>)}</Row></View>)}</View>
  </SheetScroll>;
}

/* ---------- bodyweight ---------- */
export function WeightSheet() {
  const s = useApp(), last = kgOf(s), [kg, setKg] = useState(last), {w} = useFrame(), d = Math.round((kg - last) * 10) / 10, t = s.logs.length ? (d === 0 ? 'Same as last time' : `${Math.abs(d)} kg ${d < 0 ? 'down' : 'up'} on last time`) : 'Your first weigh in';
  return <View style={{paddingHorizontal: PAD}}><Ttl t="Weight today" /><Morph k={t} style={{marginTop: 4}} align="flex-start"><Txt c={C.soft}>{t}</Txt></Morph><View style={{marginVertical: 8, alignItems: 'center'}}><Wheel label="Weight" value={last} onChange={setKg} min={40} max={180} step={0.1} unit="kg" rows={5} width={Math.min(300, w - 60)} /></View><Btn title={`Save ${kg.toFixed(1)} kg`} onPress={() => { s.logWeight(kg); closeSheet(); toast('Weight saved.', 'check'); play('log'); }} /></View>;
}
export function GoalSheet() {
  const s = useApp(), st = s.goalKg || kgOf(s), [kg, setKg] = useState(st), {w} = useFrame();
  return <View style={{paddingHorizontal: PAD}}><Ttl t="Target weight" b="A quiet line on your chart. Change it whenever you like." /><View style={{marginVertical: 8, alignItems: 'center'}}><Wheel label="Target weight" value={st} onChange={setKg} min={40} max={180} step={0.5} unit="kg" rows={5} width={Math.min(300, w - 60)} /></View><Btn title="Set target" onPress={() => { s.set({goalKg: kg}); closeSheet(); toast(`Target set at ${kg} kg.`, 'target'); }} /></View>;
}

/* ---------- a session's menu: start it, look at it, move it ---------- */
export function DayMenu({d}: {d: number}) {
  const s = useApp(), t = todayOf(s), p = t.plan[d], [mv, setMv] = useState(false), done = t.doneMap[d];
  /* only days that are still ahead, and never onto a session that is already done */
  const days = DAYN.map((n, i) => ({n, i, o: s.wd.indexOf(i)})).filter(q => q.i >= dow() && (q.o < 0 || !t.doneMap[q.o] || q.o === d));
  return <View style={{paddingHorizontal: PAD}}><Ttl t={mv ? 'Move to' : p.name} b={mv ? undefined : `${DAYN[s.wd[d]]}, ${p.ex.length} exercises, ${s.ans.len} minutes`} />
    {mv ? <View style={{gap: 8, marginTop: 12}}>{days.map(({n, i, o}) => { const me = i === s.wd[d]; return <Press key={n} disabled={me} onPress={() => { s.moveDay(d, i); closeSheet(); toast(o >= 0 ? `Swapped with ${t.plan[o].name}.` : `${p.name} is now on ${n}.`, 'calendar'); }} label={n} scale={0.98}><Row style={{height: 50, borderRadius: 99, paddingHorizontal: 20, justifyContent: 'space-between', backgroundColor: me ? '#fff' : 'rgba(255,255,255,.06)'}}><Txt v="med" c={me ? C.night : C.ink}>{n}</Txt><Txt v="small" c={me ? 'rgba(11,8,18,.6)' : C.faint}>{me ? 'Now' : o >= 0 ? `Swap with ${t.plan[o].name}` : 'Free'}</Txt></Row></Press>; })}</View>
      : <View style={{gap: 8, marginTop: 18}}><Btn title={done ? 'Do it again' : 'Open session'} onPress={() => { closeSheet(); setTimeout(() => go('Plan', {d}), 240); }} />{!done && days.some(q => q.i !== s.wd[d]) && <Btn kind="dark" title="Move to another day" onPress={() => setMv(true)} />}</View>}</View>;
}

/* ---------- plans ---------- */
export function PlansSheet() {
  const s = useApp(), [pick, setPick] = useState(s.tier);
  return <SheetScroll><Ttl t="Coaching plans" /><Segs style={{marginTop: 18}} value={s.bill} set={b => s.set({bill: b})} items={[['weekly', 'Weekly'], ['monthly', 'Monthly, save 20%']]} />
    <View style={{gap: 12, marginTop: 16}}>{TIERS.map(t => { const on = t.id === pick; return <Press key={t.id} onPress={() => setPick(t.id)} label={t.name} selected={on} scale={0.98}><Sq r={36} fill={on ? 'todo' : C.panel2} style={{padding: 18}}><Row style={{justifyContent: 'space-between', gap: 10}}><Txt v="h2" size={18} style={{flex: 1}}>{t.name}</Txt><Txt v="num" size={22}>${s.bill === 'weekly' ? t.w : t.mo}</Txt></Row><Txt v="small" c={C.soft} style={{marginTop: 4}}>{t.weeks}-week programme, billed {s.bill}</Txt>{on && <View style={{gap: 9, marginTop: 14}}>{t.items.map(x => <Row key={x} style={{gap: 10, alignItems: 'flex-start'}}><Icon n="check" s={19} c={C.mint} w={2.4} /><Txt v="small" size={15} style={{flex: 1}}>{x}</Txt></Row>)}</View>}</Sq></Press>; })}</View>
    <Txt v="small" c={C.faint} style={{marginTop: 14}}>Messages and video reviews happen on WhatsApp.</Txt>
    <Btn style={{marginTop: 16}} title={pick === s.tier ? 'This is your plan' : 'Switch to this plan'} disabled={pick === s.tier} onPress={() => { s.set({tier: pick, status: 'active'}); closeSheet(); toast('Plan changed. This is a prototype, so nothing was charged.', 'check'); }} /></SheetScroll>;
}
