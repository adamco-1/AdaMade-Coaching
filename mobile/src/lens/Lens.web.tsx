import React, {useEffect, useRef, useState} from 'react';
import {clock as mmss} from '../lib/stats';
import {useApp} from '../lib/store';
import {useCalm} from '../ui/kit';
import {PlainBars, PlainDone, PlainRest, PlainWeek, PlainWeeks} from './Plain';
import {bars, rest, reward, week, weeks} from './scenes';
import type {BarsP, DoneP, RestP, WeekP, WeeksP} from './types';

type Scene = {end: () => void};
/* starts a scene in a box, and starts it once more if the phone took the drawing memory back. After that the plain version comes */
function useScene<S extends Scene>(make: (el: HTMLElement, o: {calm: boolean; light: any; lost: () => void}) => S | null, deps: unknown[], ready?: (s: S) => void) {
  const box = useRef<HTMLDivElement>(null), cur = useRef<S | null>(null), calm = useCalm(), light = useApp(s => s.light), [n, setN] = useState(0), bad = n > 2;
  useEffect(() => { if (bad || !box.current) return; const s = make(box.current, {calm, light, lost: () => setN(k => k + 1)}); if (!s) { setN(9); return; } cur.current = s; ready?.(s); return () => { cur.current = null; s.end(); }; }, [calm, light, n, ...deps]);
  return {box, cur, bad};
}
const fill: React.CSSProperties = {position: 'absolute', inset: 0, overflow: 'hidden', userSelect: 'none'}, block: React.CSSProperties = {position: 'relative', width: '100%', zIndex: 0, userSelect: 'none'};
export function LensWeek(p: WeekP) {
  const P = useRef(p); P.current = p; const g = p.geo, key = JSON.stringify([p.days, p.today]), S = useScene((el, o) => { const s = week(el, P.current.geo, {...o, day: P.current.day, onDay: i => P.current.onDay(i)}), d = P.current.deck; if (s && d) { d.current = s; const end = s.end; s.end = () => { d.current = null; end(); }; } return s; }, [g.w, g.k, g.Y], s => s.data(P.current.days, P.current.today)), first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } S.cur.current?.data(P.current.days, P.current.today); }, [key]);
  return S.bad ? <div data-lens="week"><PlainWeek {...p} /></div> : <div ref={S.box} data-lens="week" style={{...block, height: g.end}} />;
}
export function LensRest(p: RestP) {
  const P = useRef(p); P.current = p; const S = useScene((el, o) => rest(el, P.current.geo, {...o, clock: () => P.current.clock(), breath: () => P.current.breath(), hold: () => P.current.hold(), set: s => P.current.set(s), fmt: mmss}), [p.geo.w, p.geo.h, p.geo.cy]);
  return S.bad ? <PlainRest {...p} /> : <div ref={S.box} data-lens="rest" style={fill} />;
}
export function LensDone(p: DoneP) {
  const P = useRef(p); P.current = p; const S = useScene((el, o) => reward(el, p.w, p.h, p.cy, p.k, p.before, p.tile, {...o, done: () => P.current.done()}), [p.w, p.h], s => P.current.go && s.go()); useEffect(() => { if (p.go) S.cur.current?.go(); }, [p.go]);
  return S.bad ? <PlainDone {...p} /> : <div ref={S.box} data-lens="done" style={fill} />;
}
export function LensWeeks(p: WeeksP) {
  const P = useRef(p); P.current = p; const S = useScene((el, o) => weeks(el, P.current.geo, {...o, ...P.current, onWeek: i => P.current.onWeek(i)}), [p.geo.w, p.geo.H, p.n, p.now, p.held.join(), p.marks.join()]);
  return S.bad ? <PlainWeeks {...p} /> : <div ref={S.box} data-lens="weeks" style={{...block, height: p.geo.H}} />;
}
export function LensBars(p: BarsP) {
  const P = useRef(p); P.current = p; const S = useScene((el, o) => bars(el, p.w, p.h, {...o, vals: P.current.vals, names: P.current.names, onPick: i => P.current.onPick(i)}), [p.w, p.h, p.vals.join()]);
  return S.bad ? <PlainBars {...p} /> : <div ref={S.box} data-lens="bars" style={{...block, height: p.h}} />;
}
