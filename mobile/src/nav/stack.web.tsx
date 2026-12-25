import {CardStyleInterpolators, createStackNavigator} from '@react-navigation/stack';
import {Easing} from 'react-native';
import {C} from '../theme';
import type {Routes} from './index';
export const Stack = createStackNavigator<Routes>();
const t = (duration: number) => ({animation: 'timing' as const, config: {duration, easing: Easing.bezier(0.22, 1, 0.36, 1)}});
const base = {headerShown: false, gestureEnabled: false, cardStyle: {backgroundColor: C.bg, flex: 1, overflow: 'hidden' as const}, cardOverlayEnabled: false};
export const OPT = {
  base,
  up: {...base, animation: 'slide_from_bottom' as const, transitionSpec: {open: t(460), close: t(320)}, cardStyleInterpolator: CardStyleInterpolators.forVerticalIOS},
  fade: {...base, animation: 'fade' as const, transitionSpec: {open: t(420), close: t(260)}, cardStyleInterpolator: CardStyleInterpolators.forFadeFromCenter},
  side: {...base, transitionSpec: {open: t(420), close: t(300)}, cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS},
};
