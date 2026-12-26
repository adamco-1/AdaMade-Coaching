import React, {useEffect, useState} from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import {LensDone} from '../lens/Lens';
import {TILE, doneTile} from '../lens/week';
import {C, PAD, Tone} from '../theme';
import {EXI, heavy} from '../lib/data';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {Session, clock, lvl, nfmt, stats} from '../lib/stats';
import {glowCount, nextMile, useApp, weekNo} from '../lib/store';
import {home, swap} from '../nav';
import {ArcDial} from '../ui/bits';
import {Ticks} from '../ui/Dial';
import {Icon} from '../ui/Icon';
import {Light} from '../ui/Light';
import {Bar, Btn, Metal, Morph, Rise, Row, Sq, Ticker, Txt, useCalm, useFrame} from '../ui/kit';
import {fmtSet} from '../ui/sheets';

const FEEL = ['Barely there', 'Very light', 'Light', 'Comfortable', 'Steady', 'Working', 'Hard', 'Very hard', 'Near my limit', 'Everything I had'];
const HEAT: Tone[] = ['tide', 'tide', 'tide', 'moss', 'moss', 'solar', 'solar', 'ember', 'ember', 'blossom'];
/* count every set, turn today's tile into foil, ask how it felt, then show what it added up to */
export function Finish() {
  const s = useApp(), h = s.last, {w, h: H, top, bottom} = useFrame(), calm = useCalm(), [st, setSt] = useState<'count' | 'word' | 'feel' | 'sum'>('count'), [n, setN] = useState(0), [eff, setEff] = useState(6), [lit, setLit] = useState<'no' | 'go' | 'yes'>('no'), S = h ? stats(h) : null;
  useEffect(() => { if (!h || !S) { home(); return; }
    const gap = Math.min(150, 1500 / Math.max(1, S.sets)), t: any[] = []; for (let i = 1; i <= S.sets; i++) t.push(setTimeout(() => { setN(i); hx.tick(); play('tick', {rate: 0.7 + (i / S.sets) * 0.8, vol: 0.8}); }, calm ? 0 : 350 + i * gap));
    const e = calm ? 300 : 700 + S.sets * gap; t.push(setTimeout(() => { setSt('word'); hx.tap(); play('glow', {vol: 0.7}); }, e)); return () => t.forEach(clearTimeout); }, []);
  if (!h || !S) return <View style={{flex: 1, backgroundColor: C.bg}} />;
  const plan = h.day != null, z = Math.min(270, w - 90), tone: Tone = st === 'feel' ? HEAT[eff - 1] : 'done', sm = H < 740, foot = Math.max(18, bottom) + 56, y0 = top + (sm ? 12 : 34), y1 = y0 + (sm ? 84 : 104), k = Math.min((H - foot - y1 - (sm ? 30 : 56)) / TILE.H, (w * 0.8) / TILE.W, 1.2);
  /* today's tile before and after. One tap sends the wave of light over it, and the plan turns into what you really did */
  const side = plan ? `Week ${weekNo(s)}` : 'Free session', now = {l: '', n: 0, day: 'Today', ...doneTile(h, 'Today', side, h.day ?? 0)}, was = {...now, sub: `Today, ${h.ex.length} ${h.ex.length === 1 ? 'exercise' : 'exercises'}`, big: plan ? s.ans.len : String(S.sets), unit: plan ? 'minutes planned' : S.sets === 1 ? 'set' : 'sets', note: 'One tap to finish.', lit: 0.3, state: 'open' as const};
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}><Light tone={tone} h={H} from={st === 'count' ? 'bottom' : st === 'sum' ? 'top' : 'full'} power={st === 'count' ? 0.2 + (n / S.sets) * 0.8 : st === 'word' ? 0.5 : st === 'feel' ? 0.42 + eff * 0.028 : 0.72} quick={st === 'word' || st === 'feel'} />
      {st === 'count' && <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><Rise><View style={{width: z, height: z, alignItems: 'center', justifyContent: 'center'}}><View style={{position: 'absolute'}}><Ticks size={z} n={60} len={15} w={2.4} v={n / S.sets} dimmed={0.18} /></View><Ticker t={String(n)} size={92} /><Txt v="med" c={C.soft}>{n === 1 ? 'set' : 'sets'}</Txt></View></Rise><Rise d={120} style={{marginTop: 26}}><Txt v="h2" center>Every set, counted.</Txt></Rise></View>}
      {st === 'word' && <View style={StyleSheet.absoluteFill}><LensDone w={w} h={H} cy={Math.round((y1 + H - foot) / 2)} k={k} before={was} tile={now} go={lit !== 'no'} done={() => setLit('yes')} />
        <View style={{position: 'absolute', left: PAD, right: PAD, top: y0, alignItems: 'center', pointerEvents: 'none'}}><Metal key={lit === 'yes' ? 'b' : 'a'} center max={sm ? 44 : 56} kind="white">{lit !== 'yes' ? (plan && S.sets >= 8 ? 'Last set *in*' : 'Ready to *finish*') : plan && S.sets >= 8 ? 'Work *done*' : 'Still *counts*'}</Metal><Rise d={300}><Morph k={lit === 'yes' ? 1 : 0}><Txt v="med" center style={{marginTop: 4}}>{lit !== 'yes' ? 'One tap saves your work.' : S.prs.length ? `${S.prs.length} new ${S.prs.length > 1 ? 'bests' : 'best'} today.` : 'You turned up. That is the hard part.'}</Txt></Morph></Rise></View>
        <View style={{position: 'absolute', left: PAD, right: PAD, bottom: Math.max(18, bottom)}}><Rise d={calm ? 0 : 700}><Btn kind="dark" title={lit === 'yes' ? 'Next' : 'Finish session'} onPress={() => (lit === 'yes' ? setSt('feel') : lit === 'no' && setLit('go'))} style={{backgroundColor: C.night}} /></Rise></View></View>}
      {st === 'feel' && <View style={{flex: 1, paddingTop: top + (sm ? 26 : 70), paddingBottom: Math.max(18, bottom), paddingHorizontal: PAD}}><Metal center max={36} kind="white">{'How did\nit *feel?*'}</Metal><View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}><Rise d={140}><ArcDial label="Effort, 1 to 10" value={eff} onChange={setEff} size={Math.min(w - 60, H * 0.44)}><Ticker t={String(eff)} size={86} /><Morph k={eff} style={{height: 24, marginTop: 2}}><Txt v="med" size={17} center>{FEEL[eff - 1]}</Txt></Morph></ArcDial></Rise></View><Rise d={260}><Txt v="small" center c={C.soft} style={{marginBottom: 14}}>Turn the dial. It is saved with your session.</Txt><Btn title="Save" onPress={() => { s.setEffort(eff); play('log'); setSt('sum'); }} /></Rise></View>}
      {st === 'sum' && <Summary h={h} S={S} />}
    </View>
  );
}
function Summary({h, S}: {h: Session; S: ReturnType<typeof stats>}) {
  const s = useApp(), {top, bottom, h: H, w} = useFrame(), n = glowCount(s.glow), nx = nextMile(n), to = s.xp, from = to - h.xp, up = lvl(to) > lvl(from), z = (w - PAD * 2 - 10) / 2, best = S.prs.reduce((a, [id, q]) => ({...a, [id]: q}), {} as Record<string, any>);
  const T: [string, string, string][] = [['Time', clock(h.dur), 'Well spent'], ['Lifted', `${nfmt(S.vol)} kg`, S.vol ? heavy(S.vol).replace(/^About the weight of (?=\d)/, '').replace('About the weight of', 'About').replace(/^A strong start\.$/, 'A strong start') : 'Your own bodyweight'], ['Sets', String(S.sets), S.reps ? `${S.reps} controlled reps` : 'Held and breathed'], ['Effort', `${s.last?.effort || 6}/10`, FEEL[(s.last?.effort || 6) - 1]]];
  return <View style={{flex: 1}}><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingTop: top + (H < 740 ? 24 : 64), paddingHorizontal: PAD, paddingBottom: 120}}>
    <Rise><Txt v="cap">{new Date(h.t0).toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'})}</Txt></Rise><View style={{marginTop: 10}}><Metal max={50} kind="mint">{h.name.replace(/^(\S+) (.+)$/, '$1\n$2')}</Metal></View>
    <Row style={{flexWrap: 'wrap', gap: 10, marginTop: 24}}>{T.map(([k, v, b], i) => <Rise key={k} d={180 + i * 80}><Sq r={34} style={{width: z, padding: 17, minHeight: 118, justifyContent: 'space-between'}}><Txt v="small" c={C.faint}>{k}</Txt><View><Txt v="num" size={24} numberOfLines={1} adjustsFontSizeToFit>{v}</Txt><Txt v="small" size={13} c={C.soft} numberOfLines={1} style={{marginTop: 3}}>{b}</Txt></View></Sq></Rise>)}</Row>
    {S.prs.length > 0 && <Rise d={520} style={{marginTop: 10}}><Sq r={36} fill="gold" style={{padding: 18, paddingBottom: 8}}><Txt v="h2" size={18} style={{marginBottom: 6}}>New bests</Txt>{Object.keys(best).map((id, i) => <Row key={id} style={{gap: 12, minHeight: 46, borderTopWidth: i ? 1 : 0, borderColor: C.line, justifyContent: 'space-between'}}><Txt v="med" style={{flex: 1}} numberOfLines={1}>{EXI[id].n}</Txt><Txt v="num" size={17} c={C.gold}>{fmtSet(id, best[id])}</Txt></Row>)}</Sq></Rise>}
    <Rise d={600} style={{marginTop: 10}}><Sq r={36} style={{padding: 18, gap: 16}}><View><Row style={{justifyContent: 'space-between', marginBottom: 9}}><Row style={{gap: 8}}><Icon n="flame" s={20} c={C.gold} tint={0.4} /><Txt v="med">{n} {n === 1 ? 'day' : 'days'} in a row</Txt></Row><Txt v="small" c={C.faint}>New light at {nx}</Txt></Row><Bar v={n / nx} from={Math.max(0, n - 1) / nx} c={C.gold} h={6} d={900} /></View>
      <View><Row style={{justifyContent: 'space-between', marginBottom: 9}}><Txt v="med">Level {lvl(to)}</Txt><Txt v="small" c={C.faint}>+{h.xp} XP</Txt></Row><Bar v={(to % 500) / 500} from={up ? 0 : (from % 500) / 500} c={C.lilac} h={6} d={1100} /></View></Sq></Rise>
  </ScrollView><View style={{position: 'absolute', left: PAD, right: PAD, bottom: Math.max(18, bottom)}}><Rise d={760}><Btn title={s.waiting > 0 ? 'Open your new light' : 'Done'} onPress={() => (s.waiting > 0 ? swap('Reward') : home())} /></Rise></View></View>;
}
