import React from 'react';
import {View} from 'react-native';
import {C, LIGHTS, MEAN, PAD} from '../theme';
import {addDays, dow, monday} from '../lib/stats';
import {tierOf, todayOf, useApp, weekNo} from '../lib/store';
import {go} from '../nav';
import {Cloud} from '../ui/Cloud';
import {Icon} from '../ui/Icon';
import {LitScroll} from '../ui/LitScroll';
import {openSheet} from '../ui/fx';
import {Metal, Press, Rise, Row, Sq, Txt, useFrame} from '../ui/kit';
import {DAYN, DayMenu} from '../ui/sheets';

const PHASE = [['Foundations', 'Learn the shapes, slowly'], ['Building', 'A little more each week'], ['Strength', 'Heavier, still calm'], ['Finish strong', 'Bring it all together']];
const WORD = ['', 'One', 'Two', 'Three', 'Four', 'Five'];
/* Journey: the plan ahead. This week's sessions, then the road to the last week. */
export function Journey() {
  const s = useApp(), {w, h, top} = useFrame(), wk = weekNo(s), tot = tierOf(s).weeks, t = todayOf(s), open = t.plan.length - t.doneN, left = open && Math.max(1, Math.min(open, 7 - dow() - +t.doneToday)), sm = h < 740, R = LIGHTS[s.light].ramp, D = MEAN.done, z = Math.min(230, h * 0.27), mon = monday(), per = tot / 4;
  /* a day that slipped by is not a failure: that session simply stays open */
  const late = (d: number) => !t.doneMap[d] && s.wd[d] < dow(), order = t.plan.map((_, i) => i).sort((a, b) => +t.doneMap[a] - +t.doneMap[b] || +late(a) - +late(b) || s.wd[a] - s.wd[b]), cols = left ? ['#FFFFFF', R[4], R[3], '#FFFFFF', R[4], '#FFFFFF'] : ['#FFFFFF', D[3], D[4], '#FFFFFF', D[3], '#FFFFFF'];
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <LitScroll tone={left ? 'todo' : 'done'} h={h * 0.6} power={0.82} pad={{paddingTop: top + (sm ? 0 : 20), paddingBottom: 160}}>
        <View accessible accessibilityLabel={`${left} sessions to go this week`} style={{alignItems: 'center', height: z}}><Cloud shape={left ? (`n:${left}` as const) : 'ring'} size={z} n={1700} cols={cols} sway={0.4} spin={0.7} /></View>
        <View style={{paddingHorizontal: PAD, marginTop: 6}}><Metal key={left} center max={42}>{left ? 'To go this week' : 'Week *complete*'}</Metal><Rise d={160}><Txt center c={C.soft} style={{marginTop: 9}}>{left ? `${t.doneN ? `${WORD[t.doneN]} done. ` : ''}Week ${wk} of ${tot}.` : `Week ${wk} of ${tot} is behind you. Rest well.`}</Txt></Rise></View>
        <Rise d={240}><Row style={{marginTop: sm ? 20 : 28, paddingHorizontal: PAD, gap: 6}}>{DAYN.map((n, i) => { const k = s.wd.indexOf(i), today = i === dow(), done = k >= 0 && t.doneMap[k]; return <View key={n} style={{flex: 1}}><Press disabled={k < 0} onPress={() => go('Plan', {d: k})} label={`${n}. ${k < 0 ? 'Rest' : `${t.plan[k].name}${done ? ', done' : ''}`}`} scale={0.93}><View style={{height: 78, borderRadius: 99, alignItems: 'center', justifyContent: 'center', gap: 3, backgroundColor: today ? '#fff' : k < 0 ? 'transparent' : 'rgba(255,255,255,.075)', borderWidth: 1.5, borderColor: done ? C.mint : today ? '#fff' : k < 0 ? 'rgba(255,255,255,.07)' : 'transparent'}}><Txt v="tiny" size={11.5} c={today ? 'rgba(11,8,18,.6)' : C.faint}>{n[0]}</Txt><Txt v="num" size={16} c={today ? C.night : k < 0 ? C.faint : C.ink}>{addDays(mon, i).getDate()}</Txt><View style={{width: 6, height: 6, borderRadius: 6, backgroundColor: done ? (today ? '#1F9E86' : C.mint) : k >= 0 && !late(k) ? (today ? C.violet : R[3]) : 'transparent'}} /></View></Press></View>; })}</Row></Rise>
        <View style={{paddingHorizontal: PAD, gap: 10, marginTop: 16}}>{order.map((d, i) => { const p = t.plan[d], done = t.doneMap[d], today = s.wd[d] === dow(); return <Rise key={d} i={i} d={300}><Press onPress={() => go('Plan', {d})} label={`${p.name}, ${DAYN[s.wd[d]]}${done ? ', done' : ''}`} scale={0.98}>
          {done ? <Sq r={30} style={{height: 64, paddingLeft: 18, paddingRight: 16, flexDirection: 'row', alignItems: 'center', gap: 12}}><Txt v="med" c={C.soft} style={{flex: 1}}>{p.name}</Txt><Txt v="small" c={C.faint}>{DAYN[s.wd[d]].slice(0, 3)}</Txt><View style={{width: 28, height: 28, borderRadius: 28, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center'}}><Icon n="check" s={17} c={C.night} w={2.8} /></View></Sq>
            : <Sq r={36} fill={today ? 'todo' : C.panel} style={{padding: 18, paddingRight: 64}}><Txt v="cap" c={today ? '#fff' : C.faint}>{today ? 'Today' : late(d) ? 'Any time' : DAYN[s.wd[d]]}</Txt><Txt v="h2" size={today ? 25 : 20} style={{marginTop: today ? 26 : 7}}>{p.name}</Txt><Txt v="small" c={C.soft} style={{marginTop: 4}}>{p.focus}, {p.ex.length} exercises</Txt></Sq>}</Press>
          {!done && <Press onPress={() => openSheet(<DayMenu d={d} />)} label={`${p.name} options`} scale={0.9} wrap={{position: 'absolute', right: 10, top: 10}} style={{width: 48, height: 48, alignItems: 'center', justifyContent: 'center'}}><Icon n="more" s={22} c={C.soft} /></Press>}</Rise>; })}</View>
        <View style={{paddingHorizontal: PAD, marginTop: 44}}><Metal max={30} still>{`${tot} weeks`}</Metal><Txt c={C.soft} style={{marginTop: 6, marginBottom: 20}}>Four phases, {per} weeks each.</Txt>
          {PHASE.map(([n, b], i) => { const a = i * per + 1, z2 = (i + 1) * per, past = wk > z2, now = wk >= a && wk <= z2; return <Row key={n} style={{gap: 16, alignItems: 'stretch'}}><View style={{width: 20, alignItems: 'center'}}><View style={{width: 14, height: 14, borderRadius: 14, marginTop: 4, backgroundColor: past ? C.mint : now ? '#fff' : 'transparent', borderWidth: 2, borderColor: past ? C.mint : now ? '#fff' : 'rgba(255,255,255,.22)'}} />{i < 3 && <View style={{flex: 1, width: 2, borderRadius: 2, marginVertical: 5, backgroundColor: past ? C.mint : 'rgba(255,255,255,.12)'}} />}</View>
            <View style={{flex: 1, paddingBottom: i < 3 ? 26 : 0}}><Row style={{justifyContent: 'space-between'}}><Txt v="h3" c={past ? C.soft : now ? C.ink : C.faint}>{n}</Txt><Txt v="small" c={C.faint}>Weeks {a} to {z2}</Txt></Row><Txt v="small" c={C.faint} style={{marginTop: 1}}>{b}</Txt>{now && <Row style={{gap: 5, marginTop: 11}}>{Array.from({length: per}, (_, k) => <View key={k} style={{flex: 1, height: 5, borderRadius: 5, backgroundColor: a + k < wk ? '#fff' : a + k === wk ? R[3] : 'rgba(255,255,255,.14)'}} />)}</Row>}</View></Row>; })}</View>
      </LitScroll>
    </View>
  );
}
