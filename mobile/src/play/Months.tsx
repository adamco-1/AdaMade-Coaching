import React from 'react';
import {View} from 'react-native';
import {C} from '../theme';
import {Month, pageOf} from '../lib/months';
import type {Session} from '../lib/stats';
import {Morph, Press, Row, Sq, Txt} from '../ui/kit';

export type MonthsP = {w: number; M: Month[]; at: number; turn: (i: number) => void; onDay: (h: Session) => void};
/* One sheet of paper for each month. This is the plain version for the phone builds */
export function Months({w, M, at, onDay}: MonthsP) {
  const p = M[at], {cw, rh, h} = pageOf(w), bg = {t: '#F0B482', b: 'rgba(255,143,180,.24)', s: 'rgba(169,139,255,.24)', n: 'transparent', f: 'transparent'};
  return <Morph k={p.key}><Sq r={32} fill={['#2B1F34', '#221828']} style={{width: w, height: h, paddingHorizontal: 12, paddingTop: 22}}><Row style={{justifyContent: 'space-between', paddingHorizontal: 8, height: 40}}><Txt v="h1" size={28}>{p.name}{p.year ? ` ${p.year}` : ''}</Txt><Txt v="small" c={C.faint}>{p.H.length} sessions</Txt></Row><Row style={{height: 26}}>{[...'MTWTFSS'].map((l, i) => <Txt key={i} v="tiny" c={C.faint} center style={{width: cw}}>{l}</Txt>)}</Row>
    <Row style={{flexWrap: 'wrap', alignItems: 'flex-start'}}>{Array.from({length: p.lead}, (_, i) => <View key={'e' + i} style={{width: cw, height: rh}} />)}{p.days.map(d => <Press key={d.d} disabled={!d.h} onPress={() => d.h && onDay(d.h)} label={`${d.d} ${p.name}`} style={{width: cw, height: rh, alignItems: 'center', justifyContent: 'center'}}><View style={{width: rh * 0.86, height: rh * 0.86, borderRadius: rh, backgroundColor: bg[d.k], borderWidth: d.today ? 1.5 : 0, borderColor: C.btn, alignItems: 'center', justifyContent: 'center'}}><Txt v="label" size={15} c={d.k === 't' ? C.night : d.k === 'f' ? C.ghost : C.soft}>{d.d}</Txt></View></Press>)}</Row></Sq></Morph>;
}
