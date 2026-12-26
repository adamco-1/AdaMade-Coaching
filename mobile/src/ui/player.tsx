import React, {useEffect, useState} from 'react';
import {View} from 'react-native';
import {C} from '../theme';
import {loop, looping} from '../lib/sound';
import {clock} from '../lib/stats';
import {Wave} from './bits';
import {Icon} from './Icon';
import {Press, Row, Sq, Txt} from './kit';

/* one quiet track at a time */
export function usePlayer(bed: 'rain' | 'waves' | 'hum', len: number) {
  const [on, set] = useState(false), [t, setT] = useState(0);
  useEffect(() => { if (!on) return; const p = Date.now() - t * 1000, i = setInterval(() => { if (looping() !== bed) { set(false); return; } const q = (Date.now() - p) / 1000; if (q >= len) { loop(null); set(false); setT(0); } else setT(q); }, 250); return () => clearInterval(i); }, [on]);
  return {on, t, len, toggle: () => { if (on) { loop(null); set(false); } else { loop(bed, 0.75); setTimeout(() => set(true), 0); } }};
}
export function PlayRow({p, title, sub, label}: {p: ReturnType<typeof usePlayer>; title: string; sub: string; label: string}) {
  return <Press label={label} onPress={p.toggle} scale={0.98} sound={null}><Sq r={36} fill={p.on ? 'night' : C.panel} style={{padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14}}>
    <View style={{width: 52, height: 52, borderRadius: 52, backgroundColor: p.on ? '#fff' : 'rgba(255,255,255,.09)', alignItems: 'center', justifyContent: 'center'}}><Icon n={p.on ? 'pause' : 'play'} s={24} c={p.on ? C.night : C.ink} /></View>
    <View style={{flex: 1}}><Txt v="h3">{title}</Txt><Txt v="small" c={C.faint}>{p.t > 0 ? `${clock(p.len - p.t)} left` : sub}</Txt></View><Row style={{paddingRight: 6}}><Wave w={40} h={28} n={8} v={p.on ? Math.max(0.09, p.t / p.len) : 0} /></Row></Sq></Press>;
}
