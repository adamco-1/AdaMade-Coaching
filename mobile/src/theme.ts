import {Easing} from 'react-native-reanimated';

/* Lantern: a dark room, warm paper and one lamp. The colours are the ones Adam chose with the Lens design. */
export const C = {
  bg: '#0C0813',
  panel: '#17101E',
  panel2: '#231A2A',
  panel3: '#2E2433',
  line: 'rgba(255,232,224,.08)',
  line2: 'rgba(255,232,224,.16)',
  ink: '#EFE6E4',
  soft: '#CDC1C6',
  faint: '#A79BA7',
  ghost: '#6E6070',
  btn: '#FFD3B4' /* the main button, and whatever is chosen */,
  acc: '#FFC9A3' /* the one accent: what is done, and what the glass shows */,
  lamp: '#FFB48A',
  hand: '#FFD9BE' /* handwriting */,
  violet: '#A98BFF',
  lilac: '#C4AEFF',
  aqua: '#FFB48A',
  mint: '#FFC9A3',
  peach: '#FF8FB4',
  coral: '#FFA36B',
  gold: '#FFE0A0',
  sky: '#C4AEFF',
  night: '#1A1020' /* words on a pale colour */,
};
export const GRAD = [C.coral, C.gold, C.peach] as const;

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

/* The app's light. Each one is a ramp from black to its hottest point. Four are yours from the start, the rest are earned. */
export type LightId = 'lantern' | 'dusk' | 'tide' | 'ember' | 'blossom' | 'moss' | 'solar' | 'silver' | 'midnight' | 'frost';
export type Ramp = [string, string, string, string, string];
export const LIGHTS: Record<LightId, {name: string; how: string; ramp: Ramp; limited?: boolean}> = {
  lantern: {name: 'Lantern', how: 'Yours from day one', ramp: ['#0C0813', '#3A1B3A', '#A2526A', '#FFC08E', '#FFF0DC']},
  dusk: {name: 'Dusk', how: 'Yours from day one', ramp: ['#0C0813', '#1C0F5E', '#5B3BF0', '#B08CFF', '#FFDDF0']},
  tide: {name: 'Tide', how: 'Yours from day one', ramp: ['#0C0813', '#05294A', '#0F7FB5', '#3FD0D4', '#E2FFF6']},
  ember: {name: 'Ember', how: 'Yours from day one', ramp: ['#0C0813', '#4A0F3A', '#C8456F', '#FF9A6B', '#FFF0C0']},
  blossom: {name: 'Blossom', how: 'Close your three dials', ramp: ['#0C0813', '#3B0F45', '#A8488F', '#F2A3C7', '#FFF1F7']},
  moss: {name: 'Moss', how: 'Close your three dials', ramp: ['#0C0813', '#06302A', '#1F8068', '#8FD9BC', '#F4FFE6']},
  solar: {name: 'Solar', how: 'Finish a full week', ramp: ['#0C0813', '#40200A', '#B8682A', '#FFC96B', '#FFFBE6']},
  silver: {name: 'Silver', how: 'Finish a full week', ramp: ['#0C0813', '#1C1E28', '#5A6072', '#B4BAC9', '#FFFFFF']},
  midnight: {name: 'Midnight', how: 'A 30 day streak', ramp: ['#0C0813', '#0B1048', '#2F3BC4', '#7C8DFF', '#E6EAFF']},
  frost: {name: 'Frost', how: 'This month only', ramp: ['#0C0813', '#0A2350', '#3B78D6', '#A6D2FF', '#FFFFFF'], limited: true},
};
/* what a light means: to do is your own light, done is a warm glow, a record is gold, rest is a quiet violet */
export type Tone = LightId | 'todo' | 'done' | 'gold' | 'rest';
export const MEAN: Record<'done' | 'gold' | 'rest', Ramp> = {
  done: ['#0C0813', '#4A1F2E', '#C8654A', '#FFB48A', '#FFF0DC'],
  gold: ['#0C0813', '#48203A', '#CF7A5E', '#FFD27F', '#FFFBE0'],
  rest: ['#0C0813', '#2A1640', '#6B4591', '#B99CF2', '#FFE6EC'],
};
