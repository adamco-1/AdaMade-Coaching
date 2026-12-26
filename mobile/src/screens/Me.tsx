import React from 'react';
import {View} from 'react-native';
import {C, LIGHTS, LightId, PAD} from '../theme';
import {LABEL} from '../lib/data';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {parseYmd} from '../lib/stats';
import {Pack, levelOf, tierOf, useApp} from '../lib/store';
import {back, go, welcome} from '../nav';
import {Head, LinkTxt, Orb, Round, Toggle} from '../ui/bits';
import {Icon, Mark} from '../ui/Icon';
import {LitScroll} from '../ui/LitScroll';
import {openSheet, toast} from '../ui/fx';
import {Bar, Btn, Metal, Press, Rise, Row, Sq, Txt, useFrame} from '../ui/kit';
import {PlansSheet} from '../ui/sheets';

const PACKS: [Pack, string, string, string][] = [['soft', 'Felt', 'feather', C.lilac], ['glass', 'Glass', 'glass', C.aqua], ['water', 'Water', 'drop', C.sky], ['wood', 'Wood', 'wood', C.coral]];
export function Me() {
  const s = useApp(), {w, h, top} = useFrame(), L = levelOf(s), T = tierOf(s), cw = w - PAD * 2, z = (cw - 36 - 20) / 3, next = (() => { const d = new Date(); s.bill === 'weekly' ? d.setDate(d.getDate() + 7) : d.setMonth(d.getMonth() + 1); return d.toLocaleDateString('en-GB', {day: 'numeric', month: 'long'}); })();
  const since = (s.hist.length && s.hist[0].t0 < +parseYmd(s.joined) ? new Date(s.hist[0].t0) : parseYmd(s.joined)).toLocaleDateString('en-GB', {month: 'long', year: 'numeric'}), line = {borderTopWidth: 1, borderColor: C.line};
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <LitScroll tone="todo" h={h * 0.62} pad={{paddingBottom: 60, paddingHorizontal: PAD}}>
        <View style={{paddingTop: top + 8}}><Round n="back" label="Back" onPress={back} bg="rgba(12,8,19,.36)" /></View>
        <View style={{alignItems: 'center', marginTop: 4}}><Rise><Orb size={132} ramp={LIGHTS[s.light].ramp}><Txt v="num" size={54}>{(s.name || 'A')[0].toUpperCase()}</Txt></Orb></Rise><View style={{marginTop: 18}}><Metal center max={52}>{s.name || 'Friend'}</Metal></View><Rise d={160}><Txt center c={C.soft} style={{marginTop: 6}}>With AdaMade since {since}</Txt></Rise></View>
        <View style={{gap: 40, marginTop: 30}}>
          <Rise d={220}><Row style={{justifyContent: 'space-between', marginBottom: 10}}><Txt v="h3">Level {L.n}</Txt><Txt v="small" c={C.faint}>{L.left} XP to level {L.n + 1}</Txt></Row><Bar v={L.into / 500} c={C.acc} h={6} /></Rise>
          <View><Head t="Your light" right={<Txt v="small" c={C.faint}>{s.lights.length} of {Object.keys(LIGHTS).length}</Txt>} /><Sq r={36} style={{padding: 18, paddingBottom: 14}}><Row style={{flexWrap: 'wrap', gap: 10, rowGap: 16}}>{(Object.keys(LIGHTS) as LightId[]).map(k => { const A = LIGHTS[k], got = s.lights.includes(k), on = s.light === k; return <Press key={k} disabled={!got} sound={null} onPress={() => { s.set({light: k}); hx.firm(); play('glow', {vol: 0.5}); }} label={`${A.name}. ${on ? 'In use' : got ? 'Use this light' : A.how}`} selected={on} style={{width: z, alignItems: 'center'}}><View style={{width: 78, height: 78, borderRadius: 78, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: on ? C.btn : 'transparent'}}><Orb size={66} ramp={A.ramp} off={!got}>{!got && <Icon n={A.limited ? 'snow' : 'lock'} s={20} c="#FFFFFF" />}</Orb></View><Txt v="label" size={14} style={{marginTop: 7}} c={got ? C.ink : C.soft}>{A.name}</Txt><Txt v="small" size={12} c={C.faint} center style={{lineHeight: 15, minHeight: s.lights.length < Object.keys(LIGHTS).length ? 30 : 15, marginTop: 1}}>{on ? 'In use' : got ? '' : A.how}</Txt></Press>; })}</Row></Sq></View>
          <View><Head t="Your sound" /><Row style={{gap: 8}}>{PACKS.map(([k, t, i, c]) => { const on = s.pack === k; return <View key={k} style={{flex: 1}}><Press sound={null} onPress={() => { s.set({pack: k}); setTimeout(() => play('log', {pack: k}), 0); }} label={t + ' sounds'} selected={on}><Sq r={28} fill={on ? C.btn : C.panel} style={{height: 88, alignItems: 'center', justifyContent: 'center', gap: 7}}><Icon n={i} s={27} c={on ? C.night : c} /><Txt v="label" size={14} c={on ? C.night : C.soft}>{t}</Txt></Sq></Press></View>; })}</Row>
            <Sq r={36} style={{paddingHorizontal: 18, paddingVertical: 4, marginTop: 10}}>{([['Sounds', 'Best with headphones', s.soundOn, (v: boolean) => s.set({soundOn: v})], ['Haptics', 'Gentle taps you can feel', s.hapticsOn, (v: boolean) => s.set({hapticsOn: v})], ['Calmer motion', 'Fewer moving things', s.calm, (v: boolean) => s.set({calm: v})]] as [string, string, boolean, (v: boolean) => void][]).map(([a, b, v, f], i) => <Row key={a} style={[{paddingVertical: 13, justifyContent: 'space-between'}, i > 0 && line]}><View><Txt v="med">{a}</Txt><Txt v="small" size={13} c={C.faint}>{b}</Txt></View><Toggle on={v} set={f} label={a} /></Row>)}</Sq></View>
          <View><Head t="Coaching" right={<LinkTxt t="Change plan" onPress={() => openSheet(<PlansSheet />, true)} />} /><Ticket cw={cw} name={T.name} a={`$${s.bill === 'weekly' ? T.w + ' a week' : T.mo + ' a month'}`} b={s.status === 'active' ? `Next payment ${next}` : `Ends ${next}`} />
            <Press onPress={() => { const c = s.status === 'active'; s.set({status: c ? 'cancelled' : 'active'}); toast(c ? 'Cancelled. You keep access until your next payment date.' : 'Welcome back.'); }} label="Cancel membership" style={{height: 48, justifyContent: 'center', alignItems: 'center', marginTop: 4}}><Txt v="label" size={14} c={C.faint}>{s.status === 'active' ? 'Cancel membership' : 'Keep my membership'}</Txt></Press></View>
          <View style={{marginTop: -20}}><Head t="Your program" right={<LinkTxt t="Change answers" onPress={() => go('Welcome')} />} /><Sq r={36} style={{paddingHorizontal: 18, paddingVertical: 4}}>{([['Goal', 'goal'], ['Experience', 'level'], ['Kit', 'kit'], ['Days a week', 'days'], ['Session length', 'len'], ['Sleep', 'sleep']] as [string, keyof typeof s.ans][]).map(([a, k], i) => <Row key={k} style={[{height: 52, justifyContent: 'space-between'}, i > 0 && line]}><Txt c={C.soft}>{a}</Txt><Txt v="med">{LABEL[k][s.ans[k]]}</Txt></Row>)}</Sq></View>
          <View style={{gap: 9}}><Btn kind="dark" title="See the app as Sam, week 8" onPress={() => { s.startSample(); back(); toast('Sample client loaded.', 'check'); }} /><Btn kind="ghost" title="Log out" onPress={() => { hx.soft(); s.reset(); welcome(); }} /></View>
        </View>
      </LitScroll></View>
  );
}
/* the coaching plan, as a ticket with two punched holes */
function Ticket({cw, name, a, b}: {cw: number; name: string; a: string; b: string}) {
  const hole = {position: 'absolute' as const, top: 88, width: 22, height: 22, borderRadius: 22, backgroundColor: C.bg};
  return <Sq r={36} fill={['#FFF1E4', '#FFD0B0', '#FF9FB8']} stroke="transparent" style={{height: 156, padding: 20, justifyContent: 'space-between', overflow: 'hidden'}}><Row style={{justifyContent: 'space-between', alignItems: 'flex-start'}}><View style={{flex: 1, paddingRight: 12}}><Metal kind="dark" max={24} width={cw - 110} still lh={1.06}>{name.length > 16 ? name.replace(/^(.{6,}?\S*) (.+)$/, '$1\n$2') : name}</Metal></View><View style={{width: 40, height: 40, borderRadius: 40, backgroundColor: C.night, alignItems: 'center', justifyContent: 'center'}}><Mark s={34} /></View></Row>
    <View style={[hole, {left: -11}]} /><View style={[hole, {right: -11}]} /><View style={{position: 'absolute', left: 20, right: 20, top: 98, borderTopWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(26,16,32,.22)'}} />
    <Row style={{justifyContent: 'space-between'}}><Txt v="med" c={C.night}>{a}</Txt><Txt v="small" c="rgba(26,16,32,.66)">{b}</Txt></Row></Sq>;
}
