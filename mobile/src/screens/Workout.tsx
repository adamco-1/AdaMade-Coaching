import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, View} from 'react-native';
import Animated, {cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming} from 'react-native-reanimated';
import {C, EASE_IO, PAD, SPRING} from '../theme';
import {EXI, parseRx} from '../lib/data';
import {hx} from '../lib/haptics';
import {useAwake} from '../lib/awake';
import {play} from '../lib/sound';
import {SetLog, clock, lastSets, nfmt, recOf} from '../lib/stats';
import {LiveSet, suggest, useApp} from '../lib/store';
import {back, swap} from '../nav';
import {Round} from '../ui/bits';
import {Ticks} from '../ui/Dial';
import {Figure} from '../ui/Figure';
import {Icon} from '../ui/Icon';
import {Light} from '../ui/Light';
import {Wheel} from '../ui/Wheel';
import {SheetScroll, closeSheet, openSheet, spark, toast} from '../ui/fx';
import {Btn, Metal, Morph, Press, Rise, Row, Sq, Ticker, Txt, WEB, useCalm, useFrame} from '../ui/kit';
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

const cell = (id: string, q: SetLog) => { const t = EXI[id].t; return t === 't' ? [`${q.sec} s`] : t === 'm' ? [`${q.m} m`] : t === 'b' ? [`${q.r} reps`] : t === 'd' ? [`${nfmt(q.kg || 0)} kg`, `${q.m} m`] : [`${nfmt(q.kg || 0)} kg`, `${q.r}`]; };
function Live() {
  const s = useApp(), L = s.live!, {w, h, top, bottom} = useFrame(), xi = Math.min(L.xi, L.ex.length - 1), e = L.ex[xi], x = EXI[e.id], si = e.sets.findIndex(q => !q.ok), rx = parseRx(e.rx), sm = h < 740;
  const all = L.ex.reduce((a, q) => a + q.sets.length, 0), done = L.ex.reduce((a, q) => a + q.sets.filter(z => z.ok).length, 0), over = done === all, exLeft = L.ex.filter(q => q.sets.some(z => !z.ok)).length;
  const [, tick] = useState(0); useEffect(() => { const t = setInterval(() => tick(n => n + 1), 1000); return () => clearInterval(t); }, []);
  const [pr, setPr] = useState<string | null>(null), [mini, setMini] = useState(false), [just, setJust] = useState<{n: number; ex: string; fin: boolean} | null>(null), [val, setVal] = useState<SetLog>(() => suggest(s, e.id, e.rx, Math.max(0, si), e.sets)), sc = useRef<any>(null);
  useEffect(() => { setVal(suggest(useApp.getState(), e.id, e.rx, Math.max(0, si), e.sets)); }, [xi, e.id, si < 0]);
  useEffect(() => { sc.current?.scrollTo({y: Math.max(0, (si - 1) * 54), animated: true}); }, [si, xi]);
  const bar = useMemo(() => recOf(s.hist, e.id, e.sets.filter(q => q.ok)), [e, s.hist]), last = useMemo(() => lastSets(s.hist, e.id), [e.id]), resting = !!L.restEnd && L.restEnd > Date.now(), restOn = resting && !mini && !pr;
  const log = (v: SetLog) => {
    if (si < 0) return; const r = s.logSet(xi, si, v), st = useApp.getState().live!, fin = st.ex[xi].sets.every(q => q.ok); setMini(false); setJust({n: si + 1, ex: x.n, fin}); hx.firm(); play('log');
    if (r.pr) { hx.win(); play('pr'); setPr(r.pr[1]); setTimeout(() => setPr(null), 2300); }
    if (fin) { const nx = st.ex.findIndex((q, i) => i > xi && q.sets.some(z => !z.ok)), n2 = nx < 0 ? st.ex.findIndex(q => q.sets.some(z => !z.ok)) : nx; if (n2 >= 0) setTimeout(() => useApp.getState().setLive({xi: n2}), 260); }
  };
  const finish = () => { const f = s.finish(); if (f) swap('Finish'); else { toast('Nothing logged, so nothing saved.'); back(); } };
  const wrap = () => (over ? finish() : openSheet(<View style={{paddingHorizontal: PAD}}><View style={{marginTop: -30}}><Metal max={34} width={280}>Wrap it up?</Metal></View><Txt c={C.soft} style={{marginTop: 10}}>{done ? `${done} of ${all} sets done. What you have done still counts.` : 'Nothing is logged yet, so there is nothing to save.'}</Txt><View style={{gap: 9, marginTop: 22}}><Btn title="Back to it" onPress={closeSheet} />{done > 0 && <Btn kind="dark" title="Finish here and save" onPress={() => { closeSheet(); setTimeout(finish, 240); }} />}<Btn kind="ghost" title={done ? 'Delete this session' : 'Leave the session'} onPress={() => { closeSheet(); setTimeout(() => { s.discard(); back(); }, 240); }} /></View></View>));
  const list = () => openSheet(<Overview />);
  const prKg = bar.n && bar.kg ? bar.kg + 0.01 : undefined, prR = bar.n && val.kg && val.kg > bar.kg ? undefined : bar.n && val.kg ? Math.max(1, Math.floor(30 * (bar.rm / val.kg - 1) + 0.05) + 1) : bar.n && x.t === 'b' ? bar.r + 1 : undefined;
  const isPr = (x.t === 'w' && !!prKg && ((val.kg || 0) >= prKg || (prR !== undefined && (val.r || 0) >= prR))) || (x.t === 'b' && prR !== undefined && (val.r || 0) >= prR), W = w - 12 - PAD * 2, ww = (W - 10) / 2, aim = rx.sec ? `${rx.sec} seconds` : rx.m ? `${rx.m} metres` : rx.lo === rx.hi ? `${rx.lo} reps` : `${rx.lo} to ${rx.hi} reps`;
  const line = !bar.n ? 'First time. Set your starting point.' : isPr ? 'This would be a new best.' : `Aim for ${aim}`, ls = last && last[Math.min(Math.max(0, si), last.length - 1)], fz = sm ? 96 : 124;
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}><Light tone={pr ? 'gold' : restOn ? 'rest' : over ? 'done' : 'todo'} h={h} from={pr || restOn ? 'full' : 'top'} power={pr ? 0.95 : restOn ? 0.72 : 0.62} quick={!!pr} />
      <View style={{flex: 1, paddingTop: top + 8, opacity: restOn || pr ? 0 : 1, pointerEvents: restOn || pr ? 'none' : 'auto'}}>
        <Row style={{paddingHorizontal: PAD, justifyContent: 'space-between'}}><Press onPress={list} label={`Exercise ${xi + 1} of ${L.ex.length}. See all`}><Row style={[S.pill, {gap: 6, paddingRight: 11}]}><Txt v="label" size={15}>{xi + 1} of {L.ex.length}</Txt><Icon n="down" s={16} c={C.soft} /></Row></Press>
          {resting && mini ? <Press onPress={() => setMini(false)} label="Show rest"><Row style={[S.pill, {gap: 8, backgroundColor: '#fff'}]}><Icon n="breath" s={18} c={C.night} /><Txt v="label" size={15} c={C.night} style={{fontVariant: ['tabular-nums']}}>{clock((L.restEnd! - Date.now()) / 1000)}</Txt></Row></Press> : <Txt v="label" size={15} c={C.soft} style={{fontVariant: ['tabular-nums']}}>{clock((Date.now() - L.t0) / 1000)}</Txt>}
          <Row style={{gap: 8}}><Round n="down" label="Minimise" onPress={back} bg="rgba(10,8,16,.36)" /><Press onPress={wrap} label="Finish"><View style={[S.pill, {justifyContent: 'center', backgroundColor: over ? '#fff' : 'rgba(255,255,255,.14)'}]}><Txt v="label" size={15} c={over ? C.night : C.ink}>Finish</Txt></View></Press></Row></Row>
        <ScrollView ref={sc} showsVerticalScrollIndicator={false} style={{flex: 1}} contentContainerStyle={{paddingHorizontal: PAD, paddingTop: sm ? 6 : 18, paddingBottom: 16}}>
          <Rise key={e.id + xi}>
            <Row style={{minHeight: fz}}><View style={{flex: 1}}><Metal max={sm ? 27 : 31} width={w - PAD * 2 - fz - 6} caps={false} lh={1.08} d={60}>{split(x.n)}</Metal><Txt v="small" c={C.soft} style={{marginTop: 8}}>{e.rx}</Txt></View><Figure id={e.id} size={fz} /></Row>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginHorizontal: -PAD, marginTop: 10}} contentContainerStyle={{gap: 7, paddingHorizontal: PAD}}>
              <Chip i="info" t="How to" f={() => openSheet(<ExSheet id={e.id} />, true)} /><Chip i="swap" t="Swap" f={() => openSheet(<LibrarySheet title={`Swap ${x.n}`} near={e.id} onPick={id => { s.swapEx(xi, id); closeSheet(); toast(`Swapped for ${EXI[id].n.toLowerCase()}.`, 'swap'); }} />, true)} />{ls && <Chip i="clock" t={`Last time ${fmtSet(e.id, ls)}`} f={() => setVal({...ls, pr: undefined})} />}</ScrollView>
            <View style={{gap: 6, marginTop: 14}}>{e.sets.map((q, i) => <SetRow key={i} i={i} q={q} on={i === si} id={e.id} v={i === si ? val : q.ok ? q : suggest(s, e.id, e.rx, i, e.sets)} undo={() => { s.undoSet(xi, i); toast('Set opened again.', 'redo'); }} />)}</View>
            <Press onPress={() => s.addSet(xi)} label="Add a set" style={{height: 46, justifyContent: 'center', alignItems: 'center'}}><Row style={{gap: 6}}><Icon n="plus" s={16} c={C.faint} /><Txt v="label" size={14} c={C.faint}>Add a set</Txt></Row></Press>
          </Rise>
        </ScrollView>
        <View style={{marginHorizontal: 6, marginBottom: Math.max(6, bottom - 16)}}><Sq r={44} fill="#17161C" stroke="rgba(255,255,255,.10)" style={{padding: PAD, paddingTop: 14}}>
          {si < 0 ? <View style={{gap: 14}}><View style={{alignItems: 'center', paddingVertical: sm ? 14 : 26}}><Metal center max={34} width={W} kind="mint">{over ? 'Every set done' : 'Exercise done'}</Metal><Txt c={C.soft} style={{marginTop: 8}}>{over ? 'Nothing left in the plan. Lovely work.' : `${exLeft} ${exLeft === 1 ? 'exercise' : 'exercises'} to go.`}</Txt></View><Btn title={over ? 'Finish session' : 'Next exercise'} onPress={over ? finish : () => s.setLive({xi: L.ex.findIndex(q => q.sets.some(z => !z.ok))})} /></View> : <>
            <Morph k={line} style={{height: 20}}><Txt v="small" center c={isPr ? C.gold : C.faint}>{line}</Txt></Morph>
            {x.t === 't' ? <Hold key={xi + '-' + si} sec={val.sec || 30} bump={d => setVal(v => ({...v, sec: Math.max(10, (v.sec || 30) + d)}))} onDone={sec => log({sec})} />
              : <Row style={{justifyContent: 'center', gap: 10}} key={e.id}>
                {(x.t === 'w' || x.t === 'd') && <Wheel label="Weight" value={val.kg ?? 10} onChange={kg => setVal(v => ({...v, kg}))} min={0} max={250} step={1} unit="kg" prFrom={prKg} width={ww} />}
                {(x.t === 'w' || x.t === 'b') && <Wheel label="Reps" value={val.r ?? 8} onChange={r => setVal(v => ({...v, r}))} min={1} max={50} step={1} unit="reps" prFrom={prR} width={x.t === 'b' ? W : ww} />}
                {(x.t === 'd' || x.t === 'm') && <Wheel label="Distance" value={val.m ?? 40} onChange={m => setVal(v => ({...v, m}))} min={5} max={400} step={5} unit="m" prFrom={bar.n && x.t === 'm' ? bar.m + 1 : undefined} width={x.t === 'm' ? W : ww} />}</Row>}
            <Btn title={`Log set ${si + 1}`} sound={null} onPress={() => log(x.t === 't' ? {sec: val.sec} : val)} style={{marginTop: 4}} /></>}
        </Sq></View>
      </View>
      {restOn && <Rest just={just} min={() => setMini(true)} xi={xi} val={val} />}
      {pr && <Best text={pr} name={just?.ex || x.n} />}
    </View>
  );
}
const split = (n: string) => { const a = n.split(' '); if (a.length < 2) return n; let best = 1, m = 99; for (let i = 1; i < a.length; i++) { const k = Math.max(a.slice(0, i).join(' ').length, a.slice(i).join(' ').length); if (k < m) { m = k; best = i; } } return a.slice(0, best).join(' ') + '\n' + a.slice(best).join(' '); };
const S = StyleSheet.create({pill: {height: 44, borderRadius: 99, paddingHorizontal: 16, backgroundColor: 'rgba(10,8,16,.36)', borderWidth: 1, borderColor: 'rgba(255,255,255,.1)'}});
const Chip = ({i, t, f}: {i: string; t: string; f: () => void}) => <Press onPress={f} label={t}><Row style={{height: 44, borderRadius: 99, paddingHorizontal: 15, gap: 7, backgroundColor: 'rgba(255,255,255,.09)'}}><Icon n={i} s={17} c={C.soft} /><Txt v="label" size={14} c={C.soft}>{t}</Txt></Row></Press>;
function SetRow({i, q, on, v, id, undo}: {i: number; q: LiveSet; on: boolean; v: SetLog; id: string; undo: () => void}) {
  const ok = !!q.ok, col = ok ? (q.pr ? C.gold : C.mint) : on ? C.ink : C.faint, p = useSharedValue(ok ? 1 : 0); useEffect(() => { p.value = withSpring(ok ? 1 : 0, SPRING.joy); }, [ok]);
  const tk = useAnimatedStyle(() => ({opacity: Math.min(1, p.value), transform: [{scale: 0.5 + p.value * 0.5}]}));
  return <Press disabled={!ok} onPress={undo} haptic="soft" sound={null} scale={0.98} label={ok ? `Set ${i + 1}, ${fmtSet(id, q)}. Tap to undo` : `Set ${i + 1}, ${on ? 'current' : 'to do'}`}><Row style={{gap: 7, height: 48}}><Txt v="label" size={14} c={ok ? col : on ? C.ink : C.faint} style={{width: 26}}>{i + 1}</Txt>
    {cell(id, v).map((t, k) => <View key={k} style={{flex: 1, height: 48, borderRadius: 99, alignItems: 'center', justifyContent: 'center', backgroundColor: ok ? (q.pr ? 'rgba(255,227,163,.15)' : 'rgba(143,227,207,.13)') : on ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.045)', borderWidth: 1.5, borderColor: on ? 'rgba(255,255,255,.92)' : 'transparent'}}><Txt v="num" size={17} c={col}>{t}</Txt></View>)}
    <View style={{width: 34, height: 34, alignItems: 'center', justifyContent: 'center', marginLeft: 3}}><View style={{position: 'absolute', width: 28, height: 28, borderRadius: 28, borderWidth: 1.5, borderColor: ok ? 'transparent' : 'rgba(255,255,255,.18)'}} /><Animated.View style={[{width: 28, height: 28, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: q.pr ? C.gold : C.mint}, tk]}><Icon n={q.pr ? 'trophy' : 'check'} s={17} c={C.night} w={2.8} /></Animated.View></View></Row></Press>;
}
/* the whole session at a glance */
function Overview() {
  const s = useApp(), L = s.live; if (!L) return null;
  return <SheetScroll pad={PAD}><View style={{marginTop: -34, paddingRight: 46, marginBottom: 10}}><Txt v="h1" size={24}>{L.name}</Txt></View><View>{L.ex.map((e, i) => { const k = e.sets.filter(q => q.ok).length, d = k === e.sets.length; return <Press key={i} onPress={() => { s.setLive({xi: i}); closeSheet(); }} label={`${EXI[e.id].n}, ${k} of ${e.sets.length} sets`} scale={0.98}><Row style={{gap: 14, minHeight: 72, borderTopWidth: i ? 1 : 0, borderColor: C.line}}><Sq r={13} fill={C.panel2} style={{width: 54, height: 54, alignItems: 'center', justifyContent: 'center'}}><Figure id={e.id} size={46} still /></Sq><View style={{flex: 1}}><Txt v="med" c={d ? C.soft : C.ink}>{EXI[e.id].n}</Txt><Txt v="small" c={d ? C.mint : C.faint}>{d ? 'Done' : `${k} of ${e.sets.length} sets`}</Txt></View>{i === L.xi && !d && <View style={{width: 8, height: 8, borderRadius: 8, backgroundColor: '#fff'}} />}{d && <Icon n="check" s={22} c={C.mint} w={2.6} />}</Row></Press>; })}</View>
    <Btn kind="dark" title="Add an exercise" style={{marginTop: 14}} onPress={() => openSheet(<LibrarySheet title="Add an exercise" onPick={id => { s.addEx(id); closeSheet(); toast(`${EXI[id].n} added.`, 'plus'); }} />, true)} /></SheetScroll>;
}

/* a held exercise: press, breathe, and it logs itself */
function Hold({sec, onDone, bump}: {sec: number; onDone: (s: number) => void; bump: (d: number) => void}) {
  const size = 156, [left, setLeft] = useState<number | null>(null), end = useRef(0);
  useEffect(() => { if (left === null) return; const t = setInterval(() => { const r = Math.ceil((end.current - Date.now()) / 1000); if (r <= 0) { clearInterval(t); onDone(sec); } else setLeft(p => { if (p !== r && r <= 3) { hx.soft(); play('tick', {rate: 1.2}); } return r; }); }, 120); return () => clearInterval(t); }, [left === null]);
  const go = () => { end.current = Date.now() + sec * 1000; setLeft(sec); };
  return <Row style={{justifyContent: 'center', gap: 20, height: size}}>{left === null && <Round n="minus" label="Five seconds less" onPress={() => bump(-5)} />}<Press onPress={left === null ? go : () => setLeft(null)} label={left === null ? `Start ${sec} seconds` : 'Stop'} haptic="firm"><View style={{width: size - 8, height: size - 8, alignItems: 'center', justifyContent: 'center'}}><View style={{position: 'absolute'}}><Ticks size={size - 8} n={60} len={10} v={left === null ? 0 : 1 - left / sec} /></View><Ticker t={String(left ?? sec)} size={44} /><Txt v="small" size={13} c={C.soft}>{left === null ? 'Tap to start' : 'Keep breathing'}</Txt></View></Press>{left === null && <Round n="plus" label="Five seconds more" onPress={() => bump(5)} />}</Row>;
}

/* rest: the room goes dark blue and the light breathes with you, four in and six out */
function Rest({just, min, xi, val}: {just: {n: number; ex: string; fin: boolean} | null; min: () => void; xi: number; val: SetLog}) {
  const s = useApp(), L = s.live!, {w, h, top, bottom} = useFrame(), sm = h < 740, calm = useCalm(), br = useSharedValue(0), [, t] = useState(0), [inn, setInn] = useState(true), hit = useRef(99), z = Math.min(w - 84, h * 0.4), e = L.ex[xi], nx = EXI[e.id], k = e.sets.findIndex(q => !q.ok);
  useEffect(() => { play('whoosh', {vol: 0.35}); br.value = withRepeat(withSequence(withTiming(1, {duration: 4000, easing: EASE_IO}), withTiming(0, {duration: 6000, easing: EASE_IO})), -1); const t0 = Date.now(), a = setInterval(() => { t(n => n + 1); setInn((Date.now() - t0) % 10000 < 4000); }, 250); return () => { clearInterval(a); cancelAnimation(br); }; }, []);
  const left = Math.max(0, Math.ceil(((L.restEnd || 0) - Date.now()) / 1000)), halo = useAnimatedStyle(() => ({transform: [{scale: calm ? 0.8 : 0.62 + br.value * 0.3}], opacity: 0.1 + br.value * 0.12}));
  useEffect(() => { if (left <= 3 && left > 0 && left !== hit.current) { hit.current = left; hx.soft(); play('tick', {rate: 1.1}); } if (left === 0) { hx.win(); play('xp'); s.setLive({restEnd: null}); } }, [left]);
  const add = (n: number) => { const q = Math.max(Date.now() + 1000, (L.restEnd || 0) + n * 1000); s.setLive({restEnd: q, restDur: Math.max(L.restDur, (q - Date.now()) / 1000)}); };
  return <View style={[StyleSheet.absoluteFill, {paddingTop: top + 8, paddingHorizontal: PAD, paddingBottom: Math.max(18, bottom)}]}>
    <Row style={{justifyContent: 'space-between'}}><Round n="down" label="Show my sets" onPress={min} bg="rgba(10,8,16,.36)" /><Rise><Txt v="label" size={15}>{just ? (just.fin ? `${just.ex}, done` : `Set ${just.n} logged`) : 'Rest'}</Txt></Rise><View style={{width: 44}} /></Row>
    <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><Rise d={80}><View style={{width: z, height: z, alignItems: 'center', justifyContent: 'center'}}><Animated.View style={[{position: 'absolute', width: z, height: z, borderRadius: z, backgroundColor: '#fff'}, halo]} /><View style={{position: 'absolute'}}><Ticks size={z} n={72} len={14} w={2.4} v={left / Math.max(1, L.restDur)} dimmed={0.22} /></View><Ticker t={clock(left)} size={z * 0.23} /><Morph k={inn ? 'i' : 'o'} style={{height: 26, marginTop: 4}}><Txt v="med" size={17} center>{inn ? 'Breathe in' : 'Breathe out'}</Txt></Morph></View></Rise>
      <Rise d={200} style={{marginTop: sm ? 16 : 30, alignItems: 'center'}}>{just?.fin ? <><Txt v="cap" c={C.soft}>Up next, {xi + 1} of {L.ex.length}</Txt><View style={{marginTop: 8}}><Metal center max={26} caps={false} width={w - PAD * 2}>{nx.n}</Metal></View></> : <><Txt v="cap" c={C.soft}>Next, set {k + 1}</Txt><Txt v="h2" size={22} style={{marginTop: 6}}>{fmtSet(e.id, {...val, sec: val.sec || 30})}</Txt></>}</Rise></View>
    <View style={{gap: 9}}><Row style={{gap: 9}}><View style={{flex: 1}}><Btn title="15 s less" kind="dark" onPress={() => add(-15)} /></View><View style={{flex: 1}}><Btn title="15 s more" kind="dark" onPress={() => add(15)} /></View></Row><Btn title={just?.fin ? 'Start now' : 'Skip rest'} onPress={() => s.setLive({restEnd: null})} /></View></View>;
}
/* a record: two seconds of gold */
function Best({text, name}: {text: string; name: string}) {
  const {w, h} = useFrame(); useEffect(() => { const t = setTimeout(() => spark(w / 2, h * 0.44, 30, 230, ['#fff', '#FFF6D8', '#fff', C.night]), 120); return () => clearTimeout(t); }, []);
  return <View style={[StyleSheet.absoluteFill, {justifyContent: 'center', paddingHorizontal: PAD}]}><Rise><Txt v="cap" size={13} center c={C.night}>{name}</Txt></Rise><View style={{marginTop: 14}}><Metal center max={78} kind="dark">{'New\nbest'}</Metal></View><Rise d={260}><Txt v="h2" center c={C.night} style={{marginTop: 18}}>{text}</Txt></Rise></View>;
}
