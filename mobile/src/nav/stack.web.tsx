import {CardStyleInterpolators, createStackNavigator} from '@react-navigation/stack';
import {Easing} from 'react-native';
import {PAGE} from './bubble.web';
import type {Routes} from './index';
export const Stack = createStackNavigator<Routes>();
/* move() in bubble.web.tsx does the movement. The stack only keeps the page below, or the page that leaves, until it is done */
const t = (duration: number) => ({animation: 'timing' as const, config: {duration, easing: Easing.linear}});
const base = {headerShown: false, gestureEnabled: false, cardStyle: {backgroundColor: 'transparent', flex: 1, overflow: 'hidden' as const}, cardOverlayEnabled: false, animation: 'default' as const, transitionSpec: {open: t(PAGE.open + 60), close: t(PAGE.close + 60)}, cardStyleInterpolator: CardStyleInterpolators.forNoAnimation};
export const OPT = {base, up: base, fade: base, side: base};
