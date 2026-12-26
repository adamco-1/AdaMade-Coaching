/* The wave between the three tabs and the quiet page movement are drawn in the browser (bubble.web.tsx). Phones keep their own page movement for now. */
import React, {ReactNode} from 'react';
import {StyleSheet} from 'react-native';
import Animated, {FadeIn, FadeOut} from 'react-native-reanimated';
import {C} from '../theme';
export const BubbleHost = () => null;
export const layer = undefined as undefined | ((p: any) => React.ReactElement);
export const bubble = null as null | ((el: any, done?: () => void) => void);
export const Over = ({on, children}: {on: boolean; children: ReactNode}) => (on ? <Animated.View entering={FadeIn.duration(240)} exiting={FadeOut.duration(170)} style={[StyleSheet.absoluteFill, {backgroundColor: C.bg, zIndex: 3}]}>{children}</Animated.View> : null);
