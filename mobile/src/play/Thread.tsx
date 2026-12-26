import React from 'react';
import {View} from 'react-native';
import {Bar} from '../ui/kit';

export type ThreadP = {w: number; on: boolean; t: number; len: number; seek: (t: number) => void};
/* The line of the wind down player. This is the plain version for the phone builds */
export const Thread = ({w, t, len}: ThreadP) => <View style={{width: w, height: 48, justifyContent: 'center'}}><Bar v={t / len} h={6} grad /></View>;
