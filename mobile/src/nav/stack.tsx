import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {C} from '../theme';
import type {Routes} from './index';
export const Stack = createNativeStackNavigator<Routes>();
const base = {headerShown: false, contentStyle: {backgroundColor: C.bg}} as const;
export const OPT = {
  base,
  up: {...base, animation: 'slide_from_bottom' as const, gestureEnabled: false},
  fade: {...base, animation: 'fade' as const, gestureEnabled: false},
  side: {...base, animation: 'slide_from_right' as const},
};
