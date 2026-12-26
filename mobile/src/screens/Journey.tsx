import React, {useMemo, useState} from 'react';
import {View} from 'react-native';
import {LensWeeks} from '../lens/Lens';
import {C, LIGHTS, MEAN, PAD} from '../theme';
import {Session, addDays, dow, nfmt, stats, ymd} from '../lib/stats';
import {tierOf, todayOf, useApp, weekNo, weekOne} from '../lib/store';
import {go} from '../nav';
import {Cloud} from '../ui/Cloud';
import {Icon} from '../ui/Icon';
import {LitScroll} from '../ui/LitScroll';
import {Hand} from '../ui/bits';
import {openSheet} from '../ui/fx';
import {Metal, Morph, Press, Rise, Row, Sq, Txt, useFrame} from '../ui/kit';
import {Behind, Day, Days, Legend} from '../ui/past';
import {DAYN, DayMenu, NoteSheet, noteOf} from '../ui/sheets';

const PHASE = [['Foundations', 'Learn the shapes, slowly'], ['Building', 'A little more each week'], ['Strength', 'Heavier, still calm'], ['Finish strong', 'Bring it all together']];
const WORD = ['', 'One', 'Two', 'Three', 'Four', 'Five'];
/* Journey: the whole road. This week's sessions and today's note, every week of the program with its days, then what you have finished. */
export function Journey() {
  const s = useApp(), {w, h, top} = useFrame(), wk = weekNo(s), tot = tierOf(s).weeks, t = todayOf(s), open = t.plan.length - t.doneN, left = open && Math.max(1, Math.min(open, 7 - dow() - +t.doneToday)), sm = h < 740, R = LIGHTS[s.light].ramp, D = MEAN.done, z = Math.min(230, h * 0.27);
  /* a day that slipped by is not a failure: that session simply stays open */
  const late = (d: number) => !t.doneMap[d] && s.wd[d] < dow(), order = t.plan.map((_, i) => i).sort((a, b) => +t.doneMap[a] - +t.doneMap[b] || +late(a) - +late(b) || s.wd[a] - s.wd[b]), cols = left ? ['#FFF6EE', R[4], R[3], '#FFF6EE', R[4], '#FFF6EE'] : ['#FFF6EE', D[3], D[4], '#FFF6EE', D[3], '#FFF6EE'];
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <LitScroll tone={left ? 'todo' : 'done'} h={h * 0.6} power={0.82} pad={{paddingTop: top + (sm ? 0 : 20), paddingBottom: 160}}>
        <View accessible accessibilityLabel={`${left} sessions to go this week`} style={{alignItems: 'center', height: z}}><Cloud shape={left ? (`n:${left}` as const) : 'ring'} size={z} n={1700} cols={cols} sway={0.4} spin={0.7} /></View>
        <View style={{paddingHorizontal: PAD, marginTop: 6}}><Metal key={left} center max={42}>{left ? 'To go this week' : 'Week *complete*'}</Metal><Rise d={160}><Txt center c={C.soft} style={{marginTop: 9}}>{left ? `${t.doneN ? `${WORD[t.doneN]} done. ` : ''}Week ${wk} of ${tot}.` : `Week ${wk} of ${tot} is behind you. Rest well.`}</Txt></Rise></View>
        <View style={{paddingHorizontal: PAD, gap: 10, marginTop: sm ? 20 : 28}}>{order.map((d, i) => { const p = t.plan[d], done = t.doneMap[d], today = s.wd[d] === dow(); return <Rise key={d} i={i} d={300}><Press onPress={() => go('Plan', {d})} label={`${p.name}, ${DAYN[s.wd[d]]}${done ? ', done' : ''}`} scale={0.98}>
          {done ? <Sq r={30} style={{height: 64, paddingLeft: 18, paddingRight: 16, flexDirection: 'row', alignItems: 'center', gap: 12}}><Txt v="med" c={C.soft} style={{flex: 1}}>{p.name}</Txt><Txt v="small" c={C.faint}>{DAYN[s.wd[d]].slice(0, 3)}</Txt><View style={{width: 28, height: 28, borderRadius: 28, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center'}}><Icon n="check" s={17} c={C.night} w={2.8} /></View></Sq>
            : <Sq r={36} fill={today ? 'todo' : C.panel} style={{padding: 18, paddingRight: 64}}><Txt v="cap" c={today ? C.ink : C.faint}>{today ? 'Today' : late(d) ? 'Any time' : DAYN[s.wd[d]]}</Txt><Txt v="h2" size={today ? 25 : 20} style={{marginTop: today ? 26 : 7}}>{p.name}</Txt><Txt v="small" c={C.soft} style={{marginTop: 4}}>{p.focus}, {p.ex.length} exercises</Txt></Sq>}</Press>
          {!done && <Press onPress={() => openSheet(<DayMenu d={d} />)} label={`${p.name} options`} scale={0.9} wrap={{position: 'absolute', right: 10, top: 10}} style={{width: 48, height: 48, alignItems: 'center', justifyContent: 'center'}}><Icon n="more" s={22} c={C.soft} /></Press>}</Rise>; })}</View>
        <View style={{paddingHorizontal: PAD, marginTop: 10}}><Rise d={300 + order.length * 65}><Press label={`Today's note. ${noteOf().t}`} onPress={() => openSheet(<NoteSheet />)} scale={0.98}><Sq r={36} style={{padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14}}><View style={{flex: 1}}><Txt v="cap" c={C.faint}>Today’s note</Txt><Hand t={noteOf().t} style={{marginTop: 6}} /></View><Icon n="next" s={18} c={C.faint} /></Sq></Press></Rise></View>
        <Weeks wk={wk} tot={tot} />
        <View style={{paddingHorizontal: PAD, marginTop: 44}}><Behind /></View>
      </LitScroll>
    </View>
  );
}
/* every week of the program on one page, a row for each phase, a dot for each day. The glass shows what a week held, and its seven days open below */
function Weeks({wk, tot}: {wk: number; tot: number}) {
  const s = useApp(), {w, h} = useFrame(), per = tot / 4, [at, setAt] = useState(wk - 1), n = todayOf(s).plan.length, now = ymd(new Date());
  const W = useMemo(() => { const by = new Map<string, Session[]>(), first = weekOne(s); for (const h of s.hist) { const k = ymd(h.t0); by.set(k, [...(by.get(k) || []), h]); }
    return Array.from({length: tot}, (_, i) => { const days = Array.from({length: 7}, (_, j): Day => { const date = addDays(first, i * 7 + j), key = ymd(date), H = by.get(key), g = s.glow[key]; return {key, date, today: key === now, h: H?.[H.length - 1], k: H ? 't' : g === 'breath' ? 'b' : g === 'soft' ? 's' : key > now ? 'f' : 'n'}; }), H = days.flatMap(d => by.get(d.key) || []); return {days, n: H.length, kg: H.reduce((q, h) => q + stats(h).vol, 0)}; }); }, [s.hist, s.glow, s.joined, tot, now]);
  const pitch = h < 740 ? 90 : 108, g = {w, cols: per, pitch, y0: 74, H: 74 + pitch * 3 + 62}, ph = PHASE[(at / per) | 0], me = W[at], held = W.map((q, i) => (i + 1 > wk ? 'to come' : i + 1 === wk ? 'now' : q.n ? `${q.n} of ${Math.max(n, q.n)}` : 'rest')), a = me.days[0].date, b = me.days[6].date, mo = (d: Date) => d.toLocaleDateString('en-GB', {month: 'long'}), span = `${a.getDate()}${a.getMonth() === b.getMonth() ? '' : ' ' + mo(a)} to ${b.getDate()} ${mo(b)}`;
  const say = at + 1 > wk ? `${ph[1]}.` : me.n ? `${me.n} ${me.n === 1 ? 'session' : 'sessions'}${me.kg ? `, ${nfmt(Math.round(me.kg))} kg lifted` : ''}.` : at + 1 === wk ? 'This week is still open.' : 'A quiet week. It counts too.';
  return <View style={{marginTop: 44}}><View style={{paddingHorizontal: PAD, zIndex: 1}}><Metal max={30} still>{`${tot} weeks`}</Metal><Txt c={C.soft} style={{marginTop: 6}}>Four phases, {per} weeks each. Move the glass to look inside a week.</Txt></View>
    <View style={{marginTop: 16}}><LensWeeks geo={g} n={tot} now={wk} held={held} marks={W.map(q => q.days.map(d => d.k).join(''))} rows={PHASE.map(q => q[0])} onWeek={setAt} /></View>
    <View style={{paddingHorizontal: PAD, zIndex: 1, marginTop: 4}}><Sq r={36} style={{padding: 18}}>
      <Morph k={at} align="flex-start"><Row style={{justifyContent: 'space-between', alignItems: 'baseline'}}><Txt v="h3">Week {at + 1}, {ph[0].toLowerCase()}</Txt><Txt v="small" c={C.faint}>{at + 1 === wk ? 'This week' : ''}</Txt></Row><Txt v="small" c={C.faint} style={{marginTop: 2}}>{span}</Txt></Morph>
      <View style={{marginTop: 16}}><Days days={me.days} w={w - PAD * 2 - 36} /></View>
      <Morph k={at + say} style={{marginTop: 14}}><Txt v="small" center c={C.soft}>{say}{me.n ? ' Tap a day to see it.' : ''}</Txt></Morph></Sq>
      <View style={{marginTop: 14}}><Legend /></View></View></View>;
}
