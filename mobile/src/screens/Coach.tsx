import React, {useEffect, useRef, useState} from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, TextInput, View} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {C, F, PAD} from '../theme';
import {loop, looping, play} from '../lib/sound';
import {clock, dow, monday, ymd} from '../lib/stats';
import {Msg, tierOf, useApp} from '../lib/store';
import {Aurora} from '../ui/Aurora';
import {Head, Wave} from '../ui/bits';
import {Icon, Mark} from '../ui/Icon';
import {openSheet, toast} from '../ui/fx';
import {Bar, Btn, Press, Rise, Row, Sq, Tile, Txt, WEB, useFrame} from '../ui/kit';
import {TopBar} from '../ui/sections';
import {CheckinSheet, PlansSheet, TargetsSheet} from '../ui/sheets';

/* the calm player used for coaching messages and wind-down */
function usePlayer(bed: 'rain' | 'waves' | 'hum', len: number) {
  const [on, set] = useState(false), [t, setT] = useState(0);
  useEffect(() => { if (!on) return; const p = Date.now() - t * 1000, i = setInterval(() => { if (looping() !== bed) { set(false); return; } const q = (Date.now() - p) / 1000; if (q >= len) { loop(null); set(false); setT(0); } else setT(q); }, 200); return () => clearInterval(i); }, [on]);
  return {on, t, len, toggle: () => { if (on) { loop(null); set(false); } else { loop(bed, 0.75); setTimeout(() => set(true), 0); } }};
}
export function Coach() {
  const s = useApp(), {w, top} = useFrame(), T = tierOf(s), ref = useRef<any>(null), msg = usePlayer('waves', 94), wind = usePlayer('rain', 420), [text, setText] = useState(''), cw = w - PAD * 2;
  const toThu = (3 - dow() + 7) % 7, left = T.reviews - s.formUsed, checked = s.checkin === ymd(monday());
  const send = (t: string) => { const q = t.trim(); if (!q) return; s.say({who: 'me', text: q}); setText(''); play('log'); setTimeout(() => ref.current?.scrollToEnd({animated: true}), 60); };
  const clip = async () => { if (left <= 0) { toast('No form checks left this month.'); return; } const r = await ImagePicker.launchImageLibraryAsync({mediaTypes: ['videos'], quality: 0.7}).catch(() => null); if (!r || r.canceled) return; s.set({formUsed: s.formUsed + 1}); s.say({who: 'me', clip: r.assets[0].fileName || 'Form check', text: 'Here is my form check.'}); play('win'); toast('Clip added. Notes within 24 hours.', 'camera'); };
  return (
    <KeyboardAvoidingView style={{flex: 1, backgroundColor: C.bg}} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView ref={ref} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingBottom: 190}}>
        <Aurora hue="peach" h={430} />
        <View style={{paddingTop: top + 8}}><TopBar title="Coach" /></View>
        <View style={{paddingHorizontal: PAD, marginTop: 22, gap: 14}}>
          {T.call > 0 && <Sq r={44} fill="warm" style={{padding: 22}}><Row style={{gap: 14}}><View style={{width: 60, height: 60, borderRadius: 60, backgroundColor: 'rgba(255,255,255,.2)', alignItems: 'center', justifyContent: 'center'}}><Mark s={40} /></View><View style={{flex: 1}}><Txt v="h2" size={24}>Time with Adam</Txt><Txt c={C.soft}>Thursday, {T.call} minutes 1:1</Txt></View></Row><Row style={{marginTop: 20, justifyContent: 'space-between', gap: 14}}><View><Txt v="num" size={38}>{toThu === 0 ? 'Today' : toThu === 1 ? 'Tomorrow' : `${toThu} days`}</Txt></View><Btn small style={{height: 52}} kind={s.booked ? 'dark' : 'white'} title={s.booked ? 'Booked' : 'Book your slot'} icon={s.booked ? <Icon n="check" s={20} /> : undefined} onPress={() => { s.set({booked: !s.booked}); toast(s.booked ? 'Slot released.' : 'Your Thursday slot is saved.', 'calendar'); }} /></Row></Sq>}
          {T.id !== 'essential' && <Player title="Sunday message" sub="Your ASMR coaching message" p={msg} cw={cw} seed={4} />}
          <Row style={{gap: 12}}>
            {T.reviews > 0 && <Card icon="camera" c={C.aqua} t="Form check" b={`${left} of ${T.reviews} left`} on={clip} v={left / T.reviews} />}
            <Card icon="scale" c={C.lilac} t="Check in" b={checked ? 'Sent this week' : 'One minute'} on={() => (checked ? toast('This week’s check-in is with Adam.', 'check') : openSheet(<CheckinSheet />))} v={checked ? 1 : 0} />
          </Row>
          {T.id === 'vip' && <Row style={{gap: 12}}><Card icon="bowl" c={C.peach} t="Food targets" b="Energy and protein" on={() => openSheet(<TargetsSheet />)} /><Card icon="moon" c="#9CC7FF" t="Wind-down" b={wind.on ? clock(wind.len - wind.t) + ' left' : '7 minutes for sleep'} on={wind.toggle} playing={wind.on} v={wind.on ? wind.t / wind.len : undefined} /></Row>}
          {T.id === 'essential' && <Press onPress={() => openSheet(<PlansSheet />)} label="See coaching plans"><Sq r={40} fill="cool" style={{padding: 20}}><Txt v="h2" size={22}>Want your form checked?</Txt><Txt c={C.soft} style={{marginTop: 5}}>The Transformation adds 3 video form checks a month and a weekly 1:1 video check-in.</Txt></Sq></Press>}
        </View>
        <View style={{paddingHorizontal: PAD, marginTop: 52}}><Head t="Messages" right={<Txt v="small" size={15} c={C.faint}>{T.id === 'vip' ? 'Reply within 24 hours' : `${T.texts} texts a week`}</Txt>} />
          <View style={{gap: 10}}>{s.msgs.filter(m => !m.audio).map(m => <Bubble key={m.id} m={m} />)}</View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginHorizontal: -PAD, marginTop: 20}} contentContainerStyle={{paddingHorizontal: PAD, gap: 8}}>{['Loved that session', 'Can we swap an exercise?', 'I slept badly'].map(q => <Press key={q} onPress={() => send(q)} label={q} style={{height: 44, borderRadius: 99, paddingHorizontal: 17, justifyContent: 'center', borderWidth: 1.5, borderColor: C.line2}}><Txt v="label" size={15}>{q}</Txt></Press>)}</ScrollView>
          <Row style={{marginTop: 12, minHeight: 58, borderRadius: 30, backgroundColor: C.panel2, paddingLeft: 20, paddingRight: 7, gap: 8}}><TextInput value={text} onChangeText={setText} onSubmitEditing={() => send(text)} placeholder="Write to Adam" placeholderTextColor={C.faint} accessibilityLabel="Message" returnKeyType="send" style={[{flex: 1, color: C.ink, fontFamily: F.body, fontSize: 17, height: 58}, WEB && ({outlineStyle: 'none', minWidth: 0} as any)]} /><Press onPress={() => send(text)} label="Send" disabled={!text.trim()} scale={0.9} style={{width: 46, height: 46, borderRadius: 46, backgroundColor: text.trim() ? '#fff' : 'rgba(255,255,255,.1)', alignItems: 'center', justifyContent: 'center'}}><Icon n="arrow" s={23} c={text.trim() ? C.night : C.faint} w={2.6} /></Press></Row>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
function Player({title, sub, p, cw, seed}: {title: string; sub: string; p: ReturnType<typeof usePlayer>; cw: number; seed: number}) {
  return <Press onPress={p.toggle} label={p.on ? 'Pause ' + title : 'Play ' + title} scale={0.98}><Sq r={40} fill={C.panel} style={{padding: 18, flexDirection: 'row', alignItems: 'center', gap: 16}}><View style={{width: 60, height: 60, borderRadius: 60, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center'}}><Icon n={p.on ? 'pause' : 'play'} s={30} c={C.night} /></View><View style={{flex: 1}}><Row style={{justifyContent: 'space-between'}}><Txt v="h3">{title}</Txt><Txt v="label" c={C.faint}>{clock(p.on || p.t ? p.t : p.len)}</Txt></Row><View style={{marginTop: 5}}><Wave w={cw - 116} h={36} n={38} v={p.t / p.len} seed={seed} c={C.peach} /></View></View></Sq></Press>;
}
function Card({icon, c, t, b, on, v, playing}: {icon: string; c: string; t: string; b: string; on: () => void; v?: number; playing?: boolean}) {
  return <View style={{flex: 1}}><Press onPress={on} label={`${t}. ${b}`}><Sq r={40} fill={C.panel} style={{padding: 18, minHeight: 156, justifyContent: 'space-between'}}><Row style={{justifyContent: 'space-between'}}><Tile size={50} fill={c + '26'}><Icon n={playing ? 'pause' : icon} s={27} c={c} /></Tile>{v !== undefined && <View style={{width: 50}}><Bar v={v} h={6} c={c} /></View>}</Row><View><Txt v="h3">{t}</Txt><Txt v="small" c={C.faint}>{b}</Txt></View></Sq></Press></View>;
}
function Bubble({m}: {m: Msg}) {
  const me = m.who === 'me';
  return <Rise y={10} style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '86%'}}><View style={{backgroundColor: me ? C.violet : C.panel2, borderRadius: 26, borderBottomRightRadius: me ? 9 : 26, borderBottomLeftRadius: me ? 26 : 9, paddingHorizontal: 18, paddingVertical: 13}}>{m.clip && <Row style={{gap: 10, marginBottom: 8}}><Tile size={42} fill="rgba(255,255,255,.2)"><Icon n="camera" s={23} /></Tile><Txt v="label" numberOfLines={1} style={{flexShrink: 1}}>{m.clip}</Txt></Row>}<Txt style={{lineHeight: 23}}>{m.text}</Txt></View></Rise>;
}
