import React, {useEffect, useMemo, useRef, useState} from 'react';
import {PanResponder, StyleSheet, View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withSpring} from 'react-native-reanimated';
import {C, LIGHTS, PAD, SPRING} from '../theme';
import {clock as mmss} from '../lib/stats';
import {useApp} from '../lib/store';
import {LineChart} from '../ui/bits';
import {Figure} from '../ui/Figure';
import {Icon} from '../ui/Icon';
import {Morph, Press, Row, Sq, Ticker, Txt, useCalm} from '../ui/kit';
import type {BarsP, DoneP, RestP, WeekP, WeeksP} from './types';
import {DayTile, TILE, speak} from './week';

/* The Lens screens without the glass: on iPhone and Android for now, and in a browser that cannot draw it. Same places, same words, same taps. */
function Card({d, k}: {d: DayTile; k: number}) {
  const [back, setBack] = useState(false); useEffect(() => setBack(false), [d.day]);
  return <Press onPress={() => setBack(!back)} label={back ? 'Turn the tile back' : `Look inside the tile. ${speak(d)}`} scale={0.98}><Sq r={TILE.R * k} fill={d.lit > 0.6 ? 'done' : 'todo'} style={{width: TILE.W * k, height: TILE.H * k, padding: 22 * k, justifyContent: 'space-between'}}>
    <Morph k={'t' + d.day + back} align="flex-start" style={{alignItems: 'flex-start'}}><Txt v="h2" size={26 * k}>{d.t}</Txt><Txt v="small" c={C.faint}>{back ? d.head : d.sub}</Txt></Morph>
    {back ? <Morph k={'i' + d.day} style={{flex: 1, justifyContent: 'flex-start', marginTop: 18 * k}}><View style={{gap: 12 * k}}>{d.items.map((e, i) => <Row key={i} style={{gap: 10}}><View style={{flex: 1}}><Txt v="med" size={15}>{e.n}</Txt><Txt v="small" size={12.5} c={e.best ? C.acc : C.faint}>{e.d}</Txt></View>{e.ok && <Icon n="check" s={18} c={C.acc} w={2.6} />}</Row>)}</View></Morph>
      : <><View style={{alignItems: 'center'}}>{d.items[0]?.id && d.state !== 'rest' ? <Figure id={d.items[0].id} size={190 * k} still /> : <View style={{width: 132 * k, height: 132 * k, borderRadius: 132, borderWidth: 1.5, borderColor: C.line2, alignItems: 'center', justifyContent: 'center'}}><View style={{width: 84 * k, height: 84 * k, borderRadius: 84, borderWidth: 1.5, borderColor: C.line2}} /></View>}</View>
        <Morph k={'n' + d.day} style={{alignItems: 'flex-start'}}><Row style={{alignItems: 'baseline', gap: 7}}><Txt v="num" size={44 * k}>{d.big}</Txt><Txt v="small" size={13} c={C.faint}>{d.unit}</Txt></Row><Txt size={17} c={C.hand} style={{fontFamily: 'Hand', marginTop: 4}}>{d.note}</Txt></Morph></>}</Sq></Press>;
}
/* a tile folds away to the side like a sheet of paper while the next one unfolds. A phone cannot bend a view, so here the whole card turns */
function Turn({f, w, children}: {f: number; w: number; children: React.ReactNode}) {
  const calm = useCalm(), p = useSharedValue(f), st = useAnimatedStyle(() => { const a = Math.min(1, Math.abs(p.value)), s = Math.sign(p.value); return {opacity: a > 0.98 ? 0.9 : 1, transform: [{perspective: 900}, {translateX: s * a * w}, {rotateY: `${-s * a * 58}deg`}, {scale: 1 - a * 0.22}]}; });
  useEffect(() => { p.value = calm ? f : withSpring(f, SPRING.settle); }, [f]);
  return <Animated.View style={[StyleSheet.absoluteFill, {alignItems: 'center', zIndex: f ? 0 : 1, pointerEvents: f ? 'none' : 'auto'}, st]}>{children}</Animated.View>;
}
export function PlainWeek({geo: g, days, today, day, onDay}: WeekP) {
  return <View style={{height: g.end, overflow: 'hidden'}}><View style={{position: 'absolute', left: 0, right: 0, top: g.cy - (TILE.H * g.k) / 2, height: TILE.H * g.k}}>{days.map((d, i) => Math.abs(i - day) < 2 && <Turn key={i} f={i - day} w={g.w * 0.5 + 8}><Card d={d} k={g.k} /></Turn>)}</View>
    <Row style={{position: 'absolute', left: 14, right: 14, top: g.Y - 48}}>{days.map((d, i) => { const on = i === day; return <View key={i} style={{flex: 1}}><Press onPress={() => onDay(i)} label={d.day} selected={on} sound="tick" haptic="tick" scale={0.93} style={{height: 88, alignItems: 'center', justifyContent: 'center', gap: 4}}><Txt v="small" size={13} c={C.faint}>{d.l}</Txt><View style={{width: 44, height: 44, borderRadius: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.btn : 'transparent'}}><Txt v="num" size={22} c={on ? C.night : i === today ? C.ink : C.faint}>{d.n}</Txt></View><View style={{width: 5, height: 5, borderRadius: 5, backgroundColor: d.dot ? C.acc : 'transparent'}} /></Press></View>; })}</Row></View>;
}
export function PlainRest({geo: {w, cy, RR}, clock, set}: RestP) {
  const [, t] = useState(0), left = Math.ceil(clock()), z = RR * 2, y = 1 - Math.min(1, left / 200), H = useRef(0), go = (n: number) => set(Math.max(5, Math.min(180, Math.round(n / 5) * 5))); useEffect(() => { const i = setInterval(() => t(n => n + 1), 250); return () => clearInterval(i); }, []);
  const pan = useMemo(() => PanResponder.create({onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true, onPanResponderGrant: () => { H.current = clock(); }, onPanResponderMove: (e, g) => { if (Math.abs(g.dy) > 4) go(H.current - (g.dy * 200) / z); }}), [z]);
  return <View {...pan.panHandlers} accessible accessibilityRole="adjustable" accessibilityLabel="Rest time" accessibilityValue={{text: `${left} seconds`}} accessibilityActions={[{name: 'increment'}, {name: 'decrement'}]} onAccessibilityAction={e => go(left + (e.nativeEvent.actionName === 'increment' ? 15 : -15))} style={{position: 'absolute', left: w / 2 - RR, top: cy - RR, width: z, height: z, borderRadius: z, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: C.panel2, borderWidth: 1, borderColor: C.line2}}><View style={{position: 'absolute', left: 0, right: 0, top: y * z, bottom: 0, backgroundColor: '#A2526A'}} /><Ticker t={mmss(left)} size={RR * 0.5} /></View>;
}
/* the plan crossfades into what you did */
export function PlainDone({cy, k, before, tile, go, done}: DoneP) { useEffect(() => { if (!go) return; const t = setTimeout(done, 420); return () => clearTimeout(t); }, [go]); return <View style={{position: 'absolute', left: 0, right: 0, top: cy - (TILE.H * k) / 2, alignItems: 'center'}}><Card d={go ? tile : {...before, day: 'Before'}} k={k} /></View>; }
const DOT: Record<string, string> = {t: '#FFC08E', b: '#D97E9E', s: '#9C84E6'};
export function PlainWeeks({geo: g, n, now, held, marks, rows, onWeek}: WeeksP) {
  const [on, set] = useState(now - 1), z = (g.w - PAD * 2) / g.cols;
  return <View style={{paddingHorizontal: PAD, height: g.H}}>{rows.map((r, y) => <View key={r} style={{height: g.pitch}}><Txt v="small" size={13} c={C.faint}>{r}</Txt><Row>{Array.from({length: g.cols}, (_, x) => { const i = y * g.cols + x; return i < n ? <Press key={i} onPress={() => { set(i); onWeek(i); }} label={`Week ${i + 1}, ${held[i]}`} selected={i === on} sound="tick" style={{width: z, height: 72, alignItems: 'center'}}><View style={{width: 54, height: 54, borderRadius: 54, alignItems: 'center', justifyContent: 'center', backgroundColor: i === on ? C.btn : 'transparent'}}><Txt v="num" size={24} c={i === on ? C.night : i + 1 === now ? C.ink : i + 1 < now ? C.faint : C.ghost}>{i + 1}</Txt></View>{!/^f*$/.test(marks[i]) && <Row style={{gap: 3, marginTop: 6}}>{[...marks[i]].map((k, j) => <View key={j} style={{width: 4.4, height: 4.4, borderRadius: 5, backgroundColor: DOT[k] || C.line2}} />)}</Row>}</Press> : null; })}</Row></View>)}</View>;
}
export function PlainBars({w, h, vals}: BarsP) { const light = useApp(s => s.light), v = vals.filter((q): q is number => q !== null); return <View style={{height: h, paddingHorizontal: PAD, justifyContent: 'center'}}>{v.length > 1 && <LineChart vals={v} w={w - PAD * 2} h={h - 60} colors={['#FFF0DC', LIGHTS[light].ramp[3]]} />}</View>; }
