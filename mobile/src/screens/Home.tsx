import React, {useEffect, useRef, useState} from 'react';
import {ScrollView, View} from 'react-native';
import {LensWeek} from '../lens/Lens';
import type {DeckApi} from '../lens/types';
import {geo, weekTiles} from '../lens/week';
import {C, LIGHTS, PAD} from '../theme';
import {parseRx} from '../lib/data';
import {ymd} from '../lib/stats';
import {dialsOf, glowCount, proteinOf, todayOf, useApp} from '../lib/store';
import {go} from '../nav';
import {Deck, deckRoom} from '../play/Deck';
import {Orb} from '../ui/bits';
import {Ring} from '../ui/Dial';
import {Icon, Mark} from '../ui/Icon';
import {openSheet} from '../ui/fx';
import {Btn, Morph, Press, Rise, Row, Sq, Txt, useFrame} from '../ui/kit';
import {PlayRow, usePlayer} from '../ui/player';
import {FuelSheet, SessionSheet, StreakSheet, WalkSheet} from '../ui/sheets';

/* Homepage: this week, one foil tile for each day, and the days under a piece of glass. The program, the days behind you and today's note live in Journey. */
export function Home() {
  const s = useApp(), f = useFrame(), {w, h, top, bottom} = f, t = todayOf(s), d = dialsOf(s), now = new Date(), key = ymd(now), wind = usePlayer('rain', 420);
  const [, beat] = useState(0); useEffect(() => { const i = setInterval(() => beat(n => n + 1), 60000); return () => clearInterval(i); }, []);
  const n = glowCount(s.glow), todo = !t.doneToday && t.nextIn === 0, mode = s.live ? 'live' : t.doneToday ? 'done' : todo ? 'todo' : 'rest', p = t.plan[t.next], last = s.hist[s.hist.length - 1], sm = h < 740;
  /* the tile that you look at decides what the button does */
  const W = weekTiles(s), [day, setDay] = useState(W.today), g0 = geo(w, h, top, bottom), D = W.days[day], mine = day === W.today, ses = D.ses ? s.hist.find(q => q.id === D.ses) : undefined, look = (q = last) => q && openSheet(<SessionSheet h={q} />, true);
  const page = useRef<any>(null), deck = useRef<DeckApi | null>(null);
  /* a new day starts on its own tile */
  const stamp = useRef(key); useEffect(() => { if (stamp.current !== key) { stamp.current = key; setDay(W.today); } }, [key]);
  const start = () => { if (s.live) { go('Workout'); return; } s.begin(D.state === 'open' && D.k !== undefined ? D.k : t.next); go('Workout'); }, H: {c: string; f: () => void; c2?: string; f2?: () => void} =
    D.state === 'live' ? {c: 'Carry on', f: start}
    : D.state === 'done' ? (mine && !d.breathe ? {c: 'Take three breaths', f: () => go('Breathe'), c2: 'Look back at your session', f2: () => look(ses)} : {c: 'Look back at your session', f: () => look(ses)})
    : D.state === 'open' ? ((mine || (day < W.today && !t.doneToday)) && !s.live ? {c: 'Start session', f: start, c2: 'See the session', f2: () => go('Plan', {d: D.k!})} : {c: 'See the session', f: () => go('Plan', {d: D.k!})})
    : mine && todo ? {c: `Start ${p.name}`, f: () => { s.begin(t.next); go('Workout'); }, c2: 'See the session', f2: () => go('Plan', {d: t.next})}
    : mine && !d.breathe ? {c: 'Take three breaths', f: () => go('Breathe'), c2: 'See the next session', f2: () => go('Plan', {d: t.next})} : {c: 'See the next session', f: () => go('Plan', {d: t.next})};
  const sets = s.live ? s.live.ex.reduce((a, e) => a + e.sets.length, 0) : p.ex.reduce((a, e) => a + parseRx(e.rx).n, 0), did = s.live ? s.live.ex.reduce((a, e) => a + e.sets.filter(q => q.ok).length, 0) : 0, mv = did / Math.max(1, sets), g = s.fuel[key] || 0, T = proteinOf(s), all = d.move && d.breathe && d.fuel, wait = s.waiting > 0;
  const windCard = <PlayRow p={wind} title="Wind down" sub="7 minutes of rain, for sleep" label={wind.on ? 'Pause wind down' : 'Play wind down, 7 minutes'} />;
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <ScrollView ref={page} showsVerticalScrollIndicator={false}>
        <LensWeek geo={g0} days={W.days} today={W.today} day={day} onDay={setDay} deck={deck} />
        <Row style={{position: 'absolute', left: PAD, right: PAD, top: top + 6, justifyContent: 'space-between'}}><Mark s={42} />
          <Row style={{gap: 10}}><Press onPress={() => openSheet(<StreakSheet />)} label={`Streak, ${n} days`}><Row style={{height: 44, borderRadius: 99, paddingLeft: 12, paddingRight: 16, gap: 6, backgroundColor: 'rgba(12,8,19,.36)', borderWidth: 1, borderColor: 'rgba(255,232,224,.14)'}}><Icon n="flame" s={21} c={C.gold} tint={0.5} /><Txt v="num" size={17}>{n}</Txt></Row></Press>
            <Press onPress={() => go('Me')} label="Your profile"><View style={{width: 44, height: 44, borderRadius: 44, backgroundColor: 'rgba(255,232,224,.92)', alignItems: 'center', justifyContent: 'center'}}><Txt v="h2" size={17} c={C.night}>{(s.name || 'A')[0].toUpperCase()}</Txt></View></Press></Row></Row>
        <View style={{minHeight: deckRoom(g0, h, top), paddingBottom: 150}}><View style={{paddingHorizontal: PAD, marginTop: 14}}><Btn title={H.c} onPress={H.f} />{H.c2 ? <Press onPress={H.f2} label={H.c2} style={{height: 48, alignItems: 'center', justifyContent: 'center'}}><Morph k={H.c2}><Txt v="label" size={15} c={C.soft}>{H.c2}</Txt></Morph></Press> : <View style={{height: 48}} />}</View>
        <View style={{paddingHorizontal: PAD, marginTop: sm ? 8 : 16, gap: 12}}>
          <Rise d={430}><Sq r={36} style={{padding: 18, paddingBottom: 16}}>
            <Row style={{justifyContent: 'space-between'}}>
              <Dial label={mode === 'rest' ? 'Move' : 'Train'} v={d.move ? 1 : mv} on={!!d.move} big={d.move ? '' : mode === 'rest' ? '10' : String(did)} unit={mode === 'rest' ? 'min walk' : `of ${sets} sets`} c={[LIGHTS[s.light].ramp[2], LIGHTS[s.light].ramp[3]]} f={() => (d.move ? last && t.doneToday && look() : mode === 'rest' ? openSheet(<WalkSheet />) : s.live ? go('Workout') : go('Plan', {d: t.next}))} />
              <Dial label="Breathe" v={d.breathe ? 1 : 0} on={!!d.breathe} big="3" unit="breaths" c={['#7C5BD0', C.lilac]} f={() => go('Breathe')} />
              <Dial label="Protein" v={g / T} on={!!d.fuel} big={String(g)} unit={`of ${T} g`} c={['#C25A86', C.peach]} f={() => openSheet(<FuelSheet />)} />
            </Row>
            {!wait && <Txt v="small" c={C.faint} center style={{marginTop: 14}}>{all ? 'All three closed. See you tomorrow.' : 'Close all three today to earn a new light.'}</Txt>}
          </Sq></Rise>
          {wait && <Rise d={100}><Press onPress={() => go('Reward')} label="A light is waiting. Open it" scale={0.98}><Sq r={36} fill="gold" style={{padding: 16, flexDirection: 'row', alignItems: 'center', gap: 15}}><Orb size={56} ramp={LIGHTS.solar.ramp} /><View style={{flex: 1}}><Txt v="h2" size={18}>A light is waiting</Txt><Txt v="small" c={C.soft} style={{marginTop: 1}}>{s.waiting > 1 ? `${s.waiting} to open` : 'Hold it to open it'}</Txt></View><Icon n="next" s={20} c={C.soft} /></Sq></Press></Rise>}
          <Rise d={500}>{windCard}</Rise>
        </View></View>
      </ScrollView>
      <Deck geo={g0} top={top} h={h} days={W.days} day={day} today={W.today} scroll={page} api={deck} />
    </View>
  );
}
function Dial({label, v, on, big, unit, c, f}: {label: string; v: number; on: boolean; big: string; unit: string; c: string[]; f: () => void}) {
  const {w} = useFrame(), z = Math.min(104, (w - PAD * 2 - 36 - 24) / 3);
  return <Press onPress={f} label={`${label}. ${on ? 'Closed' : `${big} ${unit}`}`} style={{alignItems: 'center'}}><Ring size={z} v={v} sw={8} colors={on ? ['#E08A5E', '#FFE0C6'] : c} track="rgba(255,232,224,.09)" d={300}><Morph k={on ? 'ok' : big}>{on ? <Icon n="check" s={32} c="#FFE0C6" w={2.6} /> : <View style={{alignItems: 'center'}}><Txt v="num" size={26}>{big}</Txt><Txt v="tiny" size={11.5} c={C.faint} style={{lineHeight: 14}}>{unit}</Txt></View>}</Morph></Ring><Txt v="label" size={14} style={{marginTop: 10}}>{label}</Txt></Press>;
}
