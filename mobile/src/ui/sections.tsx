import React from 'react';
import {ScrollView, View} from 'react-native';
import {AURAS, C, PAD} from '../theme';
import {DROPS} from '../lib/data';
import {addDays, dow, monday, ymd} from '../lib/stats';
import {MONTH_GOAL, State, glowCount, levelOf, littleOf, nextBubble, todayOf, useApp} from '../lib/store';
import {go} from '../nav';
import {BubbleArt, Head, LinkTxt} from './bits';
import {Buddy} from './Buddy';
import {Icon} from './Icon';
import {Bar, Btn, Press, Row, Sq, Tile, Txt, WEB} from './kit';
import {AurasSheet, DaySheet, GlowSheet} from './sheets';
import {openSheet, toast} from './fx';

const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const monthName = (d = new Date()) => MON[d.getMonth()];

/* streak and avatar */
export function TopBar({title, glow}: {title?: string; glow?: boolean}) {
  const s = useApp(), n = glowCount(s.glow), L = levelOf(s), lit = !!s.glow[ymd(Date.now())];
  return (
    <Row style={{justifyContent: 'space-between', paddingHorizontal: PAD, height: 56}}>
      {title && <Txt v="h1" size={32} style={{flex: 1}}>{title}</Txt>}{(!title || glow) && <Press wrap={title ? {marginRight: 12} : undefined} onPress={() => openSheet(<GlowSheet />)} label={`Glow, ${n} days`} style={{height: 46, borderRadius: 999, paddingLeft: 12, paddingRight: 18, flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: 'rgba(14,10,23,.34)'}}><Icon n="glow" s={26} c={lit ? C.gold : '#CFC4F2'} tint={lit ? 0.5 : 0.12} /><Txt v="num" size={24} style={{lineHeight: 30}}>{n}</Txt></Press>}
      <Press onPress={() => go('Me')} label={`Your profile, level ${L.n}`} scale={0.92}><View style={{width: 48, height: 48, borderRadius: 48, backgroundColor: 'rgba(14,10,23,.34)', alignItems: 'center', justifyContent: 'center'}}><Buddy size={44} still /><View style={{position: 'absolute', right: -4, bottom: -4, minWidth: 23, height: 23, paddingHorizontal: 5, borderRadius: 23, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center'}}><Txt v="tiny" size={12} c={C.night} style={{lineHeight: 15}}>{L.n}</Txt></View></View></Press>
    </Row>
  );
}

export const LITTLE = (s: State) => { const t = todayOf(s), l = littleOf(s), dr = DROPS[dow() % DROPS.length], train = !t.rest || t.doneToday;
  return [
    {k: 'breathe' as const, icon: 'breath', c: C.aqua, t: 'Three slow breaths', b: 'About 30 seconds', xp: 20, on: !!l.breathe, act: () => go('Breathe', {from: 'today'})},
    train ? {k: 'move' as const, icon: 'dumbbell', c: C.lilac, t: t.plan[t.todayIdx >= 0 ? t.todayIdx : t.next].name, b: `${s.ans.len} minutes, your own pace`, xp: 100, on: !!l.move || t.doneToday, act: () => openSheet(<DaySheet day={t.todayIdx >= 0 ? t.todayIdx : t.next} />, true)}
      : {k: 'move' as const, icon: 'walk', c: C.lilac, t: 'A ten-minute walk', b: 'Leave the headphones on', xp: 20, on: !!l.move, act: () => { useApp.getState().doLittle('move'); useApp.getState().addXp(20); toast('Lovely. A walk counts.', 'walk'); }},
    {k: 'drop' as const, icon: dr.i, c: C.peach, t: dr.t, b: 'Today’s note from your coach', xp: 10, on: !!l.drop, act: () => go('Story', {i: dow() % DROPS.length})},
  ]; };
export function LittleThings() {
  const s = useApp(), items = LITTLE(s), n = items.filter(i => i.on).length, all = n === 3;
  return (
    <View>
      <Head t="Three little things" right={<Txt v="label" size={15} c={C.faint}>{n} of 3</Txt>} />
      <Sq r={40} fill={C.panel} style={{padding: 8}}>
        {items.map((q, i) => (
          <Press key={q.k} onPress={q.on ? undefined : q.act} label={`${q.t}. ${q.on ? 'Done' : q.b}`} scale={0.98}>
            <Row style={{padding: 12, gap: 14, minHeight: 72}}>
              <Tile size={48} fill={q.on ? 'rgba(255,255,255,.05)' : q.c + '26'}><Icon n={q.icon} s={25} c={q.on ? '#8D82A8' : q.c} /></Tile>
              <View style={{flex: 1}}><Txt v="med" size={17} c={q.on ? C.faint : C.ink}>{q.t}</Txt><Txt v="small" c={C.faint}>{q.on ? 'Done for today' : q.b}</Txt></View>
              {q.on ? <View style={{width: 32, height: 32, borderRadius: 32, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center'}}><Icon n="check" s={20} c={C.night} w={2.6} /></View> : <Txt v="label" size={15} c={C.gold}>+{q.xp}</Txt>}
            </Row>
          </Press>
        ))}
      </Sq>
      {s.bubbles > 0 ? <BubbleCard /> : !all && <Row style={{gap: 12, marginTop: 14, paddingHorizontal: 12}}><BubbleArt size={38} /><Txt v="small" c={C.soft} style={{flex: 1}}>{n === 2 ? 'One more and today’s bubble is yours.' : 'Finish all three to earn today’s bubble.'}</Txt></Row>}
    </View>
  );
}
export function BubbleCard() {
  const n = useApp(s => s.bubbles);
  return <Press onPress={() => go('Bubble')} label="Open your bubble" style={{marginTop: 14}}><Sq fill="cool" r={40} style={{padding: 20, flexDirection: 'row', alignItems: 'center', gap: 18}}><BubbleArt size={84} k={2} /><View style={{flex: 1}}><Txt v="h2" size={23}>{n > 1 ? `${n} bubbles are ready` : 'Your bubble is ready'}</Txt><Txt v="small" c={C.soft} style={{marginTop: 4}}>Three taps to see what is inside.</Txt></View><View style={{width: 46, height: 46, borderRadius: 46, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center'}}><Icon n="next" s={22} c={C.night} w={2.4} /></View></Sq></Press>;
}

export function WeekStrip({bare}: {bare?: boolean}) {
  const s = useApp(), mon = monday(), t = dow(), L = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const inner = <Row style={{justifyContent: 'space-between'}}>{L.map((l, i) => { const g = s.glow[ymd(addDays(mon, i))], plan = s.wd.includes(i), now = i === t;
    return <View key={i} accessible accessibilityLabel={`${l}, ${g ? (g === 'soft' ? 'soft day' : 'glowing') : plan ? 'training day' : 'rest day'}`} style={{alignItems: 'center', gap: 9}}><Txt v="tiny" size={13} c={now ? C.ink : C.faint}>{l}</Txt>
      <View style={{width: 38, height: 38, borderRadius: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: g === 'train' ? C.gold : g === 'breath' ? 'rgba(255,227,163,.2)' : g === 'soft' ? 'rgba(156,199,255,.2)' : 'transparent', borderWidth: g ? 0 : now ? 2.5 : plan ? 2 : 0, borderColor: now ? '#fff' : 'rgba(255,255,255,.2)'}}>
        {g === 'train' ? <Icon n="check" s={20} c="#4A2E00" w={2.8} /> : g === 'breath' ? <Icon n="glow" s={20} c={C.gold} /> : g === 'soft' ? <Icon n="moon" s={18} c="#9CC7FF" /> : plan ? null : <View style={{width: 5, height: 5, borderRadius: 5, backgroundColor: 'rgba(255,255,255,.24)'}} />}
      </View></View>; })}</Row>;
  return bare ? inner : <View><Head t="Your week" right={<LinkTxt t="Glow" onPress={() => openSheet(<GlowSheet />)} />} />{inner}</View>;
}

export function Drops() {
  const seen = useApp(s => s.seen);
  return <View><Head t="Coach drops" style={{paddingHorizontal: PAD}} /><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: PAD, gap: 12}}>{DROPS.map((d, i) => <Press key={i} onPress={() => go('Story', {i})} label={`${d.n}. ${d.t}`}><Sq r={34} fill={[d.bg[0], d.bg[1]]} style={{width: 138, height: 178, padding: 17, justifyContent: 'space-between', opacity: seen.includes(i) ? 0.62 : 1}}><Row style={{justifyContent: 'space-between'}}><Icon n={d.i} s={30} c="#fff" />{!seen.includes(i) && <View style={{width: 9, height: 9, borderRadius: 9, backgroundColor: '#fff'}} />}</Row><View><Txt v="tiny" c="rgba(255,255,255,.8)">{d.n}</Txt><Txt v="med" size={16} style={{lineHeight: 20, marginTop: 3}}>{d.t}</Txt></View></Sq></Press>)}</ScrollView></View>;
}

export function MonthCard() {
  const s = useApp(), d = new Date(), mk = ymd(d).slice(0, 7), n = Object.keys(s.glow).filter(k => k.startsWith(mk)).length, end = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), left = end - d.getDate(), got = s.monthly.includes(mk), canStill = n + left + (s.glow[ymd(d)] ? 0 : 1) >= MONTH_GOAL;
  return <Sq r={44} fill={['#3E6BD6', '#4A3FD0', '#2A1E5C']} style={{padding: 22, minHeight: 210, overflow: 'hidden'}}>
    <View style={{width: '62%'}}><Txt v="h2" size={27}>{monthName()} Frost</Txt><Txt v="small" size={15} c="rgba(246,242,255,.84)" style={{marginTop: 8, lineHeight: 21}}>{got ? 'Yours to keep. Buddy wears it whenever you like.' : canStill ? `Glow on ${MONTH_GOAL} days this month and Buddy keeps this aura. It leaves with ${monthName()}.` : `${n} days glowing this month. A new aura arrives on the 1st.`}</Txt></View>
    <View style={{position: 'absolute', right: -14, top: 18}}><Buddy size={156} aura="frost" mood={got ? 'proud' : 'happy'} still /></View>
    <View style={{flex: 1}} /><Row style={{gap: 12, marginTop: 20}}><View style={{flex: 1}}><Bar v={n / MONTH_GOAL} h={12} c="#CDEBFF" bg="rgba(255,255,255,.2)" /></View><Txt v="label" size={15}>{Math.min(n, MONTH_GOAL)} of {MONTH_GOAL}</Txt></Row>
  </Sq>;
}

export function BuddyCard() {
  const s = useApp(), L = levelOf(s);
  return <Press onPress={() => openSheet(<AurasSheet />)} label={`Buddy, level ${L.n}. Open auras`} scale={0.98}><Sq r={40} fill={C.panel} style={{padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16}}><Buddy size={92} mood="happy" still /><View style={{flex: 1}}><Row style={{justifyContent: 'space-between'}}><Txt v="h2" size={23}>Level {L.n}</Txt><Txt v="small" c={C.faint}>{s.auras.length} of {Object.keys(AURAS).length} auras</Txt></Row><Bar v={L.into / 500} grad style={{marginTop: 13}} /><Txt v="small" c={C.faint} style={{marginTop: 9}}>{L.left} XP to level {L.n + 1}</Txt></View></Sq></Press>;
}
export function SoftNote() {
  const n = useApp(s => s.softNote); if (!n) return null;
  return <Press onPress={() => useApp.setState({softNote: 0})} label="Dismiss"><Sq r={32} fill="rgba(156,199,255,.14)" style={{padding: 16, flexDirection: 'row', gap: 14, alignItems: 'center'}}><Icon n="moon" s={26} c="#9CC7FF" /><Txt v="small" size={15} style={{flex: 1}}>Welcome back. {n > 1 ? `${n} soft days` : 'A soft day'} kept your Glow safe while you were away.</Txt><Icon n="close" s={18} c={C.faint} /></Sq></Press>;
}
