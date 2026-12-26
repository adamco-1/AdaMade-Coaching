import React, {useCallback, useMemo, useState} from 'react';
import {ScrollView, View} from 'react-native';
import {LensBars} from '../lens/Lens';
import {C, LIGHTS, LightId, PAD} from '../theme';
import {EXI, KEYLIFTS, exByName, libName} from '../lib/data';
import {Session, addDays, dow, kfmt, muscles, nfmt, parseYmd, recOf, stats, strength, weeks8, ymd} from '../lib/stats';
import {kgOf, useApp} from '../lib/store';
import {BodyMap, sets} from '../ui/BodyMap';
import {Climb} from '../ui/Climb';
import {Head, LineChart, LinkTxt, Orb, Round, Segs} from '../ui/bits';
import {Figure} from '../ui/Figure';
import {Icon} from '../ui/Icon';
import {LitScroll} from '../ui/LitScroll';
import {openSheet} from '../ui/fx';
import {Bar, Btn, Count, Metal, Morph, Press, Rise, Row, Sq, Tile, Txt, useFrame} from '../ui/kit';
import {ExSheet, GoalSheet, LibrarySheet, SessionSheet, WeightSheet, fmtSet} from '../ui/sheets';

type T = 'str' | 'body' | 'hist';
/* Progress: what is behind you. Nothing about today, nothing about the plan ahead. */
export function Progress() {
  const {w, h, top} = useFrame(), [t, setT] = useState<T>('str'), cw = w - PAD * 2;
  return <View style={{flex: 1, backgroundColor: C.bg}}>
    <LitScroll tone={t === 'str' ? 'todo' : t === 'body' ? 'done' : 'gold'} h={h * 0.5} power={0.9} pad={{paddingTop: top + 10, paddingHorizontal: PAD, paddingBottom: 160}}>
      <Segs value={t} set={setT} items={[['str', 'Strength'], ['body', 'Body'], ['hist', 'History']]} />
      <View key={t} style={{marginTop: h < 740 ? 26 : 44}}>{t === 'str' ? <Strength cw={cw} /> : t === 'body' ? <Body cw={cw} /> : <History cw={cw} />}</View>
    </LitScroll></View>;
}
const Big = ({cap, n, unit, sub, sign}: {cap: string; n: number; unit: string; sub: string; sign?: boolean}) => <Rise style={{zIndex: 1}}><Txt v="cap" size={13} center>{cap}</Txt><Row style={{justifyContent: 'center', alignItems: 'baseline', gap: 6, marginTop: 6}}><Count to={n} size={68} f={v => (sign && v > 0 ? '+' : '') + (n % 1 ? v.toFixed(1) : String(Math.round(v)))} /><Txt v="h2" size={24} c={C.soft}>{unit}</Txt></Row><Txt center c={C.soft} style={{marginTop: 4}}>{sub}</Txt></Rise>;

/* ---------- strength ---------- */
function Strength({cw}: {cw: number}) {
  const s = useApp(), S = useMemo(() => strength(s.hist), [s.hist]), v = S.filter(q => q.v !== null).map(q => q.v!), now = v[v.length - 1] ?? 0, trained = S.filter(q => q.n > 0).length;
  const [at, setAt] = useState(7), q = S[at], day = (a: number, o: Intl.DateTimeFormatOptions) => new Date(a).toLocaleDateString('en-GB', o);
  if (s.hist.length < 3) return <Ladder />;
  return <><Big cap="Strength" n={Math.round(q.v ?? now)} unit="%" sign sub={at < 7 ? (q.v === null ? 'Before your first session.' : `The week of ${day(q.a, {day: 'numeric', month: 'long'})}.`) : now > 0 ? `Stronger than your first ${trained > 1 ? 'week' : 'session'}.` : 'Your starting line is set. The next sessions move it.'} />
    {v.length > 1 && <View style={{marginHorizontal: -PAD, marginTop: 14}}><LensBars w={cw + PAD * 2} h={286} vals={S.map(z => z.v)} names={S.map((z, i) => (i === 7 ? 'Now' : `${new Date(z.a).getDate()}/${new Date(z.a).getMonth() + 1}`))} onPick={setAt} /></View>}
    <View style={{gap: 40, marginTop: 36}}><Lifts cw={cw} /><Volume cw={cw} /><Muscles cw={cw} /></View></>;
}
function Lifts({cw}: {cw: number}) {
  const s = useApp(), z = (cw - 10) / 2;
  return <View><Head t="Best lifts" right={<LinkTxt t="All exercises" onPress={() => openSheet(<LibrarySheet />, true)} />} /><Row style={{flexWrap: 'wrap', gap: 10}}>{KEYLIFTS.map((k, i) => { const x = exByName(libName(k, s.ans.kit))!, r = recOf(s.hist, x.id); return <Rise key={k} i={i} d={200}><Press onPress={() => openSheet(<ExSheet id={x.id} />, true)} label={`${x.n}, best ${r.best ? fmtSet(x.id, r.best) : 'not logged'}`}><Sq r={36} style={{width: z, padding: 17, height: 176, justifyContent: 'space-between'}}><View style={{alignItems: 'flex-end', marginTop: -6, marginRight: -6}}><Figure id={x.id} size={84} still ground={false} /></View><View><Txt v="num" size={22}>{r.best ? (r.best.kg ? `${nfmt(r.best.kg)} kg` : fmtSet(x.id, r.best)) : 'Not yet'}</Txt><Txt v="small" c={C.faint} numberOfLines={1} style={{marginTop: 2}}>{x.n}</Txt></View></Sq></Press></Rise>; })}</Row></View>;
}
const HILL = 352;
function Volume({cw}: {cw: number}) {
  const hist = useApp(s => s.hist), W = useMemo(() => weeks8(hist).map(q => { const d = new Date(q.a); return {v: q.vol, l: q.k ? `${d.getDate()}/${d.getMonth() + 1}` : 'Now', name: q.k ? 'Week of ' + d.toLocaleDateString('en-GB', {day: 'numeric', month: 'long'}) : 'This week so far'}; }), [hist]);
  const vals = useMemo(() => W.map(q => q.v), [W]), dates = useMemo(() => W.map(q => q.l), [W]), kg = (v: number) => nfmt(Math.round(v)), says = useMemo(() => W.map(q => `${q.name}, ${kg(q.v)} kg`), [W]), top = Math.max(...vals), best = vals.filter(v => v > 0).length > 1 ? vals.indexOf(top) : -1, [i, setI] = useState(vals[7] > 0 || !top ? 7 : 6), cur = W[i];
  return <View><Head t="Weight lifted" /><Sq r={36} style={{height: HILL}}><Climb vals={vals} dates={dates} says={says} w={cw} h={HILL} r={36} onWeek={setI} />
    <View style={{padding: 20, pointerEvents: 'none'}}><Row style={{alignItems: 'baseline', gap: 6}}><Count to={cur.v} ms={300} size={38} f={kg} /><Txt v="label" size={16} c={C.soft}>kg</Txt></Row><Txt v="small" c={C.soft} style={{marginTop: 2}}>{top ? cur.name + (i === best ? '. Your best week.' : '') : 'The weights you log build this hill.'}</Txt></View></Sq></View>;
}
const list = (A: string[]) => { const L = A.map((a, i) => (i ? a.toLowerCase() : a)); return L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}`; };
function Muscles({cw}: {cw: number}) {
  const hist = useApp(s => s.hist), M = useMemo(() => muscles(hist), [hist]), [sel, setSel] = useState<string | null>(null), m = M.find(q => q.k === sel), low = M.filter(q => q.pc < 0.1), top = Math.max(...M.map(q => q.p)), most = M.filter(q => q.p === top);
  const t = m ? m.l : !top ? 'No sessions in 4 weeks' : `${list(most.map(q => q.l))} did the most`, sub = m ? sets(m) : !top ? 'Your next session lights this up.' : low.length ? `${list(low.map(q => q.l))} had the least.` : 'Well balanced.';
  return <View><Head t="Where the work went" right={<Txt v="small" c={C.faint}>4 weeks</Txt>} /><Sq r={36}>
    <View style={{paddingHorizontal: 20, paddingTop: 20, marginBottom: 14}}><Morph k={t} align="flex-start"><Txt v="h2">{t}</Txt></Morph><Morph k={sub} align="flex-start" style={{marginTop: 2}}><Txt v="small" c={C.soft}>{sub}</Txt></Morph></View>
    <BodyMap items={M} w={cw} sel={sel} onSel={setSel} />
    <Txt v="small" center c={C.faint} style={{paddingHorizontal: 20, paddingTop: 6, paddingBottom: 18}}>{sel ? 'Touch it again to see them all.' : 'Touch a muscle to see its sets.'}</Txt></Sq></View>;
}
/* a new client sees what each step will unlock, not a page of empty charts */
function Ladder() {
  const s = useApp(), n = s.hist.length, R: [string, string, boolean][] = [['Finish your first session', 'Unlocks your best lifts', n >= 1], ['Log your weight', 'Unlocks your body chart', s.logs.length > 0], ['Finish three sessions', 'Unlocks your strength line', n >= 3], ['Train for four weeks', 'Shows where the work goes', false]], at = R.findIndex(r => !r[2]);
  return <View><Metal max={44}>{'How this\n*fills up*'}</Metal><Rise d={160}><Txt c={C.soft} style={{marginTop: 12, marginBottom: 26}}>Every session you log adds a piece of this page.</Txt></Rise>{R.map(([t, b, ok], i) => <Rise key={t} i={i} d={220}><Row style={{gap: 16, alignItems: 'stretch'}}><View style={{width: 30, alignItems: 'center'}}><View style={{width: 30, height: 30, borderRadius: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: ok ? C.mint : i === at ? C.btn : 'rgba(255,232,224,.08)'}}>{ok ? <Icon n="check" s={18} c={C.night} w={2.8} /> : <Txt v="num" size={14} c={i === at ? C.night : C.faint}>{i + 1}</Txt>}</View>{i < 3 && <View style={{flex: 1, width: 2, borderRadius: 2, marginVertical: 5, backgroundColor: ok ? C.mint : 'rgba(255,232,224,.12)'}} />}</View><View style={{flex: 1, paddingBottom: 28, paddingTop: 3}}><Txt v="h3" c={ok || i === at ? C.ink : C.soft}>{t}</Txt><Txt v="small" c={C.faint} style={{marginTop: 1}}>{b}</Txt></View><Txt v="small" c={ok ? C.mint : C.faint} style={{marginTop: 6}}>{ok ? 'Done' : i === 0 ? '' : i === 2 ? `${n} of 3` : ''}</Txt></Row></Rise>)}</View>;
}

/* ---------- body ---------- */
function Body({cw}: {cw: number}) {
  const s = useApp(), [r, setR] = useState<'m' | 'q' | 'y'>('q'), L = s.logs, days = {m: 31, q: 92, y: 366}[r], V = L.filter(q => +parseYmd(q.d) >= Date.now() - days * 864e5), b = kgOf(s), a = V[0], d = V.length > 1 ? Math.round((b - a.kg) * 10) / 10 : 0, g = s.goalKg, gap = g ? Math.round((b - g) * 10) / 10 : 0;
  if (!L.length) return <View><Metal max={44}>{'Weigh in\n*once* a week'}</Metal><Rise d={160}><Txt c={C.soft} style={{marginTop: 12, marginBottom: 24}}>Same day, same time, same scales. Your line starts with the first one, and it sets your protein target too.</Txt><Btn title="Log your first weight" onPress={() => openSheet(<WeightSheet />)} /></Rise></View>;
  return <><Big cap="Weight" n={b} unit="kg" sub={V.length > 1 ? (d === 0 ? 'Steady over this time.' : `${Math.abs(d)} kg ${d < 0 ? 'down' : 'up'} since ${parseYmd(a.d).toLocaleDateString('en-GB', {day: 'numeric', month: 'long'})}.`) : 'One weigh in so far.'} />
    {V.length > 1 && <Rise d={160} style={{marginTop: 20}}><LineChart key={r} vals={V.map(q => q.kg)} w={cw} h={160} colors={['#FFF0DC', C.lamp]} goal={g ?? undefined} /></Rise>}
    <Segs style={{marginTop: 16}} value={r} set={setR} items={[['m', 'Month'], ['q', '3 months'], ['y', 'Year']]} />
    <Row style={{gap: 9, marginTop: 16}}><View style={{flex: 1}}><Btn title="Log weight" onPress={() => openSheet(<WeightSheet />)} /></View><View style={{flex: 1}}><Btn kind="dark" title={g ? 'Change target' : 'Set a target'} onPress={() => openSheet(<GoalSheet />)} /></View></Row>
    {!!g && <Txt v="small" c={C.soft} center style={{marginTop: 14}}>{Math.abs(gap) < 0.3 ? `You are at your target of ${g} kg.` : `${Math.abs(gap)} kg from your target of ${g} kg.`}</Txt>}
    <View style={{marginTop: 34}}><Head t="Weigh-ins" /><Sq r={36} style={{paddingHorizontal: 18, paddingVertical: 4}}>{L.slice(-6).reverse().map((q, i, A) => { const pv = L[L.indexOf(q) - 1], k = pv ? Math.round((q.kg - pv.kg) * 10) / 10 : 0; return <Row key={q.d} style={{height: 54, justifyContent: 'space-between', borderTopWidth: i ? 1 : 0, borderColor: C.line}}><Txt c={C.soft}>{parseYmd(q.d).toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'short'})}</Txt><Row style={{gap: 14}}><Txt v="small" c={C.faint}>{pv && k ? `${k > 0 ? '+' : ''}${k}` : ''}</Txt><Txt v="num" size={17}>{q.kg.toFixed(1)}</Txt></Row></Row>; })}</Sq></View></>;
}

/* ---------- history ---------- */
function History({cw}: {cw: number}) {
  const s = useApp(), [m, setM] = useState(0), now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + m, 1), len = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), lead = dow(first), cell = (cw - 36 - 6 * 6) / 7, tr = useMemo(() => new Map(s.hist.map(h => [ymd(h.t0), h])), [s.hist]), cnt = [...tr.keys()].filter(k => k.startsWith(ymd(first).slice(0, 7))).length, old = s.hist.length ? new Date(s.hist[0].t0) : now, min = (old.getFullYear() - now.getFullYear()) * 12 + old.getMonth() - now.getMonth();
  return <><Big cap="Sessions finished" n={s.hist.length} unit="" sub={s.hist.length ? `${kfmt(s.hist.reduce((a, h) => a + stats(h).vol, 0))} kg lifted in all.` : 'The first one is waiting on your Homepage.'} />
    <Rise d={140} style={{marginTop: 24}}><Sq r={36} style={{padding: 18}}><Row style={{justifyContent: 'space-between', marginBottom: 12, marginTop: -6, marginRight: -6}}><View><Txt v="h3">{first.toLocaleDateString('en-GB', {month: 'long'})}</Txt><Txt v="small" c={C.faint}>{cnt === 1 ? '1 day trained' : `${cnt} days trained`}</Txt></View><Row style={{gap: 6}}><Round n="back" label="Month before" s={40} onPress={() => m > min && setM(m - 1)} c={m > min ? C.ink : C.ghost} bg="rgba(255,232,224,.06)" /><Round n="next" label="Month after" s={40} onPress={() => m < 0 && setM(m + 1)} c={m < 0 ? C.ink : C.ghost} bg="rgba(255,232,224,.06)" /></Row></Row>
      <Row style={{flexWrap: 'wrap', gap: 6}}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <Txt key={'h' + i} v="tiny" c={C.faint} center style={{width: cell}}>{d}</Txt>)}{Array.from({length: lead}, (_, i) => <View key={'e' + i} style={{width: cell, height: cell}} />)}{Array.from({length: len}, (_, i) => { const k = ymd(addDays(first, i)), h = tr.get(k), g = s.glow[k], fut = k > ymd(now), td = k === ymd(now); return <Press key={i} disabled={!h} onPress={() => h && openSheet(<SessionSheet h={h} />, true)} label={`${i + 1}${h ? `, ${h.name}` : g === 'breath' ? ', breathed' : ''}`} scale={0.9}><Sq r={cell * 0.26} fill={h ? ['#FFD9A0', '#E08A5E'] : g === 'breath' ? 'rgba(255,143,180,.2)' : g === 'soft' ? 'rgba(169,139,255,.2)' : 'rgba(255,232,224,.045)'} stroke={td ? C.btn : 'transparent'} sw={1.5} style={{width: cell, height: cell, alignItems: 'center', justifyContent: 'center', opacity: fut ? 0.5 : 1}}><Txt v="label" size={13} c={h ? '#3A1E10' : g ? C.ink : C.faint}>{i + 1}</Txt></Sq></Press>; })}</Row>
      <Row style={{gap: 16, marginTop: 14, flexWrap: 'wrap'}}>{[['#F0B482', 'Trained'], ['rgba(255,143,180,.42)', 'Breathed'], ['rgba(169,139,255,.42)', 'Cover day']].map(([c, l]) => <Row key={l} style={{gap: 7}}><View style={{width: 10, height: 10, borderRadius: 3, backgroundColor: c}} /><Txt v="small" size={13} c={C.faint}>{l}</Txt></Row>)}</Row></Sq></Rise>
    <View style={{marginTop: 36}}><Miles /></View>
    {s.hist.length > 0 && <View style={{marginTop: 36}}><Head t="Latest sessions" /><Sq r={36} style={{padding: 8}}>{s.hist.slice(-6).reverse().map(h => <Past key={h.id} h={h} />)}</Sq></View>}</>;
}
function Past({h}: {h: Session}) {
  const S = stats(h), d = new Date(h.t0);
  return <Press onPress={() => openSheet(<SessionSheet h={h} />, true)} label={`${h.name}, ${d.toLocaleDateString('en-GB')}`} scale={0.98}><Row style={{padding: 9, gap: 14}}><Tile size={52} fill={C.panel2}><Txt v="num" size={18} style={{lineHeight: 21}}>{d.getDate()}</Txt><Txt v="tiny" size={11} c={C.faint} style={{lineHeight: 13}}>{d.toLocaleDateString('en-GB', {month: 'short'})}</Txt></Tile><View style={{flex: 1}}><Txt v="med">{h.name}</Txt><Txt v="small" c={C.faint}>{Math.round(h.dur / 60)} min, {kfmt(S.vol)} kg</Txt></View>{S.prs.length > 0 && <View style={{height: 28, borderRadius: 99, backgroundColor: 'rgba(255,224,160,.15)', paddingHorizontal: 11, justifyContent: 'center'}}><Txt v="label" c={C.gold}>{S.prs.length} PR</Txt></View>}<Icon n="next" s={17} c={C.faint} /></Row></Press>;
}
function Miles() {
  const s = useApp(), n = s.hist.length, vol = s.hist.reduce((a, h) => a + stats(h).vol, 0), prs = s.hist.reduce((a, h) => a + stats(h).prs.length, 0);
  const M: [string, string, number, number, LightId][] = [['1', 'First session', n, 1, 'dusk'], ['10', 'Sessions', n, 10, 'tide'], ['25', 'Personal bests', prs, 25, 'blossom'], ['10k', 'Kilos lifted', vol, 10000, 'moss'], ['50', 'Sessions', n, 50, 'solar'], ['100k', 'Kilos lifted', vol, 100000, 'ember'], ['100', 'Sessions', n, 100, 'silver']];
  return <View><Head t="Milestones" right={<Txt v="small" c={C.faint}>{M.filter(m => m[2] >= m[3]).length} of {M.length}</Txt>} /><ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginHorizontal: -PAD}} contentContainerStyle={{paddingHorizontal: PAD, gap: 10}}>{[...M].sort((a, b) => +(b[2] >= b[3]) - +(a[2] >= a[3])).map(([t, b, v, g, l]) => { const ok = v >= g; return <Sq key={t + b} r={32} style={{width: 124, padding: 16, alignItems: 'center'}}><Orb size={82} ramp={LIGHTS[l].ramp} off={!ok}><Txt v="num" size={t.length > 3 ? 17 : 23}>{t}</Txt></Orb><Txt v="label" size={13} center style={{marginTop: 11}} c={ok ? C.ink : C.soft} numberOfLines={1}>{b}</Txt>{ok ? <Txt v="small" size={13} c={C.mint}>Reached</Txt> : <Bar v={v / g} h={5} c={C.btn} style={{width: 76, marginTop: 9, marginBottom: 5}} />}</Sq>; })}</ScrollView></View>;
}
