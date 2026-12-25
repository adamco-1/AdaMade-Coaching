import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming} from 'react-native-reanimated';
import {C, EASE, EASE_IO, PAD, SPRING} from '../theme';
import {EXI, parseRx} from '../lib/data';
import {hx} from '../lib/haptics';
import {useAwake} from '../lib/awake';
import {play} from '../lib/sound';
import {SetLog, clock, lastSets, nfmt, recOf} from '../lib/stats';
import {suggest, useApp} from '../lib/store';
import {back, swap} from '../nav';
import {Aurora, Hue} from '../ui/Aurora';
import {Round} from '../ui/bits';
import {Buddy} from '../ui/Buddy';
import {Ring, Ticks} from '../ui/Dial';
import {Figure} from '../ui/Figure';
import {Icon} from '../ui/Icon';
import {Wheel} from '../ui/Wheel';
import {closeSheet, fly, openSheet, spark, toast} from '../ui/fx';
import {Bar, Btn, Pop, Press, Rise, Row, Sq, Txt, WEB, useCalm, useFrame} from '../ui/kit';
import {ExSheet, LibrarySheet, fmtSet} from '../ui/sheets';

export function Workout() {
  useAwake();
  const live = useApp(s => s.live);
  useEffect(() => { if (!live) { const t = setTimeout(() => { if (!useApp.getState().live && useApp.getState().last === null) back(); }, 50); return () => clearTimeout(t); } }, []);
  return live ? <Live /> : <View style={{flex: 1, backgroundColor: C.bg}} />;
}

function Live() {
  const s = useApp(), L = s.live!, {w, h, top, bottom} = useFrame(), xi = Math.min(L.xi, L.ex.length - 1), e = L.ex[xi], x = EXI[e.id], si = e.sets.findIndex(q => !q.ok), rx = parseRx(e.rx);
  const all = L.ex.reduce((a, q) => a + q.sets.length, 0), done = L.ex.reduce((a, q) => a + q.sets.filter(z => z.ok).length, 0), u = done / all, over = done === all;
  const [, tick] = useState(0); useEffect(() => { const t = setInterval(() => tick(n => n + 1), 1000); return () => clearInterval(t); }, []);
  const [pr, setPr] = useState<string | null>(null), [val, setVal] = useState<SetLog>(() => suggest(s, e.id, e.rx, Math.max(0, si), e.sets));
  useEffect(() => { setVal(suggest(useApp.getState(), e.id, e.rx, Math.max(0, si), e.sets)); }, [xi, e.id, si < 0]);
  const bar = useMemo(() => recOf(s.hist, e.id, e.sets.filter(q => q.ok)), [e, s.hist]), last = useMemo(() => lastSets(s.hist, e.id), [e.id]);
  const resting = !!L.restEnd && L.restEnd > Date.now(), hue: Hue = resting ? 'night' : over ? 'gold' : u < 0.34 ? 'violet' : u < 0.67 ? 'aqua' : 'peach';
  const tight = h < 740, fig = Math.max(104, Math.min(250, h - top - bottom - (x.t === 't' ? 500 : 520)));

  const log = (v: SetLog) => {
    if (si < 0) return; const r = s.logSet(xi, si, v), cy = h - Math.max(20, bottom) - 30;
    hx.firm(); play('log'); spark(w / 2, cy, r.pr ? 26 : 14, r.pr ? 150 : 90); fly(w / 2, cy - 40, w - 60, top + 84, `+${r.xp} XP`);
    if (r.pr) { setTimeout(() => { hx.win(); play('pr'); setPr(r.pr![1]); }, 260); setTimeout(() => setPr(null), 2500); }
    const st = useApp.getState().live!;
    if (st.ex[xi].sets.every(q => q.ok)) { const nx = st.ex.findIndex((q, i) => i > xi && q.sets.some(z => !z.ok)), n2 = nx < 0 ? st.ex.findIndex(q => q.sets.some(z => !z.ok)) : nx; if (n2 >= 0) setTimeout(() => useApp.getState().setLive({xi: n2}), r.pr ? 2300 : 520); }
  };
  const finish = () => { const f = s.finish(); if (f) swap('Finish'); else { toast('Nothing logged, so nothing saved.'); back(); } };
  const prKg = bar.n && bar.kg ? bar.kg + 0.01 : undefined, prR = bar.n && val.kg && val.kg > bar.kg ? undefined : bar.n && val.kg ? Math.max(1, Math.floor(30 * (bar.rm / val.kg - 1) + 0.05) + 1) : bar.n && x.t === 'b' ? bar.r + 1 : undefined;
  const ww = (w - PAD * 2 - 30) / 2, aim = rx.sec ? `aim for ${rx.sec} seconds` : rx.m ? `aim for ${rx.m} metres` : rx.lo === rx.hi ? `aim for ${rx.lo}` : `aim for ${rx.lo} to ${rx.hi}`;

  const menu = () => openSheet(<View style={{paddingHorizontal: PAD, gap: 10}}><Txt v="h2" style={{marginBottom: 6}}>{L.name}</Txt>
    {([['plus', 'Add an exercise', () => openSheet(<LibrarySheet title="Add an exercise" onPick={id => { s.addEx(id); closeSheet(); toast(`${EXI[id].n} added.`, 'plus'); }} />, true)], ['check', done ? 'Finish here and save' : 'Leave without saving', () => { closeSheet(); setTimeout(finish, 200); }], ...(done ? [['close', 'Discard this session', () => { closeSheet(); setTimeout(() => { s.discard(); back(); }, 200); }]] : [])] as [string, string, () => void][]).map(([i, t, f]) => <Press key={t} onPress={f} label={t} scale={0.98}><Sq r={32} fill={C.panel2} style={{padding: 19, flexDirection: 'row', gap: 14, alignItems: 'center'}}><Icon n={i} s={23} c={i === 'close' ? C.coral : C.ink} /><Txt v="med" size={17} c={i === 'close' ? C.coral : C.ink}>{t}</Txt></Sq></Press>)}</View>);

  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <Aurora hue={hue} h={Math.min(460, h * 0.54)} />
      <View style={{paddingTop: top + 8, paddingHorizontal: PAD, flex: 1, paddingBottom: Math.max(20, bottom)}}>
        <Row style={{gap: 16}}><Round n="down" label="Minimise" onPress={back} /><Row style={{flex: 1, gap: 5}}>{L.ex.map((q, i) => <Pressable key={i} style={{flex: 1, paddingVertical: 14}} accessibilityLabel={`Exercise ${i + 1}, ${EXI[q.id].n}`} accessibilityRole="button" onPress={() => { hx.tick(); play('tick'); s.setLive({xi: i}); }}><Bar h={i === xi ? 9 : 6} c="#fff" bg="rgba(255,255,255,.24)" v={q.sets.filter(z => z.ok).length / q.sets.length} /></Pressable>)}</Row><Round n="more" label="Session menu" onPress={menu} /></Row>
        <Row style={{justifyContent: 'space-between', marginTop: 10}}><Txt v="label" size={15} c={C.soft}>{xi + 1} of {L.ex.length}</Txt><Txt v="label" size={15} c={C.soft}>{clock((Date.now() - L.t0) / 1000)}</Txt><Txt v="label" size={15} c={C.gold}>{L.xp} XP</Txt></Row>

        <Rise key={e.id + xi} y={26} style={{flex: 1}}>
          <View style={{alignItems: 'center', marginTop: tight ? 0 : 8}}><Figure id={e.id} size={fig} /></View>
          <Txt v="h1" size={tight ? 25 : 31} center numberOfLines={1} adjustsFontSizeToFit style={{marginTop: 4}}>{x.n}</Txt>
          <Txt center c={C.soft} style={{marginTop: 4, opacity: resting ? 0 : 1}}>{si < 0 ? 'All sets done' : `Set ${si + 1} of ${e.sets.length}, ${aim}`}</Txt>
          <Row style={{justifyContent: 'center', gap: 8, marginTop: tight ? 10 : 16}}>{e.sets.map((q, i) => <Press key={i} haptic="soft" sound={null} disabled={!q.ok} onPress={() => { s.undoSet(xi, i); toast('Set opened again.', 'redo'); }} label={q.ok ? `Set ${i + 1}, ${fmtSet(e.id, q)}. Tap to undo` : `Set ${i + 1}`}><View style={{height: 38, minWidth: q.ok ? 58 : 38, paddingHorizontal: q.ok ? 13 : 0, borderRadius: 99, alignItems: 'center', justifyContent: 'center', backgroundColor: q.ok ? (q.pr ? C.gold : '#fff') : 'transparent', borderWidth: q.ok ? 0 : 2, borderColor: i === si ? '#fff' : 'rgba(255,255,255,.22)'}}><Txt v="label" size={14} c={q.ok ? C.night : i === si ? C.ink : C.faint}>{q.ok ? (x.t === 'w' ? `${nfmt(q.kg || 0)}×${q.r}` : x.t === 't' ? `${q.sec}s` : x.t === 'b' ? String(q.r) : `${q.m}m`) : i + 1}</Txt></View></Press>)}</Row>
          <View style={{flex: 1, justifyContent: 'center'}}>
            {si < 0 ? <View style={{alignItems: 'center'}}><Buddy size={tight ? 120 : 170} mood="proud" /></View>
              : x.t === 't' ? <Hold key={xi + '-' + si} sec={val.sec || 30} bump={d => setVal(v => ({...v, sec: Math.max(10, (v.sec || 30) + d)}))} onDone={sec => log({sec})} size={tight ? 150 : 190} />
              : <Row style={{justifyContent: 'center', gap: 10}} key={e.id}>
                {(x.t === 'w' || x.t === 'd') && <Wheel label="Weight" value={val.kg ?? 10} onChange={kg => setVal(v => ({...v, kg}))} min={0} max={250} step={1} unit="kg" prFrom={prKg} width={ww} />}
                {(x.t === 'w' || x.t === 'b') && <Wheel label="Reps" value={val.r ?? 8} onChange={r => setVal(v => ({...v, r}))} min={1} max={50} step={1} unit="reps" prFrom={prR} width={x.t === 'b' ? w - PAD * 2 : ww} />}
                {(x.t === 'd' || x.t === 'm') && <Wheel label="Distance" value={val.m ?? 40} onChange={m => setVal(v => ({...v, m}))} min={5} max={400} step={5} unit="m" prFrom={bar.n && x.t === 'm' ? bar.m + 1 : undefined} width={x.t === 'm' ? w - PAD * 2 : ww} />}
              </Row>}
          </View>
        </Rise>
        <Row style={{justifyContent: 'center', gap: 8, marginBottom: 14}}>
          <Chip i="info" t="How to" f={() => openSheet(<ExSheet id={e.id} />, true)} /><Chip i="swap" t="Swap" f={() => openSheet(<LibrarySheet title={`Swap ${x.n}`} near={e.id} onPick={id => { s.swapEx(xi, id); closeSheet(); toast(`Swapped for ${EXI[id].n.toLowerCase()}.`, 'swap'); }} />, true)} />
          {last && <Chip i="clock" t={`Last ${x.t === 'w' ? `${nfmt(last[Math.min(Math.max(0, si), last.length - 1)].kg || 0)}×${last[Math.min(Math.max(0, si), last.length - 1)].r}` : x.t === 'd' ? `${nfmt(last[0].kg || 0)}×${last[0].m}m` : fmtSet(e.id, last[0])}`} f={() => setVal({...last[Math.min(Math.max(0, si), last.length - 1)], pr: undefined})} />}
        </Row>
        {over ? <Btn title="Finish session" onPress={finish} /> : si < 0 ? <Btn title="Next exercise" onPress={() => { const n = L.ex.findIndex(q => q.sets.some(z => !z.ok)); s.setLive({xi: n}); }} /> : x.t === 't' ? <Btn kind="dark" title={`Log ${val.sec} seconds`} sound={null} onPress={() => log({sec: val.sec})} /> : <Btn title={`Log set ${si + 1}`} sound={null} onPress={() => log(val)} />}
      </View>
      {resting && !pr && <Rest next={si < 0 ? undefined : `${x.n}, set ${si + 1}`} />}
      {pr && <Best text={pr} />}
    </View>
  );
}
const Chip = ({i, t, f}: {i: string; t: string; f: () => void}) => <Press onPress={f} label={t}><Row style={{height: 44, borderRadius: 99, paddingHorizontal: 15, gap: 7, backgroundColor: 'rgba(255,255,255,.08)'}}><Icon n={i} s={18} c={C.soft} /><Txt v="label" size={14} c={C.soft}>{t}</Txt></Row></Press>;

/* a held exercise: press, breathe, and it logs itself */
function Hold({sec, onDone, size, bump}: {sec: number; onDone: (s: number) => void; size: number; bump: (d: number) => void}) {
  const [left, setLeft] = useState<number | null>(null), end = useRef(0);
  useEffect(() => { if (left === null) return; const t = setInterval(() => { const r = Math.ceil((end.current - Date.now()) / 1000); if (r <= 0) { clearInterval(t); onDone(sec); } else setLeft(p => { if (p !== r && r <= 3) { hx.soft(); play('tick', {rate: 1.2}); } return r; }); }, 120); return () => clearInterval(t); }, [left === null]);
  const go = () => { end.current = Date.now() + sec * 1000; setLeft(sec); };
  return <Row style={{justifyContent: 'center', gap: 18}}>{left === null && <Round n="minus" label="Five seconds less" onPress={() => bump(-5)} />}<Press onPress={left === null ? go : () => setLeft(null)} label={left === null ? `Start ${sec} seconds` : 'Stop'} haptic="firm"><View style={{width: size, height: size, alignItems: 'center', justifyContent: 'center'}}><View style={{position: 'absolute'}}><Ticks size={size} n={60} len={12} v={left === null ? 0 : 1 - left / sec} /></View><Txt v="num" size={size * 0.36}>{left ?? sec}</Txt><Txt v="label" c={C.soft} style={{marginTop: -2}}>{left === null ? 'Tap to start' : 'Keep breathing'}</Txt></View></Press>{left === null && <Round n="plus" label="Five seconds more" onPress={() => bump(5)} />}</Row>;
}

/* rest: Buddy breathes with you until the next set */
function Rest({next}: {next?: string}) {
  const s = useApp(), L = s.live!, {w, h, bottom} = useFrame(), calm = useCalm(), y = useSharedValue(1), br = useSharedValue(0), [, t] = useState(0), [inn, setInn] = useState(true), hit = useRef(99);
  useEffect(() => { y.value = calm ? withTiming(0, {duration: 1}) : withSpring(0, SPRING.settle); play('whoosh', {vol: 0.5}); br.value = withRepeat(withSequence(withTiming(1, {duration: 4000, easing: EASE_IO}), withTiming(0, {duration: 6000, easing: EASE_IO})), -1); const t0 = Date.now(), a = setInterval(() => { t(n => n + 1); setInn((Date.now() - t0) % 10000 < 4000); }, 250); return () => clearInterval(a); }, []);
  const left = Math.max(0, Math.ceil(((L.restEnd || 0) - Date.now()) / 1000)), st = useAnimatedStyle(() => ({transform: [{translateY: y.value * 460}]}));
  useEffect(() => { if (left <= 3 && left > 0 && left !== hit.current) { hit.current = left; hx.soft(); play('tick', {rate: 1.1}); } if (left === 0) { hx.win(); play('xp'); s.setLive({restEnd: null}); } }, [left]);
  const add = () => { const e = Math.max(Date.now(), L.restEnd || 0) + 15000; s.setLive({restEnd: e, restDur: Math.max(L.restDur, (e - Date.now()) / 1000)}); }, H = Math.min(430, h * 0.56);
  return <Animated.View style={[{position: 'absolute', left: 10, right: 10, bottom: Math.max(10, bottom - 14), height: H}, st]}><Sq r={48} fill="cool" style={{flex: 1, padding: 24, alignItems: 'center', justifyContent: 'space-between'}}>
    <View style={{alignItems: 'center'}}><Txt v="h2" size={27}>{inn ? 'Breathe in' : 'Breathe out'}</Txt><Txt v="small" size={15} c={C.soft} style={{marginTop: 2}}>In for four, out for six</Txt></View>
    <View style={{alignItems: 'center', justifyContent: 'center'}}><Ring size={Math.min(196, H - 220)} v={left / Math.max(1, L.restDur)} sw={8} colors={['#fff', '#FFE1F0']} track="rgba(255,255,255,.2)" ms={400}><Buddy size={Math.min(146, H - 270)} mood="breathe" breath={br} /></Ring></View>
    <View style={{alignSelf: 'stretch'}}><Row style={{justifyContent: 'space-between', marginBottom: 14}}><Txt v="num" size={38}>{clock(left)}</Txt>{next && <View style={{alignItems: 'flex-end', flexShrink: 1, marginLeft: 16}}><Txt v="small" c={C.soft}>Next</Txt><Txt v="med" numberOfLines={1}>{next}</Txt></View>}</Row><Row style={{gap: 10}}><View style={{flex: 1}}><Btn title="+15 seconds" kind="dark" small style={{height: 54}} onPress={add} /></View><View style={{flex: 1}}><Btn title="I am ready" small style={{height: 54}} onPress={() => s.setLive({restEnd: null})} /></View></Row></View>
  </Sq></Animated.View>;
}
/* a record */
function Best({text}: {text: string}) {
  const {w, h} = useFrame();
  useEffect(() => { spark(w / 2, h * 0.4, 30, 210, [C.gold, C.coral, C.peach, '#fff']); setTimeout(() => spark(w / 2, h * 0.4, 20, 150, [C.gold, '#fff']), 260); }, []);
  return <View style={[StyleSheet.absoluteFill, {backgroundColor: 'rgba(14,10,23,.96)', alignItems: 'center', justifyContent: 'center'}]}><Pop><View style={{alignItems: 'center', justifyContent: 'center', width: 290, height: 290}}><View style={{position: 'absolute'}}><Ticks size={290} v={1} color={C.gold} n={90} len={16} /></View><Buddy size={190} mood="wow" /></View></Pop><Rise d={220}><Txt v="hero" center c={C.gold} style={{marginTop: 22}}>New best</Txt></Rise><Rise d={320}><Txt size={18} center c={C.ink} style={{marginTop: 4}}>{text}</Txt></Rise></View>;
}
