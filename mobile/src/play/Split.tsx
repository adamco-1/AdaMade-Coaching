import React from 'react';
import {C} from '../theme';
import {Icon} from '../ui/Icon';
import {Press, Row, Txt} from '../ui/kit';
import {SplitP, useSplit} from './useSplit';

/* One food. A tap logs it, and the same button then offers the way back. This is the plain version for the phone builds */
export function Split(p: SplitP) {
  const {k, plus, minus} = useSplit(p), box = {height: 56, borderRadius: 999, alignItems: 'center', justifyContent: 'center'} as const;
  return k ? <Row style={{gap: 10}}><Press onPress={plus} sound={null} haptic={null} label={`Added ${k * p.n} grams. Add another`} style={[box, {width: p.w * 0.6 - 5, backgroundColor: C.btn, flexDirection: 'row', gap: 8}]}><Icon n="check" s={20} c={C.night} w={2.4} /><Txt v="btn" size={16} c={C.night}>Added {k * p.n} g</Txt></Press><Press onPress={minus} sound={null} haptic={null} label={`Undo, ${p.t}`} style={[box, {width: p.w * 0.4 - 5, backgroundColor: C.panel3}]}><Txt v="btn" size={16}>Undo</Txt></Press></Row>
    : <Press onPress={plus} sound={null} haptic={null} label={`Add ${p.t}, ${p.n} grams`} style={[box, {width: p.w, backgroundColor: C.panel3, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 24}]}><Txt v="btn" size={16}>{p.t}</Txt><Txt v="med" c={C.soft}>+{p.n} g</Txt></Press>;
}
