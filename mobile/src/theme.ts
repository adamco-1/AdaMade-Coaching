import {Easing} from 'react-native-reanimated';

/* True black, one pool of coloured light, and the brand colours from the AdaMade website. */
export const C = {
  bg: '#000000',
  panel: '#131217',
  panel2: '#1D1B23',
  panel3: '#292630',
  line: 'rgba(255,255,255,.08)',
  line2: 'rgba(255,255,255,.16)',
  ink: '#F8F6FD',
  soft: 'rgba(248,246,253,.70)',
  faint: 'rgba(248,246,253,.54)',
  ghost: 'rgba(248,246,253,.30)',
  violet: '#7A5CFF',
  lilac: '#B79CFF',
  aqua: '#3FD0D4',
  mint: '#8FE3CF',
  peach: '#F2B5D4',
  coral: '#FFC2A8',
  gold: '#FFE3A3',
  sky: '#9CC7FF',
  night: '#0B0812',
};
export const GRAD = [C.violet, C.aqua, C.peach] as const;

export const F = {
  display: 'FrauncesDisplay' /* the calm serif from the website, for headlines */,
  num: 'FrauncesNum' /* the same, with figures of equal width */,
  text: 'FrauncesText' /* a little stronger, for small titles */,
  italic: 'FrauncesItalic' /* one soft word in a headline */,
  body: 'Onest',
  med: 'OnestMedium',
  semi: 'OnestSemi',
  bold: 'OnestBold',
};

/* One motion vocabulary for the whole app. Nothing bounces hard. */
export const SPRING = {
  press: {damping: 22, stiffness: 420, mass: 0.6},
  soft: {damping: 20, stiffness: 160, mass: 0.9},
  settle: {damping: 26, stiffness: 210, mass: 0.9},
  joy: {damping: 15, stiffness: 190, mass: 0.8},
};
export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_IO = Easing.bezier(0.45, 0, 0.35, 1);

export const PAD = 20; /* screen gutter */
export const CARD = 36; /* card radius: twice the 18 inside padding */

/* The app's light. Each one is a ramp from black to its hottest point. Three are yours from the start, the rest are earned. */
export type LightId = 'dusk' | 'tide' | 'ember' | 'blossom' | 'moss' | 'solar' | 'silver' | 'midnight' | 'frost';
export type Ramp = [string, string, string, string, string];
export const LIGHTS: Record<LightId, {name: string; how: string; ramp: Ramp; limited?: boolean}> = {
  dusk: {name: 'Dusk', how: 'Yours from day one', ramp: ['#000000', '#1C0F5E', '#5B3BF0', '#B08CFF', '#FFDDF0']},
  tide: {name: 'Tide', how: 'Yours from day one', ramp: ['#000000', '#05294A', '#0F7FB5', '#3FD0D4', '#E2FFF6']},
  ember: {name: 'Ember', how: 'Yours from day one', ramp: ['#000000', '#4A0F3A', '#C8456F', '#FF9A6B', '#FFF0C0']},
  blossom: {name: 'Blossom', how: 'Close your three dials', ramp: ['#000000', '#3B0F45', '#A8488F', '#F2A3C7', '#FFF1F7']},
  moss: {name: 'Moss', how: 'Close your three dials', ramp: ['#000000', '#06302A', '#1F8068', '#8FD9BC', '#F4FFE6']},
  solar: {name: 'Solar', how: 'Finish a full week', ramp: ['#000000', '#40200A', '#B8682A', '#FFC96B', '#FFFBE6']},
  silver: {name: 'Silver', how: 'Finish a full week', ramp: ['#000000', '#1C1E28', '#5A6072', '#B4BAC9', '#FFFFFF']},
  midnight: {name: 'Midnight', how: 'A 30 day streak', ramp: ['#000000', '#0B1048', '#2F3BC4', '#7C8DFF', '#E6EAFF']},
  frost: {name: 'Frost', how: 'This month only', ramp: ['#000000', '#0A2350', '#3B78D6', '#A6D2FF', '#FFFFFF'], limited: true},
};
/* what a light means: to do is your own light, done is mint, a record is gold, rest is night */
export type Tone = LightId | 'todo' | 'done' | 'gold' | 'rest';
export const MEAN: Record<'done' | 'gold' | 'rest', Ramp> = {
  done: ['#000000', '#063531', '#138C80', '#6FE0C4', '#F0FFE8'],
  gold: ['#000000', '#48203A', '#CF7A5E', '#FFD27F', '#FFFBE0'],
  rest: ['#000000', '#0A0F38', '#2A3699', '#6F86F0', '#CFE0FF'],
};
