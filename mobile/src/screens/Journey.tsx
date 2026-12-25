import React, {useEffect, useMemo, useRef} from 'react';
import {ScrollView, View} from 'react-native';
import Animated, {useAnimatedStyle, useSharedValue, withRepeat, withTiming} from 'react-native-reanimated';
import Svg, {Path} from 'react-native-svg';
import {C, EASE_IO, PAD} from '../theme';
import {addDays, dow, kfmt, monday, win} from '../lib/stats';
import {tierOf, todayOf, useApp, weekNo} from '../lib/store';
import {Aurora} from '../ui/Aurora';
import {BubbleArt} from '../ui/bits';
import {Buddy} from '../ui/Buddy';
import {Icon} from '../ui/Icon';
import {openSheet, toast} from '../ui/fx';
import {Pop, Press, Rise, Row, Sq, Txt, useCalm, useFrame} from '../ui/kit';
import {DaySheet} from '../ui/sheets';

const PHASE = [['Foundations', 'Learn the shapes, slowly'], ['Building', 'A little more each week'], ['Strength', 'Heavier, still calm'], ['Finish strong', 'Bring it all together']];
const DN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
type Node = {k: 'week' | 'day' | 'bubble' | 'phase' | 'end'; x: number; y: number; wk?: number; d?: number; ph?: number};
export function Journey() {
  const s = useApp(), {w, h, top} = useFrame(), wk = weekNo(s), T = tierOf(s), tot = T.weeks, t = todayOf(s), ref = useRef<any>(null), cx = w / 2, A = Math.min(96, w * 0.24);
  const {nodes, H, cur} = useMemo(() => {
    const out: Node[] = []; let y = 0, a = 0; const per = tot / 4; let now = 0; const wx = (q: number) => cx + Math.sin(q) * A;
    for (let i = 1; i <= tot; i++) {
      if ((i - 1) % per === 0) { y += i === 1 ? 20 : 34; out.push({k: 'phase', x: cx, y, ph: (i - 1) / per}); y += 108; }
      if (i === wk) { now = y; for (let d = 0; d < t.plan.length; d++) { out.push({k: 'day', x: wx(a), y, d, wk: i}); a += 0.82; y += 122; } out.push({k: 'bubble', x: wx(a), y: y + 10, wk: i}); a += 0.82; y += 148; }
      else { out.push({k: 'week', x: wx(a), y, wk: i}); a += 0.82; y += 88; }
    }
    out.push({k: 'end', x: cx, y: y + 50}); return {nodes: out, H: y + 260, cur: now};
  }, [wk, tot, t.plan.length, w]);
  const cut = new Set(nodes.map((n, i) => (n.k === 'phase' ? nodes[i + 1] : null))), pts = nodes.filter(n => n.k !== 'phase'), path = (p: Node[]) => p.map((n, i) => { if (!i || cut.has(n)) return `M${n.x} ${n.y}`; const q = p[i - 1], m = (q.y + n.y) / 2; return `C${q.x} ${m} ${n.x} ${m} ${n.x} ${n.y}`; }).join('');
  const liveDay = t.doneMap.findIndex(d => !d), lit = pts.filter(n => (n.wk || 99) < wk || (n.k === 'day' && (liveDay < 0 || n.d! <= liveDay)) || (n.k === 'bubble' && liveDay < 0));
  useEffect(() => { const id = setTimeout(() => ref.current?.scrollTo({y: Math.max(0, cur + Math.max(0, liveDay < 0 ? t.plan.length : liveDay) * 122 - h * 0.34), animated: true}), 420); return () => clearTimeout(id); }, [cur, liveDay]);
  const mon = monday();
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <Aurora hue="night" h={360} dim={0.9} />
      <ScrollView ref={ref} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingTop: top + 104, paddingBottom: 60}}>
        <View style={{height: H}}>
          <Svg width={w} height={H} style={{position: 'absolute'}}><Path d={path(pts)} stroke="rgba(255,255,255,.1)" strokeWidth="12" fill="none" strokeLinecap="round" /><Path d={path(lit)} stroke={C.gold} strokeWidth="12" fill="none" strokeLinecap="round" /></Svg>
          {nodes.map((n, i) => {
            const at = (z: number) => ({position: 'absolute' as const, left: n.x - z / 2, top: n.y - z / 2, width: z, height: z});
            if (n.k === 'phase') return <View key={i} style={{position: 'absolute', left: PAD, right: PAD, top: n.y - 24, alignItems: 'center'}}><View style={{alignItems: 'center'}}><Txt v="h2" size={25}>{PHASE[n.ph!][0]}</Txt><Txt v="small" c={C.faint}>{PHASE[n.ph!][1]}</Txt></View></View>;
            if (n.k === 'end') return <View key={i} style={{position: 'absolute', left: 0, right: 0, top: n.y - 20, alignItems: 'center'}}><View style={{backgroundColor: C.bg, borderRadius: 120, padding: 10}}><Buddy size={130} mood="proud" still aura="midnight" /></View><Txt v="h2">Week {tot}, and a new you</Txt></View>;
            if (n.k === 'week') { const done = n.wk! < wk, z = done ? 58 : 50, v = done ? win(s.hist, +addDays(mon, (n.wk! - wk) * 7), +addDays(mon, (n.wk! - wk) * 7 + 7)) : null, side = n.x > cx;
              return <React.Fragment key={i}><View style={[at(z)]}><Press label={`Week ${n.wk}${done ? ', done' : ''}`} haptic="soft" onPress={() => toast(done ? (v!.n ? `Week ${n.wk}: ${v!.n} sessions, ${kfmt(v!.vol)} kg lifted.` : `Week ${n.wk}: complete.`) : `Week ${n.wk} opens in ${n.wk! - wk} ${n.wk! - wk === 1 ? 'week' : 'weeks'}.`, done ? 'check' : 'lock')} style={{width: z, height: z, borderRadius: z, backgroundColor: done ? C.gold : C.panel3, alignItems: 'center', justifyContent: 'center'}}>{done ? <Icon n="check" s={28} c="#4A2E00" w={2.8} /> : <Txt v="num" size={21} c={C.faint}>{n.wk}</Txt>}</Press></View>
                <View style={{position: 'absolute', top: n.y - 20, height: 40, justifyContent: 'center', ...(side ? {right: w - n.x + z / 2 + 14} : {left: n.x + z / 2 + 14}), pointerEvents: 'none'}}><Txt v="label" size={15} c={done ? C.soft : C.ghost}>Week {n.wk}</Txt>{done && v!.vol > 0 && <Txt v="small" c={C.faint} style={{textAlign: side ? 'right' : 'left'}}>{kfmt(v!.vol)} kg</Txt>}</View></React.Fragment>; }
            if (n.k === 'bubble') { const got = liveDay < 0; return <View key={i} style={at(104)}><Press label="Week bubble" onPress={() => toast(got ? 'This week’s bubble is yours.' : `Finish all ${t.plan.length} sessions and this bubble is yours.`, 'bubble')}><View style={{opacity: got ? 0.35 : 1}}><BubbleArt size={104} k={2} /></View></Press></View>; }
            const d = n.d!, done = t.doneMap[d], now = d === liveDay, z = now ? 92 : 74, today = s.wd[d] === dow(), side = n.x > cx;
            return <React.Fragment key={i}>{now && <Halo x={n.x} y={n.y} />}<View style={at(z)}><Press label={`${t.plan[d].name}, ${done ? 'done' : DN[s.wd[d]]}`} scale={0.9} onPress={() => openSheet(<DaySheet day={d} />, true)} style={{width: z, height: z, borderRadius: z, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? C.gold : now ? '#fff' : C.panel3}}><Icon n={done ? 'check' : t.plan[d].name.startsWith('Lower') ? 'kettlebell' : t.plan[d].name === 'Conditioning' ? 'heart' : 'dumbbell'} s={now ? 44 : 32} c={done ? '#4A2E00' : now ? C.violet : C.faint} w={done ? 2.8 : 1.8} /></Press></View>
              <View style={{position: 'absolute', top: n.y - 26, height: 52, justifyContent: 'center', ...(side ? {right: w - n.x + z / 2 + (now ? 26 : 16), left: 16, alignItems: 'flex-end'} : {left: n.x + z / 2 + (now ? 26 : 16), right: 16}), pointerEvents: 'none'}}><Txt v="h3" size={17} c={done ? C.soft : now ? C.ink : C.faint} style={{textAlign: side ? 'right' : 'left'}}>{t.plan[d].name}</Txt><Txt v="small" c={now ? C.gold : C.faint}>{done ? 'Done' : today ? 'Today' : DN[s.wd[d]]}</Txt></View></React.Fragment>;
          })}
        </View>
      </ScrollView>
      <Head wk={wk} tot={tot} />
    </View>
  );
}
function Halo({x, y}: {x: number; y: number}) { const calm = useCalm(), p = useSharedValue(0); useEffect(() => { if (!calm) p.value = withRepeat(withTiming(1, {duration: 2200, easing: EASE_IO}), -1, true); }, [calm]); const st = useAnimatedStyle(() => ({opacity: 0.16 + p.value * 0.16, transform: [{scale: 1 + p.value * 0.14}]})); return <Animated.View style={[{position: 'absolute', left: x - 62, top: y - 62, width: 124, height: 124, borderRadius: 124, backgroundColor: '#fff'}, st]} />; }
function Head({wk, tot}: {wk: number; tot: number}) {
  const {top, w} = useFrame();
  return <View style={{position: 'absolute', left: 0, right: 0, top: 0, paddingTop: top + 8, paddingHorizontal: 14, pointerEvents: 'none'}}><Sq r={36} fill="cool" style={{padding: 18, paddingHorizontal: 22}}><Row style={{justifyContent: 'space-between'}}><Txt v="h2" size={25}>Week {wk} of {tot}</Txt><Txt v="label" size={15} c={C.soft}>{Math.round(((wk - 1) / tot) * 100)}% there</Txt></Row><Row style={{gap: 4, marginTop: 12}}>{Array.from({length: tot}, (_, i) => <View key={i} style={{flex: 1, height: 6, borderRadius: 6, backgroundColor: i < wk - 1 ? '#fff' : i === wk - 1 ? C.gold : 'rgba(255,255,255,.24)'}} />)}</Row></Sq></View>;
}
