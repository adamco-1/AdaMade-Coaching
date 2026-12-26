import {CardStyleInterpolators, createStackNavigator} from '@react-navigation/stack';
import {Easing} from 'react-native';
import {BUBBLE} from './bubble';
import type {Routes} from './index';
export const Stack = createStackNavigator<Routes>();
/* the bubble (bubble.web.tsx) does the movement. The stack only keeps the page below, or the page that leaves, until the bubble is done */
const t = (duration: number) => ({animation: 'timing' as const, config: {duration, easing: Easing.linear}});
const base = {headerShown: false, gestureEnabled: false, cardStyle: {backgroundColor: 'transparent', flex: 1, overflow: 'hidden' as const}, cardOverlayEnabled: false, animation: 'default' as const, transitionSpec: {open: t(BUBBLE.open + 60), close: t(BUBBLE.close + 60)}, cardStyleInterpolator: CardStyleInterpolators.forNoAnimation};
export const OPT = {base, up: base, fade: base, side: base};
