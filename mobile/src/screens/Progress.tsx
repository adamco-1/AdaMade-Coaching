import React, {useMemo, useState} from 'react';
import {View} from 'react-native';
import {LensBars} from '../lens/Lens';
import {C, PAD} from '../theme';
import {EXI, KEYLIFTS, exByName, libName} from '../lib/data';
import {muscles, nfmt, parseYmd, recOf, strength, weeks8} from '../lib/stats';
import {kgOf, useApp} from '../lib/store';
import {BodyMap, sets} from '../ui/BodyMap';
import {Climb} from '../ui/Climb';
import {Big, Head, LineChart, LinkTxt, Segs} from '../ui/bits';
import {Figure} from '../ui/Figure';
import {Icon} from '../ui/Icon';
import {LitScroll} from '../ui/LitScroll';
import {openSheet} from '../ui/fx';
import {Btn, Count, Metal, Morph, Press, Rise, Row, Sq, Txt, useFrame} from '../ui/kit';
import {ExSheet, GoalSheet, LibrarySheet, WeightSheet, fmtSet} from '../ui/sheets';

type T = 'str' | 'body';
/* Progress: how strong you are and how your body changes. The weeks, the days and the sessions live in Journey. */
export function Progress() {
  const {w, h, top} = useFrame(), [t, setT] = useState<T>('str'), cw = w - PAD * 2;
  return <View style={{flex: 1, backgroundColor: C.bg}}>
    <LitScroll tone={t === 'str' ? 'todo' : 'done'} h={h * 0.5} power={0.9} pad={{paddingTop: top + 10, paddingHorizontal: PAD, paddingBottom: 160}}>
      <Segs value={t} set={setT} items={[['str', 'Strength'], ['body', 'Body']]} />
      <View key={t} style={{marginTop: h < 740 ? 26 : 44}}>{t === 'str' ? <Strength cw={cw} /> : <Body cw={cw} />}</View>
    </LitScroll></View>;
}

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
