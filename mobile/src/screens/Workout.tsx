import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, TextInput, View} from 'react-native';
import {C, F, PAD} from '../theme';
import {EXI, parseRx} from '../lib/data';
import {hx} from '../lib/haptics';
import {useAwake} from '../lib/awake';
import {play} from '../lib/sound';
import {SetLog, clock, lastSets, nfmt, recOf} from '../lib/stats';
import {suggest, useApp} from '../lib/store';
import {fit, wide} from '../lib/wide';
import {LensRest} from '../lens/Lens';
import {back, swap} from '../nav';
import {Bubbled} from '../nav/bubble';
import {Round} from '../ui/bits';
import {Ticks} from '../ui/Dial';
import {Figure} from '../ui/Figure';
import {Icon} from '../ui/Icon';
import {Light} from '../ui/Light';
import {Ruler} from '../ui/Ruler';
import {SheetScroll, closeSheet, openSheet, spark, toast} from '../ui/fx';
import {Btn, Metal, Morph, Pop, Press, Rise, Row, Sq, THRU, Ticker, Txt, WEB, useCalm, useFrame} from '../ui/kit';
import {ExSheet, LibrarySheet, fmtSet} from '../ui/sheets';

export function Workout() {
  useAwake();
  const live = useApp(s => s.live), [cd, setCd] = useState(() => !!live && Date.now() - live.t0 < 1500 && !live.ex.some(e => e.sets.some(q => q.ok)));
  useEffect(() => { if (!live) { const t = setTimeout(() => { if (!useApp.getState().live && useApp.getState().last === null) back(); }, 50); return () => clearTimeout(t); } }, []);
  if (!live) return <View style={{flex: 1, backgroundColor: C.bg}} />;
  return cd ? <Countdown done={() => { useApp.getState().setLive({t0: Date.now()}); setCd(false); }} /> : <Live />;
}

/* three, two, one: the light climbs a little with each */
function Countdown({done}: {done: () => void}) {
  const {w, h, top} = useFrame(), [n, setN] = useState(3), len = useApp(s => s.ans.len), name = useApp(s => s.live?.name), z = Math.min(300, w - 70), t = useRef<any[]>([]);
  const end = () => { t.current.forEach(clearTimeout); hx.thud(); play('whoosh'); done(); };
  useEffect(() => { play('tick', {rate: 0.8}); hx.firm(); t.current = [[950, 2], [1900, 1], [2850, 0]].map(([ms, k]) => setTimeout(() => { setN(k); hx.firm(); play(k ? 'tick' : 'log', {rate: k ? 0.8 + (3 - k) * 0.15 : 1}); }, ms)); t.current.push(setTimeout(end, 3650)); return () => t.current.forEach(clearTimeout); }, []);
  return <Pressable accessibilityLabel="Starting. Tap to skip" onPress={end} style={{flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center'}}><Light tone="todo" h={h} from="full" power={0.62 + (3 - n) * 0.12} />
    <View style={{position: 'absolute', top: top + 40, alignItems: 'center'}}><Txt v="cap" size={13}>{name}</Txt></View>
    <View style={{width: z, height: z, alignItems: 'center', justifyContent: 'center'}}><View style={{position: 'absolute'}}><Ticks size={z} n={60} len={16} w={2.4} v={(4 - n) / 4} dimmed={0.22} /></View><Morph k={n}><Txt v="num" size={n ? 130 : 88} center style={{width: z}}>{n || 'GO'}</Txt></Morph></View>
    <Rise d={200} style={{position: 'absolute', bottom: h * 0.12}}><Txt v="med" center style={{maxWidth: 260}}>{len} minutes of your day,{'\n'}just for you.</Txt></Rise></Pressable>;
}

/* One screen for a set. Sideways is a different exercise. Up and down is more and less: the weight on the left edge, the reps on the right. */
function Live() {
  const s = useApp(), L = s.live!, {w, h, top, bottom} = useFrame(), xi = Math.min(L.xi, L.ex.length - 1), e = L.ex[xi], x = EXI[e.id], si = e.sets.findIndex(q => !q.ok), sm = h < 740;
  const all = L.ex.reduce((a, q) => a + q.sets.length, 0), done = L.ex.reduce((a, q) => a + q.sets.filter(z => z.ok).length, 0), over = done === all, exLeft = L.ex.filter(q => q.sets.some(z => !z.ok)).length;
  const [, tick] = useState(0); useEffect(() => { const t = setInterval(() => tick(n => n + 1), 1000); return () => clearInterval(t); }, []);
  const [pr, setPr] = useState<string | null>(null), [mini, setMini] = useState(false), [just, setJust] = useState<Just | null>(null);
  const resting = !!L.restEnd && L.restEnd > Date.now(), restOn = resting && !mini && !pr;
  const log = (v: SetLog) => {
    if (si < 0) return; const r = s.logSet(xi, si, v), st = useApp.getState().live!, fin = st.ex[xi].sets.every(q => q.ok); setMini(false); setJust({id: Date.now(), n: si + 1, ex: x.n, fin, xi, si}); hx.firm(); play('log');
    if (r.pr) { hx.win(); play('pr'); setPr(r.pr[1]); setTimeout(() => setPr(null), 2300); }
    if (fin) { const nx = st.ex.findIndex((q, i) => i > xi && q.sets.some(z => !z.ok)), n2 = nx < 0 ? st.ex.findIndex(q => q.sets.some(z => !z.ok)) : nx; if (n2 >= 0) setTimeout(() => useApp.getState().setLive({xi: n2}), 260); }
  };
  const finish = () => { const f = s.finish(); if (f) swap('Finish'); else { toast('Nothing logged, so nothing saved.'); back(); } };
  const wrap = () => (over ? finish() : openSheet(<View style={{paddingHorizontal: PAD}}><View style={{marginTop: -30}}><Metal max={34} width={280}>Wrap it up?</Metal></View><Txt c={C.soft} style={{marginTop: 10}}>{done ? `${done} of ${all} sets done. What you have done still counts.` : 'Nothing is logged yet, so there is nothing to save.'}</Txt><View style={{gap: 9, marginTop: 22}}><Btn title="Back to it" onPress={closeSheet} />{done > 0 && <Btn kind="dark" title="Finish here and save" onPress={() => { closeSheet(); setTimeout(finish, 240); }} />}<Btn kind="ghost" title={done ? 'Delete this session' : 'Leave the session'} onPress={() => { closeSheet(); setTimeout(() => { s.discard(); back(); }, 240); }} /></View></View>));
  const undo = (i: number, k: number) => { s.undoSet(i, k); s.setLive({xi: i}); toast('Set opened again.', 'redo'); };
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}><Light tone={pr ? 'gold' : over ? 'done' : 'todo'} h={h} from={pr ? 'full' : 'top'} power={pr ? 0.95 : 0.5} quick={!!pr} />
      <View style={{flex: 1, paddingTop: top + 8, paddingBottom: Math.max(14, bottom), opacity: pr ? 0 : 1, pointerEvents: restOn || pr ? 'none' : 'auto'}}>
        <Row style={{paddingHorizontal: PAD, justifyContent: 'space-between'}}><Press onPress={() => openSheet(<Overview />)} label={`Exercise ${xi + 1} of ${L.ex.length}. See all`}><Row style={[S.pill, {gap: 6, paddingRight: 11}]}><Txt v="label" size={15}>{xi + 1} of {L.ex.length}</Txt><Icon n="down" s={16} c={C.soft} /></Row></Press>
          {resting && mini ? <Press onPress={() => setMini(false)} label="Show rest"><Row style={[S.pill, {gap: 8, backgroundColor: C.btn}]}><Icon n="breath" s={18} c={C.night} /><Txt v="label" size={15} c={C.night} style={{fontVariant: ['tabular-nums']}}>{clock((L.restEnd! - Date.now()) / 1000)}</Txt></Row></Press> : <Txt v="label" size={15} c={C.soft} style={{fontVariant: ['tabular-nums']}}>{clock((Date.now() - L.t0) / 1000)}</Txt>}
          <Row style={{gap: 8}}><Round n="down" label="Minimise" onPress={back} bg="rgba(12,8,19,.36)" /><Press onPress={wrap} label="Finish"><View style={[S.pill, {justifyContent: 'center', backgroundColor: over ? C.btn : 'rgba(255,232,224,.14)'}]}><Txt v="label" size={15} c={over ? C.night : C.ink}>Finish</Txt></View></Press></Row></Row>
        <Rail ids={L.ex.map(q => q.id)} xi={xi} pick={i => s.setLive({xi: i})} fig={sm ? 0 : Math.min(104, h * 0.122)} />
        <SetPills xi={xi} si={si} undo={k => undo(xi, k)} />
        {si < 0 ? <View style={{flex: 1, paddingHorizontal: PAD}}><View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><Metal center max={40} kind="mint">{over ? 'Every set\n*done*' : 'Exercise\n*done*'}</Metal><Rise d={160}><Txt c={C.soft} center style={{marginTop: 12}}>{over ? 'Nothing left in the plan. Lovely work.' : `${exLeft} ${exLeft === 1 ? 'exercise' : 'exercises'} to go.`}</Txt></Rise></View><Btn title={over ? 'Finish session' : 'Next exercise'} onPress={over ? finish : () => s.setLive({xi: L.ex.findIndex(q => q.sets.some(z => !z.ok))})} /></View>
          : <Logger key={`${xi}${e.id}${si}`} xi={xi} si={si} log={log} />}
      </View>
      <Bubbled on={restOn}><Rest key={just?.id || 0} just={just} min={() => setMini(true)} xi={xi} undo={undo} /></Bubbled>
      {pr && <Best text={pr} name={just?.ex || x.n} />}
    </View>
  );
}
type Just = {id: number; n: number; ex: string; fin: boolean; xi: number; si: number};

/* the exercises of today, side by side. Slide to the next one */
function Rail({ids, xi, pick, fig}: {ids: string[]; xi: number; pick: (i: number) => void; fig: number}) {
  const {w} = useFrame(), NW = Math.round(w * 0.6), ref = useRef<any>(null), [at, setAt] = useState(xi), cur = useRef(xi), quiet = useRef(true), t = useRef<any>(0), calm = useCalm(), H = fig + 46;
  const jump = (i: number, animated: boolean) => ref.current?.scrollTo({x: i * NW, animated: animated && !calm});
  useEffect(() => { const q = setTimeout(() => { jump(xi, false); setTimeout(() => (quiet.current = false), 120); }, 0); return () => clearTimeout(q); }, []);
  useEffect(() => { if (cur.current === xi) return; cur.current = xi; setAt(xi); quiet.current = true; jump(xi, true); const q = setTimeout(() => (quiet.current = false), 600); return () => clearTimeout(q); }, [xi]);
  const move = (e: any) => { if (quiet.current) return; const i = Math.max(0, Math.min(ids.length - 1, Math.round(e.nativeEvent.contentOffset.x / NW))); if (i !== cur.current) { cur.current = i; setAt(i); hx.tick(); play('tick', {rate: 0.8}); } clearTimeout(t.current); t.current = setTimeout(() => pick(cur.current), 130); };
  const step = (d: number) => { const i = Math.max(0, Math.min(ids.length - 1, xi + d)); if (i !== xi) { hx.tick(); play('tick', {rate: 0.8}); pick(i); } };
  return <View {...(WEB ? {tabIndex: 0, onKeyDown: (e: any) => { const d = ({ArrowRight: 1, ArrowLeft: -1} as Record<string, number>)[e.key]; if (d) { e.preventDefault(); step(d); } }} : null) as any} accessible accessibilityRole="adjustable" accessibilityLabel="Exercise" accessibilityValue={{text: EXI[ids[at]].n}} accessibilityActions={[{name: 'increment'}, {name: 'decrement'}]} onAccessibilityAction={e => step(e.nativeEvent.actionName === 'increment' ? 1 : -1)} style={[{height: H, marginTop: 10}, WEB && ({maskImage: 'linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)', WebkitMaskImage: 'linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)', outlineStyle: 'none'} as any)]}>
    <ScrollView ref={ref} horizontal showsHorizontalScrollIndicator={false} snapToInterval={NW} decelerationRate="fast" scrollEventThrottle={16} onScroll={move} style={WEB && ({scrollSnapType: 'x mandatory', overscrollBehavior: 'contain', scrollbarWidth: 'none'} as any)} contentContainerStyle={{paddingHorizontal: (w - NW) / 2}}>
      {ids.map((id, i) => { const n = EXI[id].n, z = fit([n], NW - 10, 30); return <Pressable key={i + id} tabIndex={-1} onPress={() => i !== xi && pick(i)} style={[{width: NW, height: H, alignItems: 'center', justifyContent: 'flex-end'}, {opacity: i === at ? 1 : 0.42}, WEB && ({scrollSnapAlign: 'center', outlineStyle: 'none', transitionProperty: 'opacity', transitionDuration: '260ms'} as any)]}>{fig > 0 && <Figure id={id} size={fig} still={i !== at} />}<Txt v="h1" numberOfLines={1} style={{fontSize: z, lineHeight: 42, letterSpacing: z * -0.025}}>{n}</Txt></Pressable>; })}</ScrollView></View>;
}
const bit = (id: string, q: SetLog) => { const t = EXI[id].t; return t === 't' ? `${q.sec} s` : t === 'm' ? `${q.m} m` : t === 'b' ? `${q.r}` : t === 'd' ? `${nfmt(q.kg || 0)} × ${q.m} m` : `${nfmt(q.kg || 0)} × ${q.r}`; };
/* the sets of this exercise. A done one says what you lifted, and a tap opens it again */
function SetPills({xi, si, undo}: {xi: number; si: number; undo: (k: number) => void}) {
  const s = useApp(), e = s.live!.ex[xi], ref = useRef<any>(null); useEffect(() => { const t = setTimeout(() => ref.current?.scrollTo({x: Math.max(0, (si - 2) * 92), animated: true}), 60); return () => clearTimeout(t); }, [si, xi]);
  return <ScrollView ref={ref} horizontal showsHorizontalScrollIndicator={false} style={{flexGrow: 0, marginTop: 8}} contentContainerStyle={{flexGrow: 1, justifyContent: 'center', gap: 6, paddingHorizontal: PAD}}>
    {e.sets.map((q, i) => { const on = i === si; return q.ok ? <Press key={i} onPress={() => undo(i)} haptic="soft" sound={null} label={`Set ${i + 1}, ${fmtSet(e.id, q)}${q.pr ? ', a new best' : ''}. Tap to open it again`}><Pop from={0.8}><Row style={{height: 44, borderRadius: 99, paddingLeft: 11, paddingRight: 15, gap: 6, backgroundColor: q.pr ? 'rgba(255,224,160,.18)' : 'rgba(255,201,163,.14)'}}><Icon n={q.pr ? 'trophy' : 'check'} s={17} c={q.pr ? C.gold : C.acc} w={2.6} /><Txt v="num" size={16} c={q.pr ? C.gold : C.acc}>{bit(e.id, q)}</Txt></Row></Pop></Press>
      : <View key={i} accessible accessibilityLabel={`Set ${i + 1}, ${on ? 'now' : 'to do'}`} style={{width: 44, height: 44, borderRadius: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: on ? C.acc : 'rgba(255,232,224,.1)'}}><Txt v="num" size={17} c={on ? C.ink : C.faint}>{i + 1}</Txt></View>; })}
    <Press onPress={() => s.addSet(xi)} label="Add a set"><View style={{width: 44, height: 44, borderRadius: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,232,224,.05)'}}><Icon n="plus" s={18} c={C.faint} /></View></Press></ScrollView>;
}
/* two rulers on the edges of the screen, and the two numbers between them */
type Key = 'kg' | 'r' | 'm' | 'sec';
function Logger({xi, si, log}: {xi: number; si: number; log: (v: SetLog) => void}) {
  const s = useApp(), e = s.live!.ex[xi], x = EXI[e.id], rx = parseRx(e.rx), {w} = useFrame(), [H, setH] = useState(0), [val, setVal] = useState<SetLog>(() => suggest(s, e.id, e.rx, si, e.sets)), [typing, setTyping] = useState<Key | null>(null), [held, setHeld] = useState(false), [tip] = useState(s.tips < 2), [moved, setMoved] = useState(false);
  useEffect(() => { if (tip) s.set({tips: s.tips + 1}); }, []);
  const bar = useMemo(() => recOf(s.hist, e.id, e.sets.filter(q => q.ok)), [e, s.hist]), last = useMemo(() => lastSets(s.hist, e.id), [e.id]), ls = last && last[Math.min(si, last.length - 1)];
  const prKg = bar.n && bar.kg ? bar.kg + 0.01 : undefined, prR = bar.n && val.kg && val.kg > bar.kg ? undefined : bar.n && val.kg ? Math.max(1, Math.floor(30 * (bar.rm / val.kg - 1) + 0.05) + 1) : bar.n && x.t === 'b' ? bar.r + 1 : undefined;
  const isPr = (x.t === 'w' && !!prKg && ((val.kg || 0) >= prKg || (prR !== undefined && (val.r || 0) >= prR))) || (x.t === 'b' && prR !== undefined && (val.r || 0) >= prR), aim = rx.sec ? `${rx.sec} seconds` : rx.m ? `${rx.m} metres` : rx.lo === rx.hi ? `${rx.lo} reps` : `${rx.lo} to ${rx.hi} reps`;
  const line = !bar.n ? 'First time. Set your starting point.' : isPr ? 'This would be a new best.' : `Aim for ${aim}`, set = (k: Key) => (v: number) => { setMoved(true); setVal(q => ({...q, [k]: v})); };
  const R = {kg: {label: 'Weight', min: 0, max: 250, step: 1, big: 5, unit: 'kg', say: (v: number) => `${nfmt(v)} kilograms`, from: prKg}, r: {label: 'Reps', min: 1, max: 50, step: 1, big: 5, unit: val.r === 1 ? 'rep' : 'reps', say: (v: number) => `${v} reps`, from: prR}, m: {label: 'Distance', min: 5, max: 400, step: 5, big: 2, unit: 'metres', say: (v: number) => `${v} metres`, from: bar.n && x.t === 'm' ? bar.m + 1 : undefined}, sec: {label: 'Seconds', min: 5, max: 300, step: 5, big: 2, unit: 'seconds', say: (v: number) => `${v} seconds`, from: undefined}};
  const L: Key | null = x.t === 'w' || x.t === 'd' ? 'kg' : null, Q: Key = x.t === 't' ? 'sec' : x.t === 'd' || x.t === 'm' ? 'm' : 'r', cy = Math.round(H / 2), dflt = {kg: 10, r: 8, m: 40, sec: 30}, num = (k: Key) => val[k] ?? dflt[k];
  /* both numbers have the same size, as large as the space between the rulers allows */
  const ems = (v: number) => wide(nfmt(v), 1) + 0.12, room = w - 2 * 68, size = L ? Math.min(62, (room - 22) / (ems(num(L)) + ems(num(Q)))) : 96;
  const ruler = (k: Key, side: 'left' | 'right') => { const {unit, ...r} = R[k]; return <Ruler side={side} w={L ? w / 2 : w} h={H} cy={cy} value={num(k)} onChange={set(k)} last={ls ? ls[k] : undefined} onType={x.t === 't' ? undefined : () => setTyping(k)} {...r} />; };
  const word = (k: Key, side: 'left' | 'right') => <View style={{position: 'absolute', top: cy - size * 0.56, [side]: 68, alignItems: side === 'left' ? 'flex-start' : 'flex-end', pointerEvents: typing === k ? 'auto' : 'none', ...(L ? null : {left: 0, right: 0, alignItems: 'center'})}}>{typing === k ? <Type v={num(k)} size={size} side={L ? side : 'center'} done={v => { setTyping(null); if (v !== null) { const r = R[k]; setVal(q => ({...q, [k]: Math.max(r.min, Math.min(r.max, k === 'kg' ? Math.round(v * 100) / 100 : Math.round(v)))})); } }} /> : <Txt v="num" size={size} c={isPr ? C.gold : C.ink} style={{lineHeight: size * 1.12}}>{nfmt(num(k))}</Txt>}<Txt v="small" size={15} c={C.faint}>{R[k].unit}</Txt></View>;
  return <><Morph k={line} style={{height: 22, marginTop: 10}}><Txt v="small" center c={isPr ? C.gold : C.soft}>{line}</Txt></Morph>
    <View style={{flex: 1, marginVertical: 6}} onLayout={q => setH(Math.round(q.nativeEvent.layout.height))}>{H > 0 && <>
      <Row style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0}}>{L && ruler(L, 'left')}{ruler(Q, 'right')}</Row>
      {x.t === 't' ? <View style={[THRU.box, {position: 'absolute', left: 0, right: 0, top: cy - 78, alignItems: 'center'}]}><Hold sec={num('sec')} onDone={sec => log({sec})} busy={setHeld} /></View> : <>{L && word(L, 'left')}{word(Q, 'right')}</>}
      {tip && !typing && x.t !== 't' && <View style={{position: 'absolute', left: 80, right: 80, bottom: 2, pointerEvents: 'none', opacity: moved ? 0 : 1, ...(WEB ? ({transitionProperty: 'opacity', transitionDuration: '300ms'} as any) : null)}}><Txt v="small" center c={C.faint}>Slide up for more.{'\n'}Tap a number to type it.</Txt></View>}</>}</View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{flexGrow: 0}} contentContainerStyle={{gap: 7, paddingHorizontal: PAD, flexGrow: 1, justifyContent: 'center'}}>
      <Chip i="info" t="How to" f={() => openSheet(<ExSheet id={e.id} />, true)} /><Chip i="swap" t="Swap" f={() => openSheet(<LibrarySheet title={`Swap ${x.n}`} near={e.id} onPick={id => { s.swapEx(xi, id); closeSheet(); toast(`Swapped for ${EXI[id].n.toLowerCase()}.`, 'swap'); }} />, true)} />{ls && <Chip i="clock" t={`Last ${x.t === 'b' && ls.kg ? fmtSet(e.id, ls) : bit(e.id, ls)}${x.t === 'b' ? ' reps' : ''}`} say={`Use last time, ${fmtSet(e.id, ls)}`} f={() => setVal({...ls, pr: undefined})} />}</ScrollView>
    <View style={{paddingHorizontal: PAD, marginTop: 10}}><Btn title={held ? 'Hold it there' : `Log set ${si + 1}`} disabled={held} sound={null} onPress={() => log(x.t === 't' ? {sec: num('sec')} : val)} /></View></>;
}
/* type the exact number, for a weight that is between two marks */
function Type({v, size, side, done}: {v: number; size: number; side: 'left' | 'right' | 'center'; done: (v: number | null) => void}) {
  const [t, setT] = useState(nfmt(v).replace(/,/g, '')), end = useRef(false), fin = () => { if (end.current) return; end.current = true; const n = parseFloat(t.replace(',', '.')); done(Number.isFinite(n) ? n : null); };
  return <TextInput autoFocus selectTextOnFocus value={t} onChangeText={q => setT(q.replace(/[^\d.,]/g, '').slice(0, 6))} onBlur={fin} onSubmitEditing={fin} inputMode="decimal" returnKeyType="done" accessibilityLabel="Type the number" style={[{fontFamily: F.num, fontSize: size, height: size * 1.12, width: size * 2.3, padding: 0, color: C.btn, textAlign: side, letterSpacing: size * -0.028}, WEB && ({outlineStyle: 'none', caretColor: C.lamp} as any)]} />;
}
const S = StyleSheet.create({pill: {height: 44, borderRadius: 99, paddingHorizontal: 16, backgroundColor: 'rgba(12,8,19,.36)', borderWidth: 1, borderColor: 'rgba(255,232,224,.1)'}});
const Chip = ({i, t, f, say}: {i: string; t: string; f: () => void; say?: string}) => <Press onPress={f} label={say || t}><Row style={{height: 44, borderRadius: 99, paddingHorizontal: 15, gap: 7, backgroundColor: 'rgba(255,232,224,.09)'}}><Icon n={i} s={17} c={C.soft} /><Txt v="label" size={14} c={C.soft}>{t}</Txt></Row></Press>;
/* the whole session at a glance */
function Overview() {
  const s = useApp(), L = s.live; if (!L) return null;
  return <SheetScroll pad={PAD}><View style={{marginTop: -34, paddingRight: 46, marginBottom: 10}}><Txt v="h1" size={24}>{L.name}</Txt></View><View>{L.ex.map((e, i) => { const k = e.sets.filter(q => q.ok).length, d = k === e.sets.length; return <Press key={i} onPress={() => { s.setLive({xi: i}); closeSheet(); }} label={`${EXI[e.id].n}, ${k} of ${e.sets.length} sets`} scale={0.98}><Row style={{gap: 14, minHeight: 72, borderTopWidth: i ? 1 : 0, borderColor: C.line}}><Sq r={13} fill={C.panel2} style={{width: 54, height: 54, alignItems: 'center', justifyContent: 'center'}}><Figure id={e.id} size={46} still /></Sq><View style={{flex: 1}}><Txt v="med" c={d ? C.soft : C.ink}>{EXI[e.id].n}</Txt><Txt v="small" c={d ? C.mint : C.faint}>{d ? 'Done' : `${k} of ${e.sets.length} sets`}</Txt></View>{i === L.xi && !d && <View style={{width: 8, height: 8, borderRadius: 8, backgroundColor: C.btn}} />}{d && <Icon n="check" s={22} c={C.mint} w={2.6} />}</Row></Press>; })}</View>
    <Btn kind="dark" title="Add an exercise" style={{marginTop: 14}} onPress={() => openSheet(<LibrarySheet title="Add an exercise" onPick={id => { s.addEx(id); closeSheet(); toast(`${EXI[id].n} added.`, 'plus'); }} />, true)} /></SheetScroll>;
}

/* a held exercise: press, breathe, and it logs itself */
function Hold({sec, onDone, busy}: {sec: number; onDone: (s: number) => void; busy: (b: boolean) => void}) {
  const size = 156, [left, setLeft] = useState<number | null>(null), end = useRef(0); useEffect(() => busy(left !== null), [left === null]);
  useEffect(() => { if (left === null) return; const t = setInterval(() => { const r = Math.ceil((end.current - Date.now()) / 1000); if (r <= 0) { clearInterval(t); onDone(sec); } else setLeft(p => { if (p !== r && r <= 3) { hx.soft(); play('tick', {rate: 1.2}); } return r; }); }, 120); return () => clearInterval(t); }, [left === null]);
  const go = () => { end.current = Date.now() + sec * 1000; setLeft(sec); };
  return <Press onPress={left === null ? go : () => setLeft(null)} label={left === null ? `Start ${sec} seconds` : 'Stop'} haptic="firm"><View style={{width: size, height: size, alignItems: 'center', justifyContent: 'center'}}><View style={{position: 'absolute'}}><Ticks size={size} n={60} len={10} v={left === null ? 0 : 1 - left / sec} /></View><Ticker t={String(left ?? sec)} size={46} /><Txt v="small" size={13} c={C.soft}>{left === null ? 'Tap to start' : 'Keep breathing'}</Txt></View></Press>;
}

/* rest: a glass of light. It empties while you breathe, four in and six out. Pull the light up or down to change the time */
function Rest({just, min, xi, undo}: {just: Just | null; min: () => void; xi: number; undo: (xi: number, si: number) => void}) {
  const s = useApp(), L = s.live, {w, h, top, bottom} = useFrame(), sm = h < 740, born = useRef(Date.now()), end = useRef(L?.restEnd || Date.now()), held = useRef<number | null>(null), hit = useRef(99), [, t] = useState(0), [mine, setMine] = useState<number | null>(null), [kept, setKept] = useState(false), out = useRef(false);
  if (L?.restEnd) end.current = L.restEnd; const clk = () => (held.current !== null ? held.current : Math.max(0, (end.current - Date.now()) / 1000)), breath = () => (Date.now() - born.current) / 1000;
  const go = () => { if (out.current) return; out.current = true; useApp.getState().setLive({restEnd: null}); };
  useEffect(() => { const a = setInterval(() => { t(n => n + 1); if (held.current !== null || out.current) return; const l = Math.ceil(clk()); if (l <= 3 && l > 0 && l !== hit.current) { hit.current = l; hx.soft(); play('tick', {rate: 1.1}); } if (l === 0) { hx.win(); play('xp'); go(); } }, 250); return () => clearInterval(a); }, []);
  /* while a finger holds the light, the clock waits */
  const hold = () => { held.current = clk(); useApp.getState().setLive({restEnd: Date.now() + 36e5}); }, set = (q: number) => { held.current = null; hit.current = 99; end.current = Date.now() + q * 1000; useApp.getState().setLive({restEnd: end.current, restDur: q}); setMine(q); setKept(false); };
  const RR = Math.min(w * 0.335, h * 0.178), cy = Math.round(h * (sm ? 0.36 : 0.375)), y = cy + RR * 1.05 + (sm ? 14 : 28), inn = breath() % 10 < 4, e = L?.ex[xi], nx = e && EXI[e.id], k = e ? e.sets.findIndex(q => !q.ok) : 0, val = e && L ? suggest(s, e.id, e.rx, Math.max(0, k), e.sets) : null, offer = mine !== null && mine !== s.restSecs;
  if (!e || !nx || !val) return <View style={{flex: 1}} />;
  return <View style={{flex: 1}}><LensRest geo={{w, h, cy, RR}} clock={clk} breath={breath} hold={hold} set={set} />
    <Row style={{position: 'absolute', left: PAD, right: PAD, top: top + 8, justifyContent: 'space-between'}}><Round n="down" label="Show my sets" onPress={min} bg="rgba(255,232,224,.08)" /><Txt v="label" size={15} c={C.soft}>{just ? (just.fin ? `${just.ex}, done` : `Set ${just.n} logged`) : 'Rest'}</Txt>{just ? <Press onPress={() => { out.current = true; undo(just.xi, just.si); }} label="Undo that set"><View style={{height: 44, justifyContent: 'center', paddingHorizontal: 4}}><Txt v="label" size={15} c={C.acc}>Undo</Txt></View></Press> : <View style={{width: 44}} />}</Row>
    <View style={[THRU.box, {position: 'absolute', left: PAD, right: PAD, top: y, alignItems: 'center'}]}><Morph k={inn ? 'i' : 'o'} style={{height: 34}}><Txt v="h1" size={27} center style={{fontFamily: F.italic}}>{inn ? 'Breathe in' : 'Breathe out'}</Txt></Morph>
      <View style={{height: 44, marginTop: sm ? 0 : 8, justifyContent: 'center'}}>{offer || kept ? <Press disabled={kept} onPress={() => { s.set({restSecs: mine!}); setKept(true); hx.win(); play('xp', {vol: 0.5}); }} label={kept ? 'Saved' : `Use ${clock(mine!)} for every rest`} sound={null}><Morph k={kept ? 'k' : 'o' + mine} style={{height: 44, paddingHorizontal: 18, borderRadius: 99, backgroundColor: kept ? 'transparent' : 'rgba(255,211,180,.13)'}}><Txt v="label" size={15} c={kept ? C.faint : C.acc}>{kept ? `Every rest is now ${clock(s.restSecs)}` : `Use ${clock(mine!)} for every rest`}</Txt></Morph></Press> : <Txt v="small" c={C.faint} center>Pull the light up or down</Txt>}</View></View>
    <View style={{position: 'absolute', left: PAD, right: PAD, bottom: Math.max(18, bottom), gap: sm ? 14 : 26}}><View style={{alignItems: 'center'}}><Txt v="small" c={C.faint}>{just?.fin ? `Up next, ${xi + 1} of ${L!.ex.length}` : `Next, set ${k + 1}`}</Txt><Txt v="h2" size={22} style={{marginTop: 2, lineHeight: 32}} numberOfLines={1}>{just?.fin ? nx.n : fmtSet(e.id, {...val, sec: val.sec || 30})}</Txt></View><Btn title={just?.fin ? 'Start now' : 'Skip rest'} onPress={go} /></View></View>;
}
/* a record: two seconds of gold */
function Best({text, name}: {text: string; name: string}) {
  const {w, h} = useFrame(); useEffect(() => { const t = setTimeout(() => spark(w / 2, h * 0.44, 30, 230, ['#fff', '#FFF6D8', '#fff', C.night]), 120); return () => clearTimeout(t); }, []);
  return <View style={[StyleSheet.absoluteFill, {justifyContent: 'center', paddingHorizontal: PAD}]}><Rise><Txt v="cap" size={13} center c={C.night}>{name}</Txt></Rise><View style={{marginTop: 14}}><Metal center max={78} kind="dark">{'New\n*best*'}</Metal></View><Rise d={260}><Txt v="h2" center c={C.night} style={{marginTop: 18}}>{text}</Txt></Rise></View>;
}
