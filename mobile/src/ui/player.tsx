import React, {useEffect, useRef, useState} from 'react';
import {View} from 'react-native';
import {C} from '../theme';
import {loop, looping} from '../lib/sound';
import {clock} from '../lib/stats';
import {Thread} from '../play/Thread';
import {Icon} from './Icon';
import {Press, Sq, Txt} from './kit';

/* one quiet track at a time */
export function usePlayer(bed: 'rain' | 'waves' | 'hum', len: number) {
  const [on, set] = useState(false), [t, setT] = useState(0), t0 = useRef(0) /* when the sound would have started, if it had never stopped */;
  useEffect(() => { if (!on) return; t0.current = Date.now() - t * 1000; const i = setInterval(() => { if (looping() !== bed) { set(false); return; } const q = (Date.now() - t0.current) / 1000; if (q >= len) { loop(null); set(false); setT(0); } else setT(q); }, 250); return () => clearInterval(i); }, [on]);
  return {on, t, len, seek: (v: number) => { t0.current = Date.now() - v * 1000; setT(v); }, toggle: () => { if (on) { loop(null); set(false); } else { loop(bed, 0.75); setTimeout(() => set(true), 0); } }};
}
export function PlayRow({p, title, sub, label}: {p: ReturnType<typeof usePlayer>; title: string; sub: string; label: string}) {
  const [w, setW] = useState(0);
  return <Sq r={36} fill={p.on ? 'night' : C.panel} style={{padding: 14, paddingBottom: 4}}>
    <Press label={label} onPress={p.toggle} scale={0.98} sound={null} style={{flexDirection: 'row', alignItems: 'center', gap: 14}}><View style={{width: 52, height: 52, borderRadius: 52, backgroundColor: p.on ? C.btn : 'rgba(255,232,224,.09)', alignItems: 'center', justifyContent: 'center'}}><Icon n={p.on ? 'pause' : 'play'} s={24} c={p.on ? C.night : C.ink} /></View>
      <View style={{flex: 1}}><Txt v="h3">{title}</Txt><Txt v="small" c={C.faint}>{p.t > 0 ? `${clock(p.len - p.t)} left` : sub}</Txt></View></Press>
    <View onLayout={e => setW(Math.round(e.nativeEvent.layout.width) - 12)} style={{paddingHorizontal: 6, minHeight: 64}}>{w > 0 && <Thread w={w} on={p.on} t={p.t} len={p.len} seek={p.seek} />}</View></Sq>;
}
