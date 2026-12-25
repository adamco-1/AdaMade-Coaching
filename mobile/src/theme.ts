import {Easing} from 'react-native-reanimated';

/* Colours come from the client demo on the AdaMade website. */
export const C = {
  bg: '#0E0A17',
  deep: '#08060F',
  panel: '#18112A',
  panel2: '#221838',
  panel3: '#2D2148',
  line: 'rgba(255,255,255,.10)',
  line2: 'rgba(255,255,255,.2)',
  ink: '#F6F2FF',
  soft: 'rgba(246,242,255,.72)',
  faint: 'rgba(246,242,255,.56)',
  ghost: 'rgba(246,242,255,.32)',
  violet: '#7A5CFF',
  lilac: '#B79CFF',
  aqua: '#3FD0D4',
  mint: '#8FE3CF',
  peach: '#F2B5D4',
  coral: '#FFC2A8',
  gold: '#FFE3A3',
  night: '#160E33',
};
export const GRAD = [C.violet, C.aqua, C.peach] as const;

export const F = {
  display: 'FrauncesDisplay',
  num: 'FrauncesNum',
  italic: 'FrauncesItalic',
  body: 'Onest',
  med: 'OnestMedium',
  semi: 'OnestSemi',
  bold: 'OnestBold',
};

/* One motion vocabulary for the whole app. */
export const SPRING = {
  press: {damping: 22, stiffness: 420, mass: 0.6},
  soft: {damping: 20, stiffness: 160, mass: 0.9},
  settle: {damping: 26, stiffness: 210, mass: 0.9},
  joy: {damping: 11, stiffness: 190, mass: 0.8},
};
export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_IO = Easing.bezier(0.45, 0, 0.35, 1);

export const PAD = 24; /* screen gutter */
export const CARD = 40; /* card radius: twice the 20 inside padding */

/* Buddy's auras: the collectables. */
export type AuraId = 'dawn' | 'lagoon' | 'blossom' | 'ember' | 'moss' | 'midnight' | 'frost';
export const AURAS: Record<AuraId, {name: string; how: string; body: [string, string, string]; cups: [string, string]; glow: string; limited?: boolean}> = {
  dawn: {name: 'First light', how: 'Yours from day one', body: ['#FFFFFF', '#EDE6FF', '#BCA8FF'], cups: ['#8A6CFF', '#3FD0D4'], glow: '#7A5CFF'},
  lagoon: {name: 'Lagoon', how: 'From a bubble', body: ['#FFFFFF', '#D6FBF6', '#63D3D6'], cups: ['#1E8DA8', '#8FE3CF'], glow: '#3FD0D4'},
  blossom: {name: 'Blossom', how: 'From a bubble', body: ['#FFFFFF', '#FFE6F2', '#F2A3C7'], cups: ['#C76BA6', '#FFC2A8'], glow: '#F2B5D4'},
  ember: {name: 'Ember', how: 'From a rare bubble', body: ['#FFFDF6', '#FFE9C7', '#FFB38F'], cups: ['#D9668A', '#FFE3A3'], glow: '#FFC2A8'},
  moss: {name: 'Quiet moss', how: 'From a rare bubble', body: ['#FFFFFF', '#E2F8EC', '#8FD9BC'], cups: ['#2F8F7F', '#CFF5DF'], glow: '#8FE3CF'},
  midnight: {name: 'Midnight', how: 'A 30 day Glow', body: ['#CFC4FF', '#8E7BF0', '#3F2FA6'], cups: ['#F2B5D4', '#7A5CFF'], glow: '#5C67FF'},
  frost: {name: 'Frost', how: 'This month only', body: ['#FFFFFF', '#E4F4FF', '#9CC7FF'], cups: ['#5C8BFF', '#CDEBFF'], glow: '#9CC7FF', limited: true},
};
