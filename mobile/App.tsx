import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AppState, StyleSheet, View} from 'react-native';
import {useFonts} from 'expo-font';
import Animated, {useAnimatedStyle, useSharedValue, withTiming} from 'react-native-reanimated';
import * as SplashScreen from 'expo-splash-screen';
import {StatusBar} from 'expo-status-bar';
import {DarkTheme, NavigationContainer} from '@react-navigation/native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider, useSafeAreaInsets} from 'react-native-safe-area-context';
import {useApp} from './src/lib/store';
import {navRef} from './src/nav';
import {BubbleHost, bubble, layer} from './src/nav/bubble';
import {OPT, Stack} from './src/nav/stack';
import {Breathe} from './src/screens/Breathe';
import {Finish} from './src/screens/Finish';
import {Home} from './src/screens/Home';
import {Journey} from './src/screens/Journey';
import {Me} from './src/screens/Me';
import {Plan} from './src/screens/Plan';
import {Progress} from './src/screens/Progress';
import {Reward} from './src/screens/Reward';
import {Welcome} from './src/screens/Welcome';
import {Workout} from './src/screens/Workout';
import {C} from './src/theme';
import {Dock, TabId} from './src/ui/Dock';
import {FxHost} from './src/ui/fx';
import {Frame, THRU, WEB} from './src/ui/kit';

SplashScreen.preventAutoHideAsync().catch(() => {});
const FONTS = {FrauncesDisplay: require('./assets/fonts/FrauncesDisplay.ttf'), FrauncesNum: require('./assets/fonts/FrauncesNum.ttf'), FrauncesText: require('./assets/fonts/FrauncesText.ttf'), FrauncesItalic: require('./assets/fonts/FrauncesItalic.ttf'), Onest: require('./assets/fonts/Onest-Regular.ttf'), OnestMedium: require('./assets/fonts/Onest-Medium.ttf'), OnestSemi: require('./assets/fonts/Onest-SemiBold.ttf'), OnestBold: require('./assets/fonts/Onest-Bold.ttf'), Hand: require('./assets/fonts/Hand.ttf')};
const SCREENS: Record<TabId, React.ComponentType> = {home: Home, journey: Journey, progress: Progress};

/* places on the tab bar. On the web the new one opens in the bubble, over the old one. On a phone they crossfade. */
function Pane({on, under, lone, children, done}: {on: boolean; under: boolean; lone: boolean; children: React.ReactNode; done: () => void}) {
  const o = useSharedValue(on ? 1 : 0), st = useAnimatedStyle(() => ({opacity: o.value})), box = useRef<any>(null), first = useRef(true);
  useLayoutEffect(() => { if (first.current) { first.current = false; if (on && lone) { o.value = 1; return; } } if (bubble) { o.value = 1; if (on && box.current) bubble(box.current, done); } else o.value = on ? withTiming(1, {duration: 200}) : 0; }, [on]);
  return <View ref={box} style={[StyleSheet.absoluteFill, {display: on || under ? 'flex' : 'none', zIndex: on ? 1 : 0, backgroundColor: C.bg}]}><Animated.View style={[{flex: 1}, st]}>{children}</Animated.View></View>;
}
function Tabs() {
  const [tab, setTab] = useState<TabId>('home'), [seen, setSeen] = useState<TabId[]>(['home']), [under, setUnder] = useState<TabId | null>(null);
  const set = (t: TabId) => { if (t === tab) return; setSeen(s => (s.includes(t) ? s : [...s, t])); if (bubble) setUnder(tab); setTab(t); };
  /* the other two places are made ready while you look at the first, so the bubble starts under your finger at once */
  useEffect(() => { if (!bubble) return; const idle = (f: () => void) => ((window as any).requestIdleCallback || ((g: () => void) => setTimeout(g, 60)))(f, {timeout: 1500}), T = (['journey', 'progress'] as const).map((t, i) => setTimeout(() => idle(() => setSeen(s => (s.includes(t) ? s : [...s, t]))), 2200 + i * 1100)); return () => T.forEach(clearTimeout); }, []);
  return <View style={{flex: 1, backgroundColor: C.bg}}>{seen.map(t => { const S = SCREENS[t]; return <Pane key={t} on={t === tab} lone={seen.length === 1} under={t === under} done={() => setUnder(u => (u === under ? null : u))}><S /></Pane>; })}<View style={[THRU.fill, {zIndex: 2}]}><Dock tab={tab} set={set} /></View></View>;
}
const nav = {...DarkTheme, colors: {...DarkTheme.colors, background: C.bg, card: C.bg, primary: C.lilac, text: C.ink, border: 'transparent'}};

function Shell() {
  const ins = useSafeAreaInsets(), [z, setZ] = useState({w: 0, h: 0}), on = useApp(s => s.onboarded), top = WEB ? Math.max(14, ins.top) : ins.top, bottom = ins.bottom;
  useEffect(() => { useApp.getState().rollover(); const a = AppState.addEventListener('change', s => { if (s === 'active') useApp.getState().rollover(); }); return () => a.remove(); }, []);
  return (
    <View {...(WEB ? {dataSet: {shell: 1}} : null) as any} style={{flex: 1, backgroundColor: C.bg, overflow: 'hidden'}} onLayout={e => { const {width: w, height: h} = e.nativeEvent.layout; /* keep the layout still while a keyboard is open */ setZ(p => (WEB && p.w === w && h < p.h && h > p.h - 420 && /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '') ? p : {w, h})); }}>
      {z.w > 0 && <Frame.Provider value={{w: z.w, h: z.h, top, bottom}}>
        <NavigationContainer ref={navRef} theme={nav} documentTitle={{enabled: false}}>
          <Stack.Navigator initialRouteName={on ? 'Tabs' : 'Welcome'} screenOptions={OPT.base} screenLayout={layer}>
            <Stack.Screen name="Tabs" component={Tabs} options={OPT.fade} />
            <Stack.Screen name="Welcome" component={Welcome} options={OPT.fade} />
            <Stack.Screen name="Workout" component={Workout} options={OPT.up} />
            <Stack.Screen name="Finish" component={Finish} options={OPT.fade} />
            <Stack.Screen name="Breathe" component={Breathe} options={OPT.fade} />
            <Stack.Screen name="Plan" component={Plan as any} options={OPT.up} />
            <Stack.Screen name="Reward" component={Reward} options={OPT.fade} />
            <Stack.Screen name="Me" component={Me} options={OPT.side} />
          </Stack.Navigator>
        </NavigationContainer>
        <BubbleHost />
        <FxHost />
      </Frame.Provider>}
    </View>
  );
}
export default function App() {
  const [fonts, err] = useFonts(FONTS), ready = useApp(s => s.ready), ok = (fonts || !!err) && ready;
  useEffect(() => { if (ok) SplashScreen.hideAsync().catch(() => {}); }, [ok]);
  return (
    <GestureHandlerRootView style={{flex: 1, backgroundColor: WEB ? undefined : C.bg, alignItems: WEB ? 'center' : undefined}}>
      <StatusBar style="light" />
      <SafeAreaProvider style={WEB ? {width: '100%', maxWidth: 430, flex: 1} : undefined}>{ok && <Shell />}</SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
