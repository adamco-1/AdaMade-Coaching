import React from 'react';
import {View} from 'react-native';
import {C, PAD} from '../theme';
import {EXI, LABEL} from '../lib/data';
import {dow, nfmt} from '../lib/stats';
import {suggest, todayOf, useApp} from '../lib/store';
import {back, swap} from '../nav';
import {Round} from '../ui/bits';
import {Figure} from '../ui/Figure';
import {Icon} from '../ui/Icon';
import {LitScroll} from '../ui/LitScroll';
import {openSheet} from '../ui/fx';
import {Btn, Fade, Metal, Pill, Press, Rise, Row, Sq, Txt, useFrame} from '../ui/kit';
import {PlayRow, usePlayer} from '../ui/player';
import {DAYN, ExSheet} from '../ui/sheets';

/* one session, before you start it */
export function Plan({route}: {route: {params: {d: number}}}) {
  const s = useApp(), {h, top, bottom} = useFrame(), t = todayOf(s), d = Math.min(route.params?.d ?? 0, t.plan.length - 1), p = t.plan[d], done = t.doneMap[d], today = s.wd[d] === dow(), talk = usePlayer('hum', 420);
  const start = () => { if (!s.live) s.begin(d); swap('Workout'); };
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <LitScroll tone={done ? 'done' : 'todo'} h={h * 0.6} pad={{paddingTop: top + 8, paddingHorizontal: PAD, paddingBottom: 150}}>
        <Round n="back" label="Back" onPress={back} bg="rgba(10,8,16,.36)" />
        <Txt v="cap" size={13} style={{marginTop: h < 740 ? 34 : 84}}>{done ? 'Done this week' : today ? 'Today' : DAYN[s.wd[d]]}</Txt>
        <View style={{marginTop: 10}}><Metal max={56}>{p.name.replace(/^(\S+) (.+)$/, '$1\n$2')}</Metal></View>
        <Rise d={200}><Row style={{gap: 7, marginTop: 16, flexWrap: 'wrap'}}><Pill><Txt v="label" size={14}>{s.ans.len} minutes</Txt></Pill><Pill><Txt v="label" size={14}>{LABEL.kit[s.ans.kit]}</Txt></Pill></Row></Rise>
        <Rise d={280} style={{marginTop: 26}}><PlayRow p={talk} title="Spoken walkthrough" sub="7 minutes, soft and slow" label="Play the soft spoken walkthrough" /></Rise>
        <View style={{marginTop: 14}}>{p.ex.map((e, i) => <Rise key={i} i={i} d={340}><Press onPress={() => openSheet(<ExSheet id={e.id} />, true)} label={e.n} scale={0.98}><Row style={{gap: 15, minHeight: 84}}><Sq r={17} fill={C.panel} style={{width: 70, height: 70, alignItems: 'center', justifyContent: 'center'}}><Figure id={e.id} size={60} still /></Sq><View style={{flex: 1}}><Txt v="h3">{e.n}</Txt><Txt v="small" c={C.faint} style={{marginTop: 2}}>{e.rx}{EXI[e.id].t === 'w' ? `, from ${nfmt(suggest(s, e.id, e.rx, 0, []).kg || 0)} kg` : ''}</Txt></View><Icon n="next" s={18} c={C.faint} /></Row></Press></Rise>)}</View>
      </LitScroll>
      <Fade h={140} style={{position: 'absolute', left: 0, right: 0, bottom: 0}} /><View style={{position: 'absolute', left: PAD, right: PAD, bottom: Math.max(18, bottom)}}><Btn title={s.live ? 'Return to your session' : done ? 'Do it again' : today ? 'Let’s go' : 'Train this one now'} onPress={start} /></View>
    </View>
  );
}
