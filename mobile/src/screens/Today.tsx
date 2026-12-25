import React, {useEffect, useRef, useState} from 'react';
import {Pressable, ScrollView, View} from 'react-native';
import {C, PAD} from '../theme';
import {DROPS, EXI} from '../lib/data';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {dow, kfmt, score} from '../lib/stats';
import {State, littleOf, todayOf, useApp} from '../lib/store';
import {go} from '../nav';
import {Aurora, Hue} from '../ui/Aurora';
import {Buddy, Mood} from '../ui/Buddy';
import {Ring, Ticks} from '../ui/Dial';
import {Figure} from '../ui/Figure';
import {Icon} from '../ui/Icon';
import {openSheet, spark} from '../ui/fx';
import {Btn, Count, GradTxt, Press, Rise, Row, Sq, Txt, WEB, useFrame} from '../ui/kit';
import {BubbleCard, BuddyCard, Drops, LITTLE, LittleThings, MonthCard, SoftNote, TopBar, WeekStrip} from '../ui/sections';
import {DaySheet} from '../ui/sheets';

/* what today asks of you, in one line and one button */
function plan(s: State) {
  const t = todayOf(s), d = t.todayIdx >= 0 && !t.doneMap[t.todayIdx] ? t.todayIdx : t.next, p = t.plan[d], h = new Date().getHours(), l = littleOf(s);
  if (s.live) return {hue: 'violet' as Hue, mood: 'calm' as Mood, a: `Ready, ${s.name}?`, b: 'Pick it back up.', sub: 'Your session is right where you left it.', cta: 'Return to session', act: () => go('Workout'), t, d};
  if (t.doneToday) return {hue: 'peach' as Hue, mood: 'proud' as Mood, a: `Lovely work, ${s.name}.`, b: 'Rest well.', sub: l.breathe ? 'Your body is building now. Nothing left to do.' : 'Three slow breaths to bring you down gently.', cta: l.breathe ? 'Wind down' : 'Breathe with Buddy', act: () => go('Breathe', {from: 'today'}), t, d};
  if (t.rest) return {hue: (h > 18 ? 'night' : 'aqua') as Hue, mood: (h > 20 ? 'sleepy' : 'calm') as Mood, a: `Rest day, ${s.name}.`, b: 'Just breathe.', sub: l.breathe ? `Your Glow is safe. ${p.name} is next.` : 'Three breaths keep your Glow alive.', cta: l.breathe ? `Look at ${p.name}` : 'Breathe with Buddy', act: () => (l.breathe ? openSheet(<DaySheet day={d} />, true) : go('Breathe', {from: 'today'})), t, d};
  return {hue: 'violet' as Hue, mood: 'calm' as Mood, a: `Breathe in, ${s.name}.`, b: 'Let’s train.', sub: `${p.name}, ${s.ans.len} minutes, ${p.ex.length} exercises`, cta: 'Start session', act: () => { s.begin(d); go('Workout'); }, t, d};
}
const SAYS = ['That tickles.', 'I am right here.', 'Slow is strong.', 'You came back. Good.', 'In for four, out for six.', 'One set at a time.'];

export function Today() {
  const s = useApp(), {top} = useFrame(), P = plan(s);
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 170}}>
        <Aurora hue={P.hue} h={s.home === 'path' ? 330 : 480} />
        <View style={{paddingTop: top + 8}}><TopBar title={s.home === 'path' ? 'Today' : undefined} glow /></View>
        {s.home === 'orb' ? <Orb P={P} /> : s.home === 'path' ? <PathHome P={P} /> : <Score P={P} />}
        <View style={{gap: 52, marginTop: 52}}>
          {s.softNote > 0 && <View style={{paddingHorizontal: PAD}}><SoftNote /></View>}
          {s.home !== 'path' ? <View style={{paddingHorizontal: PAD}}><LittleThings /></View> : s.bubbles > 0 ? <View style={{paddingHorizontal: PAD}}><BubbleCard /></View> : null}
          <View style={{paddingHorizontal: PAD}}><WeekStrip /></View>
          <Drops />
          <View style={{paddingHorizontal: PAD, gap: 14}}><MonthCard /><BuddyCard /></View>
        </View>
      </ScrollView>
    </View>
  );
}
type PP = {P: ReturnType<typeof plan>};

/* ---------- layout 1: the orb ---------- */
function Orb({P}: PP) {
  const s = useApp(), {w, h} = useFrame(), n = LITTLE(s).filter(q => q.on).length, [say, setSay] = useState<string | null>(null), [mood, setMood] = useState<Mood>(P.mood), k = useRef(0), t = useRef<any>(0), held = useRef(false);
  const ring = Math.min(w - 70, h * 0.375, 320), bud = ring * 0.7;
  useEffect(() => setMood(P.mood), [P.mood]);
  const poke = () => { if (held.current) { held.current = false; return; } hx.soft(); play('pop' + ((k.current % 2) + 1) as 'pop1'); setMood('happy'); setSay(SAYS[k.current++ % SAYS.length]); spark(w / 2, 160 + ring / 2, 10, ring * 0.62); clearTimeout(t.current); t.current = setTimeout(() => { setSay(null); setMood(P.mood); }, 2200); };
  return (
    <View style={{alignItems: 'center'}}>
      <View style={{width: ring, height: ring, marginTop: h > 760 ? 22 : 6, alignItems: 'center', justifyContent: 'center'}}>
        <View style={{position: 'absolute'}}><Ticks size={ring} v={n / 3} len={13} n={84} d={300} dimmed={0.26} /></View>
        <Pressable accessibilityRole="button" accessibilityLabel="Buddy. Tap to say hello, hold to breathe" onPress={poke} delayLongPress={320} onLongPress={() => { held.current = true; hx.firm(); go('Breathe', {from: 'today'}); }} style={WEB ? ({userSelect: 'none', WebkitTouchCallout: 'none', outlineStyle: 'none'} as any) : undefined}><Buddy size={bud} mood={mood} /></Pressable>
        {say && <Rise y={8} style={{position: 'absolute', top: -4}}><View style={{backgroundColor: '#fff', paddingHorizontal: 18, paddingVertical: 11, borderRadius: 999}}><Txt v="label" size={15} c={C.night}>{say}</Txt></View></Rise>}
      </View>
      <View style={{paddingHorizontal: PAD, alignSelf: 'stretch', marginTop: h > 760 ? 20 : 8}}>
        <Txt v="hero" size={h > 700 ? 40 : 34} center accessibilityRole="header">{P.a}</Txt><GradTxt size={h > 700 ? 40 : 34} style={{textAlign: 'center'}}>{P.b}</GradTxt>
        <Txt center c={C.soft} style={{marginTop: 12}}>{P.sub}</Txt>
        <Btn title={P.cta} onPress={P.act} style={{marginTop: 24}} />
      </View>
    </View>
  );
}

/* ---------- layout 2: the day as a path ---------- */
function PathHome({P}: PP) {
  const s = useApp(), {w} = useFrame(), it = LITTLE(s), next = it.findIndex(q => !q.on);
  return (
    <View style={{paddingHorizontal: PAD, marginTop: 14}}>
      <Txt c={C.soft} size={17}>{P.a} {P.b}</Txt>
      <View style={{marginTop: 26}}>{it.map((q, i) => { const now = i === next, big = q.k === 'move' && now && !P.t.rest, ex = P.t.plan[P.d].ex[0];
        return <View key={q.k} style={{flexDirection: 'row', gap: 18}}>
          <View style={{alignItems: 'center', width: 58}}><View style={{width: 58, height: 58, borderRadius: 58, alignItems: 'center', justifyContent: 'center', backgroundColor: q.on ? C.gold : now ? '#fff' : 'rgba(255,255,255,.1)'}}><Icon n={q.on ? 'check' : q.icon} s={28} c={q.on ? '#4A2E00' : now ? C.night : C.faint} w={q.on ? 2.8 : 2} /></View>{i < 2 && <View style={{flex: 1, width: 5, borderRadius: 5, minHeight: 34, marginVertical: 8, backgroundColor: q.on ? C.gold : 'rgba(255,255,255,.1)'}} />}</View>
          <View style={{flex: 1, paddingBottom: 34}}>
            {now ? <Press onPress={q.act} label={q.t} scale={0.98}><Sq r={44} fill={big ? 'cool' : C.panel} style={{padding: 22}}>{big && <View style={{position: 'absolute', right: 0, top: 0}}><Figure id={ex.id} size={130} /></View>}<Txt v="label" size={15} c={C.soft}>{i === 0 ? 'Start here' : 'Up next'}</Txt><Txt v="h2" style={{marginTop: big ? 62 : 4, maxWidth: 200}}>{q.t}</Txt><Txt c={C.soft} style={{marginTop: 4}}>{q.b}</Txt><View style={{height: 52, borderRadius: 999, backgroundColor: '#fff', marginTop: 20, alignItems: 'center', justifyContent: 'center'}}><Txt v="btn" c={C.night}>{q.k === 'drop' ? 'Read it' : q.k === 'breathe' ? 'Breathe' : P.t.rest ? 'Done' : 'See the session'}</Txt></View></Sq></Press>
              : <Press onPress={q.on ? undefined : q.act} label={q.t}><View style={{minHeight: 58, justifyContent: 'center'}}><Txt v="h3" c={q.on ? C.faint : C.soft}>{q.t}</Txt><Txt v="small" c={C.faint}>{q.on ? 'Done for today' : q.b}</Txt></View></Press>}
          </View></View>; })}</View>
    </View>
  );
}

/* ---------- layout 3: the score ---------- */
function Score({P}: PP) {
  const s = useApp(), {w} = useFrame(), S = score(s.hist, s.ans), pv = score(s.hist, s.ans, 1), d = S.s - pv.s, size = Math.min(w - 110, 270);
  return (
    <View style={{alignItems: 'center', paddingHorizontal: PAD}}>
      <View style={{marginTop: 18}}><Ring size={size} v={S.s / 100} sw={18} sweep={270} colors={['#fff', '#FFE1F0', C.peach]} track="rgba(255,255,255,.18)"><Count to={S.s} size={92} style={{marginTop: 4}} /><Txt v="label" size={15} c={C.soft} style={{marginTop: -4}}>Training score</Txt></Ring></View>
      <Txt v="h2" center style={{marginTop: 2}}>{d > 0 ? `Up ${d} on last week.` : S.s >= 70 ? 'A strong, steady rhythm.' : 'Every session lifts this.'}</Txt>
      <Txt center c={C.soft} style={{marginTop: 8}}>{P.sub}</Txt>
      <Row style={{gap: 12, marginTop: 24, alignSelf: 'stretch'}}>{([['Sessions', `${S.w.n}/${S.target}`, S.sessions, C.lilac], ['Volume', kfmt(S.w.vol), S.volume, C.aqua], ['Records', String(S.w.prs), S.records, C.gold]] as const).map(([k, v, u, c]) => <Sq key={k} r={34} fill={C.panel} style={{flex: 1, alignItems: 'center', paddingVertical: 17}}><Ring size={68} v={u} sw={7} colors={[c]} d={300}><Txt v="num" size={19}>{v}</Txt></Ring><Txt v="small" c={C.soft} style={{marginTop: 9}}>{k}</Txt></Sq>)}</Row>
      <Btn title={P.cta} onPress={P.act} style={{marginTop: 18, alignSelf: 'stretch'}} />
    </View>
  );
}
