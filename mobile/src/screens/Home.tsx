import React, {useEffect, useState} from 'react';
import {View} from 'react-native';
import {C, LIGHTS, PAD, Tone} from '../theme';
import {parseRx} from '../lib/data';
import {ymd} from '../lib/stats';
import {dialsOf, glowCount, proteinOf, todayOf, useApp} from '../lib/store';
import {go} from '../nav';
import {Orb} from '../ui/bits';
import {Ring, Ticks} from '../ui/Dial';
import {Icon, Mark} from '../ui/Icon';
import {LitScroll} from '../ui/LitScroll';
import {openSheet} from '../ui/fx';
import {Btn, Metal, Morph, Press, Rise, Row, Sq, Txt, useFrame} from '../ui/kit';
import {PlayRow, usePlayer} from '../ui/player';
import {DAYN, FuelSheet, NoteSheet, SessionSheet, StreakSheet, WalkSheet, noteOf} from '../ui/sheets';

/* Homepage: today, and only today. The week ahead lives in Journey, everything behind you lives in Progress. */
export function Home() {
  const s = useApp(), {w, h, top} = useFrame(), t = todayOf(s), d = dialsOf(s), now = new Date(), key = ymd(now), wind = usePlayer('rain', 420), eve = now.getHours() >= 18 || now.getHours() < 4;
  const [, beat] = useState(0); useEffect(() => { const i = setInterval(() => beat(n => n + 1), 60000); return () => clearInterval(i); }, []);
  const n = glowCount(s.glow), todo = !t.doneToday && t.nextIn === 0, mode = s.live ? 'live' : t.doneToday ? 'done' : todo ? 'todo' : 'rest', p = t.plan[t.next], tone: Tone = mode === 'done' ? 'done' : mode === 'rest' ? 'rest' : 'todo';
  const last = s.hist[s.hist.length - 1], soon = t.nextIn === 1 ? 'tomorrow' : DAYN[s.wd[t.next]], sm = h < 740;
  const H = {
    live: {a: s.live?.name || '', b: 'Paused where you left it.', c: 'Carry on', f: () => go('Workout'), c2: '', f2: () => {}},
    todo: {a: p.name, b: `${p.ex.length} exercises, ${s.ans.len} minutes`, c: 'Start session', f: () => { s.begin(t.next); go('Workout'); }, c2: 'See the session', f2: () => go('Plan', {d: t.next})},
    done: {a: 'Now rest', b: last ? `${last.name}, done. Now let it sink in.` : 'Done for today.', c: d.breathe ? 'Look back at your session' : 'Take three breaths', f: () => (d.breathe && last ? openSheet(<SessionSheet h={last} />, true) : go('Breathe')), c2: d.breathe ? '' : 'Look back at your session', f2: () => last && openSheet(<SessionSheet h={last} />, true)},
    rest: {a: 'Rest day', b: `Muscle is built today. ${p.name} is ${soon === 'tomorrow' ? soon : 'on ' + soon}.`, c: d.breathe ? 'See the next session' : 'Take three breaths', f: () => (d.breathe ? go('Plan', {d: t.next}) : go('Breathe')), c2: d.breathe ? '' : 'See the next session', f2: () => go('Plan', {d: t.next})},
  }[mode];
  const two = H.a.replace(/^(\S+) (.+)$/, mode === 'todo' || mode === 'live' ? '$1\n$2' : '$1\n*$2*');
  const did = s.live ? s.live.ex.reduce((a, e) => a + e.sets.filter(q => q.ok).length, 0) : 0, sets = s.live ? s.live.ex.reduce((a, e) => a + e.sets.length, 0) : p.ex.reduce((a, e) => a + parseRx(e.rx).n, 0), mv = did / Math.max(1, sets), g = s.fuel[key] || 0, T = proteinOf(s), all = d.move && d.breathe && d.fuel, wait = s.waiting > 0;
  const windCard = <PlayRow key="w" p={wind} title="Wind down" sub="7 minutes of rain, for sleep" label={wind.on ? 'Pause wind down' : 'Play wind down, 7 minutes'} />;
  const note = <Press key="n" label={`Today's note. ${noteOf().t}`} onPress={() => openSheet(<NoteSheet />)} scale={0.98}><Sq r={36} style={{padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14}}><View style={{flex: 1}}><Txt v="cap" c={C.faint}>Today’s note</Txt><Txt v="h3" style={{marginTop: 5}}>{noteOf().t}</Txt></View><Icon n="next" s={18} c={C.faint} /></Sq></Press>;
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <LitScroll tone={tone} h={Math.min(600, h * 0.72)} pad={{paddingBottom: 150}}>
        <Row style={{paddingTop: top + 6, paddingHorizontal: PAD, justifyContent: 'space-between'}}><Mark s={42} />
          <Row style={{gap: 10}}><Press onPress={() => openSheet(<StreakSheet />)} label={`Streak, ${n} days`}><Row style={{height: 44, borderRadius: 99, paddingLeft: 12, paddingRight: 16, gap: 6, backgroundColor: 'rgba(10,8,16,.36)', borderWidth: 1, borderColor: 'rgba(255,255,255,.14)'}}><Icon n="flame" s={21} c={C.gold} tint={0.5} /><Txt v="num" size={17}>{n}</Txt></Row></Press>
            <Press onPress={() => go('Me')} label="Your profile"><View style={{width: 44, height: 44, borderRadius: 44, backgroundColor: 'rgba(255,255,255,.92)', alignItems: 'center', justifyContent: 'center'}}><Txt v="h2" size={17} c={C.night}>{(s.name || 'A')[0].toUpperCase()}</Txt></View></Press></Row></Row>
        <View style={{alignItems: 'center', marginTop: sm ? 6 : 34}}><DayArc /></View>
        <View style={{paddingHorizontal: PAD, marginTop: sm ? -2 : 10}}><Metal key={two} center max={sm ? 50 : 58} kind={mode === 'done' ? 'mint' : 'ink'} d={80}>{two}</Metal>
          <Rise key={H.b} d={260}><Txt center c={C.soft} style={{marginTop: 10, paddingHorizontal: 16}}>{H.b}</Txt></Rise>
          <Rise d={340} style={{marginTop: sm ? 18 : 26, gap: 9}}><Btn title={H.c} onPress={H.f} />{H.c2 ? <Btn title={H.c2} kind="dark" onPress={H.f2} /> : null}</Rise></View>
        <View style={{paddingHorizontal: PAD, marginTop: sm ? 22 : 34, gap: 12}}>
          <Rise d={430}><Sq r={36} style={{padding: 18, paddingBottom: 16}}>
            <Row style={{justifyContent: 'space-between'}}>
              <Dial label={mode === 'rest' ? 'Move' : 'Train'} v={d.move ? 1 : mv} on={!!d.move} big={d.move ? '' : mode === 'rest' ? '10' : String(did)} unit={mode === 'rest' ? 'min walk' : `of ${sets} sets`} c={[LIGHTS[s.light].ramp[2], LIGHTS[s.light].ramp[3]]} f={() => (d.move ? last && t.doneToday && openSheet(<SessionSheet h={last} />, true) : mode === 'rest' ? openSheet(<WalkSheet />) : H.f())} />
              <Dial label="Breathe" v={d.breathe ? 1 : 0} on={!!d.breathe} big="3" unit="breaths" c={['#5C67FF', C.sky]} f={() => go('Breathe')} />
              <Dial label="Protein" v={g / T} on={!!d.fuel} big={String(g)} unit={`of ${T} g`} c={['#C76BA6', C.peach]} f={() => openSheet(<FuelSheet />)} />
            </Row>
            {!wait && <Txt v="small" c={C.faint} center style={{marginTop: 14}}>{all ? 'All three closed. See you tomorrow.' : 'Close all three today to earn a new light.'}</Txt>}
          </Sq></Rise>
          {wait && <Rise d={100}><Press onPress={() => go('Reward')} label="A light is waiting. Open it" scale={0.98}><Sq r={36} fill="gold" style={{padding: 16, flexDirection: 'row', alignItems: 'center', gap: 15}}><Orb size={56} ramp={LIGHTS.solar.ramp} /><View style={{flex: 1}}><Txt v="h2" size={18}>A light is waiting</Txt><Txt v="small" c={C.soft} style={{marginTop: 1}}>{s.waiting > 1 ? `${s.waiting} to open` : 'Hold it to open it'}</Txt></View><Icon n="next" s={20} c={C.soft} /></Sq></Press></Rise>}
          <Rise d={500}>{eve ? windCard : note}</Rise><Rise d={560}>{eve ? note : windCard}</Rise>
        </View>
      </LitScroll>
    </View>
  );
}
/* how much of the day has gone, as an arc of light around the date */
function DayArc() {
  const now = new Date(), u = Math.max(0.03, Math.min(1, (now.getHours() * 60 + now.getMinutes() - 300) / 1140));
  return <View style={{width: 210, height: 112, overflow: 'hidden', alignItems: 'center'}}><View style={{position: 'absolute', top: 0}}><Ticks size={210} n={48} len={11} w={2} sweep={180} v={u} dimmed={0.24} /></View><View style={{position: 'absolute', bottom: 8, alignItems: 'center'}}><Txt v="cap" c="#fff" size={13}>Today</Txt><Txt v="small" c="rgba(255,255,255,.72)" style={{marginTop: 1}}>{now.toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'short'})}</Txt></View></View>;
}
function Dial({label, v, on, big, unit, c, f}: {label: string; v: number; on: boolean; big: string; unit: string; c: string[]; f: () => void}) {
  const {w} = useFrame(), z = Math.min(104, (w - PAD * 2 - 36 - 24) / 3);
  return <Press onPress={f} label={`${label}. ${on ? 'Closed' : `${big} ${unit}`}`} style={{alignItems: 'center'}}><Ring size={z} v={v} sw={8} colors={on ? ['#3FB8A2', '#C9FFEB'] : c} track="rgba(255,255,255,.09)" d={300}><Morph k={on ? 'ok' : big}>{on ? <Icon n="check" s={32} c="#C9FFEB" w={2.6} /> : <View style={{alignItems: 'center'}}><Txt v="num" size={26}>{big}</Txt><Txt v="tiny" size={11.5} c={C.faint} style={{lineHeight: 14}}>{unit}</Txt></View>}</Morph></Ring><Txt v="label" size={14} style={{marginTop: 10}}>{label}</Txt></Press>;
}
