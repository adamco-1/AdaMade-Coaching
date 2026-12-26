import React, {useEffect, useState} from 'react';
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
import {Frame, WEB} from './src/ui/kit';

SplashScreen.preventAutoHideAsync().catch(() => {});
const FONTS = {FrauncesDisplay: require('./assets/fonts/FrauncesDisplay.ttf'), FrauncesNum: require('./assets/fonts/FrauncesNum.ttf'), FrauncesText: require('./assets/fonts/FrauncesText.ttf'), FrauncesItalic: require('./assets/fonts/FrauncesItalic.ttf'), Onest: require('./assets/fonts/Onest-Regular.ttf'), OnestMedium: require('./assets/fonts/Onest-Medium.ttf'), OnestSemi: require('./assets/fonts/Onest-SemiBold.ttf'), OnestBold: require('./assets/fonts/Onest-Bold.ttf')};
const SCREENS: Record<TabId, React.ComponentType> = {home: Home, journey: Journey, progress: Progress};

/* places on the tab bar sit beside each other, so they crossfade. Only going deeper slides. */
function Pane({on, children}: {on: boolean; children: React.ReactNode}) {
  const o = useSharedValue(on ? 1 : 0), st = useAnimatedStyle(() => ({opacity: o.value}));
  useEffect(() => { o.value = on ? withTiming(1, {duration: 200}) : 0; }, [on]);
  return <Animated.View style={[StyleSheet.absoluteFill, {display: on ? 'flex' : 'none'}, st]}>{children}</Animated.View>;
}
function Tabs() {
  const [tab, setTab] = useState<TabId>('home'), [seen, setSeen] = useState<TabId[]>(['home']);
  const set = (t: TabId) => { setSeen(s => (s.includes(t) ? s : [...s, t])); setTab(t); };
  return <View style={{flex: 1, backgroundColor: C.bg}}>{seen.map(t => { const S = SCREENS[t]; return <Pane key={t} on={t === tab}><S /></Pane>; })}<Dock tab={tab} set={set} /></View>;
}
const nav = {...DarkTheme, colors: {...DarkTheme.colors, background: C.bg, card: C.bg, primary: C.lilac, text: C.ink, border: 'transparent'}};

function Shell() {
  const ins = useSafeAreaInsets(), [z, setZ] = useState({w: 0, h: 0}), on = useApp(s => s.onboarded), top = WEB ? Math.max(14, ins.top) : ins.top, bottom = ins.bottom;
  useEffect(() => { useApp.getState().rollover(); const a = AppState.addEventListener('change', s => { if (s === 'active') useApp.getState().rollover(); }); return () => a.remove(); }, []);
  return (
    <View {...(WEB ? {dataSet: {shell: 1}} : null) as any} style={{flex: 1, backgroundColor: C.bg, overflow: 'hidden'}} onLayout={e => { const {width: w, height: h} = e.nativeEvent.layout; /* keep the layout still while a keyboard is open */ setZ(p => (WEB && p.w === w && h < p.h && h > p.h - 420 && document.activeElement?.tagName === 'INPUT' ? p : {w, h})); }}>
      {z.w > 0 && <Frame.Provider value={{w: z.w, h: z.h, top, bottom}}>
        <NavigationContainer ref={navRef} theme={nav} documentTitle={{enabled: false}}>
          <Stack.Navigator initialRouteName={on ? 'Tabs' : 'Welcome'} screenOptions={OPT.base}>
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
