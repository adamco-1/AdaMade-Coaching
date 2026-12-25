import React from 'react';
import {ScrollView, View} from 'react-native';
import {AURAS, C, PAD} from '../theme';
import {LABEL} from '../lib/data';
import {hx} from '../lib/haptics';
import {play} from '../lib/sound';
import {parseYmd, stats} from '../lib/stats';
import {HomeKind, Pack, levelOf, tierOf, useApp, weekNo} from '../lib/store';
import {back, welcome} from '../nav';
import {Aurora} from '../ui/Aurora';
import {Head, LinkTxt, Round, Toggle} from '../ui/bits';
import {Buddy} from '../ui/Buddy';
import {Ring} from '../ui/Dial';
import {Icon} from '../ui/Icon';
import {openSheet, toast} from '../ui/fx';
import {Btn, Press, Row, Sq, Tile, Txt, useFrame} from '../ui/kit';
import {BuddyCard} from '../ui/sections';
import {PlansSheet} from '../ui/sheets';

const HOMES: [HomeKind, string, string][] = [['orb', 'Orb', 'Calm focus'], ['path', 'Path', 'Step by step'], ['score', 'Score', 'Numbers first']];
const PACKS: [Pack, string, string, string][] = [['soft', 'Felt', 'feather', C.lilac], ['glass', 'Glass', 'glass', C.aqua], ['water', 'Water', 'drop', '#9CC7FF'], ['wood', 'Wood', 'wood', C.coral]];
/* a small drawing of each home layout */
function Mini({k, on}: {k: HomeKind; on: boolean}) {
  const a = on ? '#fff' : 'rgba(255,255,255,.5)', b = 'rgba(255,255,255,.24)', bar = (w: any, h: number, c = b) => <View style={{width: w, height: h, borderRadius: h, backgroundColor: c}} />;
  return <View style={{height: 118, alignItems: 'center', justifyContent: 'center', gap: 7}}>{k === 'orb' ? <><View style={{width: 52, height: 52, borderRadius: 52, borderWidth: 3, borderColor: b, alignItems: 'center', justifyContent: 'center'}}><View style={{width: 34, height: 34, borderRadius: 34, backgroundColor: a}} /></View>{bar(52, 7)}{bar(66, 14, a)}</> : k === 'path' ? <View style={{gap: 6, width: 72}}>{[0, 1, 2].map(i => <Row key={i} style={{gap: 7}}><View style={{width: 20, height: 20, borderRadius: 20, backgroundColor: i ? b : a}} />{bar(i ? 34 : 44, i ? 8 : 24, i ? b : a)}</Row>)}</View> : <><View style={{width: 56, height: 56, borderRadius: 56, borderWidth: 6, borderColor: a}} /><Row style={{gap: 6}}>{[0, 1, 2].map(i => <View key={i} style={{width: 18, height: 18, borderRadius: 18, borderWidth: 3, borderColor: b}} />)}</Row></>}</View>;
}
export function Me() {
  const s = useApp(), {w, top} = useFrame(), L = levelOf(s), T = tierOf(s), cw = w - PAD * 2, next = (() => { const d = new Date(); s.bill === 'weekly' ? d.setDate(d.getDate() + 7) : d.setMonth(d.getMonth() + 1); return d.toLocaleDateString('en-GB', {day: 'numeric', month: 'long'}); })();
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 80}}>
      <Aurora hue="violet" h={420} />
      <Row style={{paddingTop: top + 8, paddingHorizontal: PAD, justifyContent: 'space-between'}}><Round n="back" label="Back" onPress={back} /><View style={{width: 46}} /></Row>
      <View style={{alignItems: 'center', marginTop: 8}}><Ring size={196} v={L.into / 500} sw={10} colors={['#fff', '#FFE1F0']} track="rgba(255,255,255,.2)"><Buddy size={140} mood="happy" /></Ring><Txt v="hero" size={38} style={{marginTop: 14}}>{s.name}</Txt><Txt c={C.soft}>Level {L.n}, week {weekNo(s)} of {T.weeks}</Txt></View>
      <View style={{paddingHorizontal: PAD, gap: 50, marginTop: 40}}>
        <BuddyCard />
        <View><Head t="Your home screen" /><Row style={{gap: 10}}>{HOMES.map(([k, t, b]) => { const on = s.home === k; return <View key={k} style={{flex: 1}}><Press onPress={() => { s.set({home: k}); toast(`Today now opens as ${t}.`, 'check'); }} label={`${t}. ${b}`} selected={on}><Sq r={34} fill={on ? 'cool' : C.panel} style={{padding: 12, paddingBottom: 17, alignItems: 'center'}}><Mini k={k} on={on} /><Txt v="h3" size={17}>{t}</Txt><Txt v="small" size={13} c={on ? C.soft : C.faint} center>{b}</Txt></Sq></Press></View>; })}</Row></View>
        <View><Head t="Your sound" right={<Txt v="small" size={15} c={C.faint}>Best with headphones</Txt>} /><Row style={{gap: 10}}>{PACKS.map(([k, t, i, c]) => { const on = s.pack === k; return <View key={k} style={{flex: 1}}><Press sound={null} onPress={() => { s.set({pack: k}); setTimeout(() => play('log', {pack: k}), 0); }} label={t + ' sounds'} selected={on}><Sq r={32} fill={on ? '#fff' : C.panel} style={{height: 104, alignItems: 'center', justifyContent: 'center', gap: 9}}><Icon n={i} s={32} c={on ? C.violet : c} /><Txt v="label" size={15} c={on ? C.night : C.soft}>{t}</Txt></Sq></Press></View>; })}</Row>
          <Sq r={40} fill={C.panel} style={{paddingHorizontal: 20, paddingVertical: 6, marginTop: 12}}>{([['Sounds', 'Taps, chimes and breath', s.soundOn, (v: boolean) => s.set({soundOn: v})], ['Haptics', 'Gentle taps you can feel', s.hapticsOn, (v: boolean) => s.set({hapticsOn: v})], ['Calmer motion', 'Fewer moving things', s.calm, (v: boolean) => s.set({calm: v})]] as [string, string, boolean, (v: boolean) => void][]).map(([a, b, v, f], i) => <Row key={a} style={{paddingVertical: 15, justifyContent: 'space-between', borderTopWidth: i ? 1 : 0, borderColor: C.line}}><View><Txt v="med" size={17}>{a}</Txt><Txt v="small" c={C.faint}>{b}</Txt></View><Toggle on={v} set={f} label={a} /></Row>)}</Sq></View>
        <View><Head t="Membership" right={<LinkTxt t="Change plan" onPress={() => openSheet(<PlansSheet />, true)} />} /><Sq r={44} fill="cool" style={{padding: 22}}><Row style={{justifyContent: 'space-between', alignItems: 'flex-start'}}><Txt v="h2" size={25} style={{flex: 1}}>{T.name}</Txt><View style={{backgroundColor: 'rgba(255,255,255,.18)', borderRadius: 99, paddingHorizontal: 13, height: 32, justifyContent: 'center'}}><Txt v="label">{s.status === 'active' ? 'Active' : 'Ends ' + next}</Txt></View></Row><Txt c={C.soft} style={{marginTop: 6}}>${s.bill === 'weekly' ? T.w + ' a week' : T.mo + ' a month'}. {s.status === 'active' ? `Next payment ${next}.` : 'You keep everything until then.'}</Txt><Txt v="small" c={C.soft} style={{marginTop: 14}}>With Adam since {parseYmd(s.joined).toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'})}</Txt></Sq><Press onPress={() => { const c = s.status === 'active'; s.set({status: c ? 'cancelled' : 'active'}); toast(c ? 'Cancelled. You keep access until your next payment date.' : 'Welcome back.'); }} label="Cancel membership" style={{height: 48, justifyContent: 'center', alignItems: 'center', marginTop: 6}}><Txt v="label" size={15} c={C.faint}>{s.status === 'active' ? 'Cancel membership' : 'Keep my membership'}</Txt></Press></View>
        <View style={{marginTop: -14}}><Head t="Your answers" right={<LinkTxt t="Retake" onPress={() => { s.set({onboarded: false}); welcome(); }} />} /><Sq r={40} fill={C.panel} style={{paddingHorizontal: 20, paddingVertical: 6}}>{([['Goal', 'goal'], ['Experience', 'level'], ['Kit', 'kit'], ['Days a week', 'days'], ['Session length', 'len'], ['Sleep', 'sleep']] as [string, keyof typeof s.ans][]).map(([a, k], i) => <Row key={k} style={{paddingVertical: 15, justifyContent: 'space-between', borderTopWidth: i ? 1 : 0, borderColor: C.line}}><Txt c={C.soft}>{a}</Txt><Txt v="med">{LABEL[k][s.ans[k]]}</Txt></Row>)}</Sq></View>
        <View style={{gap: 10}}><Btn kind="dark" title="See the app as Sam, week 10" onPress={() => { s.startSample(); back(); toast('Sample client loaded.', 'check'); }} /><Btn kind="ghost" title="Log out" onPress={() => { hx.soft(); s.reset(); welcome(); }} /></View>
      </View>
    </ScrollView></View>
  );
}
