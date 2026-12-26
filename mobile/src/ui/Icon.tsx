import React from 'react';
import Svg, {Circle, G, Path, Rect} from 'react-native-svg';
import {C} from '../theme';

/* One hand-drawn family: 24 grid, soft round line, with a pale tint inside. */
const I: Record<string, (t: string) => React.ReactNode> = {
  orb: t => <><Circle cx="12" cy="13" r="7" fill={t} /><Path d="M4.5 12.5a7.5 7.5 0 0 1 15 0" /><Path d="M4 12.5v3M20 12.5v3" strokeWidth="3" /><Path d="M9.8 14.6q2.2 1.9 4.4 0" /></>,
  home: t => <Path d="M4.300 11.100c0-.900.400-1.700 1.100-2.300l5-4.200a2.500 2.500 0 0 1 3.200 0l5 4.200c.700.600 1.100 1.400 1.100 2.300v6.100a2.900 2.900 0 0 1-2.900 2.900H7.200a2.900 2.900 0 0 1-2.900-2.900zM9.700 20v-4a2.300 2.300 0 0 1 4.600 0v4" fill={t} />,
  path: t => <><Circle cx="6" cy="19" r="2.4" fill={t} /><Circle cx="18" cy="5" r="2.4" fill={t} /><Path d="M8.4 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.6" /></>,
  chart: t => <><Rect x="3.6" y="12" width="4.2" height="8" rx="2.1" fill={t} /><Rect x="9.9" y="7.5" width="4.2" height="12.5" rx="2.1" fill={t} /><Rect x="16.2" y="3.6" width="4.2" height="16.4" rx="2.1" fill={t} /></>,
  chat: t => <Path d="M12 4c4.9 0 8.6 3.1 8.6 7.2S16.900 18.400 12 18.400c-1 0-1.900-.100-2.700-.300L5 20.200l.900-3.500c-1.600-1.300-2.500-3.200-2.500-5.500C3.400 7.100 7.100 4 12 4z" fill={t} />,
  flame: t => <><Path d="M13.200 2.600c.300 3.200-1.300 4.900-3.100 6.700-.300-1-.900-1.700-1.700-2.200.100 2.300-2.600 4.100-2.600 7.800a6.300 6.300 0 0 0 12.600.200c0-5.300-4.300-6.700-5.200-12.500z" fill={t} /><Path d="M12.200 21.200c-1.700 0-2.900-1.200-2.900-2.800 0-1.900 1.800-2.600 2.700-4.500 1.500 1.300 3.100 2.600 3.100 4.500 0 1.600-1.200 2.800-2.900 2.800z" /></>,
  user: t => <><Circle cx="12" cy="8.200" r="3.800" fill={t} /><Path d="M4.800 19.600c1-3.600 3.800-5.400 7.200-5.400s6.200 1.800 7.200 5.400" /></>,
  edit: t => <Path d="M14.600 5.400l4 4L9 19l-4.600.600.600-4.600zM12.600 7.400l4 4" fill={t} />,
  card: t => <><Rect x="3.200" y="5.600" width="17.600" height="12.800" rx="3.400" fill={t} /><Path d="M3.400 10h17.200" /></>,
  check: () => <Path d="M5 12.700l4.600 4.500L19.200 7.400" />,
  close: () => <Path d="M6.500 6.500l11 11M17.500 6.500l-11 11" />,
  back: () => <Path d="M14.500 5.500L8 12l6.500 6.500" />,
  next: () => <Path d="M9.500 5.500L16 12l-6.500 6.500" />,
  down: () => <Path d="M5.500 9.500L12 16l6.500-6.500" />,
  up: () => <Path d="M5.500 14.500L12 8l6.500 6.500" />,
  plus: () => <Path d="M12 5.500v13M5.500 12h13" />,
  minus: () => <Path d="M5.500 12h13" />,
  play: () => <Path d="M8.200 5.900c0-1 1.100-1.600 2-1.100l8.600 5.900c.8.500.8 1.600 0 2.200l-8.600 5.900c-.900.600-2 0-2-1.100z" fill="currentColor" stroke="none" />,
  pause: () => <><Rect x="6.500" y="5" width="4" height="14" rx="1.700" fill="currentColor" stroke="none" /><Rect x="13.500" y="5" width="4" height="14" rx="1.700" fill="currentColor" stroke="none" /></>,
  glow: t => <><Path d="M12 3.200c.6 3.200 5.800 5.200 5.800 10.200A5.800 5.800 0 0 1 12 19.200a5.800 5.800 0 0 1-5.800-5.800C6.200 8.400 11.400 6.400 12 3.200z" fill={t} /><Path d="M12 11.200c.3 1.500 2.200 2 2.200 4a2.200 2.200 0 0 1-4.400 0c0-2 1.900-2.500 2.200-4z" fill="currentColor" stroke="none" /></>,
  heart: t => <Path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.100a4.300 4.300 0 0 1 7.500 2.700C19.500 15.400 12 20 12 20z" fill={t} />,
  moon: t => <Path d="M19.500 14.300A8 8 0 0 1 9.700 4.500a8 8 0 1 0 9.800 9.800z" fill={t} />,
  camera: t => <><Rect x="3" y="6.500" width="12.500" height="11" rx="3.500" fill={t} /><Path d="M15.500 11l4.200-2.600c.5-.3 1.300 0 1.300.7v5.800c0 .7-.8 1-1.300.7L15.500 13" /></>,
  kettlebell: t => <><Path d="M8.700 9.500L8 6.800C7.700 5.200 8.700 4 10.200 4h3.600c1.500 0 2.500 1.200 2.200 2.800l-.7 2.700" /><Path d="M12 8.600c3.900 0 6.600 2.700 6.600 6.100 0 2.600-1.700 5.300-3.200 5.300H8.600c-1.500 0-3.200-2.700-3.200-5.300 0-3.400 2.700-6.100 6.600-6.100z" fill={t} /></>,
  dumbbell: t => <><Rect x="4.700" y="6.500" width="4" height="11" rx="1.900" fill={t} /><Rect x="15.300" y="6.500" width="4" height="11" rx="1.900" fill={t} /><Path d="M8.700 12h6.600M2.400 10v4M21.600 10v4" /></>,
  bowl: t => <><Path d="M3.500 11.500h17c0 4.600-3.500 8-8.500 8s-8.500-3.400-8.500-8z" fill={t} /><Path d="M9 8c-1-1.500 1-2 0-3.700M14 8c-1-1.500 1-2 0-3.700" /></>,
  headphones: t => <><Path d="M4.500 15v-2.500a7.500 7.500 0 0 1 15 0V15" /><Rect x="3.700" y="13.200" width="4.300" height="6.800" rx="2.100" fill={t} /><Rect x="16" y="13.200" width="4.300" height="6.800" rx="2.100" fill={t} /></>,
  snow: () => <Path d="M12 3.500v17M4.600 7.700l14.800 8.600M19.400 7.700L4.600 16.300M9.800 4.800L12 7l2.200-2.200M9.800 19.200L12 17l2.200 2.200" />,
  swap: () => <Path d="M7 4.500L4 7.500l3 3M4.300 7.500H16a4 4 0 0 1 4 4M17 19.500l3-3-3-3M19.700 16.500H8a4 4 0 0 1-4-4" />,
  info: t => <><Circle cx="12" cy="12" r="8.500" fill={t} /><Path d="M12 11.200v5M12 7.800v.1" /></>,
  clock: t => <><Circle cx="12" cy="12" r="8.500" fill={t} /><Path d="M12 7.300V12l3 2" /></>,
  scale: t => <><Rect x="3.500" y="4" width="17" height="16" rx="5" fill={t} /><Path d="M8 10.300a5.600 5.600 0 0 1 8 0l-2 2.200h-4z" /></>,
  trophy: t => <><Path d="M7.500 4.500h9v5a4.500 4.500 0 0 1-9 0z" fill={t} /><Path d="M7.500 6H4.300c0 2.700 1.200 4.300 3.500 4.600M16.500 6h3.200c0 2.700-1.200 4.300-3.500 4.600M12 14v3.500M8.500 19.800h7" /></>,
  spark: t => <Path d="M12 3.500l1.900 5.600 5.600 1.900-5.600 1.900L12 18.500l-1.900-5.600L4.500 11l5.600-1.900z" fill={t} />,
  walk: () => <><Circle cx="13" cy="4.700" r="1.800" /><Path d="M9 20.500l2.300-5.300L13.500 17l1 3.500M11.300 15.200l1-6.200-3 1.300-.800 2.700M12.300 9l1.700 2.500 2.500.8" /></>,
  breath: () => <Path d="M3.500 9.500h10a2.700 2.700 0 1 0-2.700-2.700M3.500 13h14.300a2.700 2.700 0 1 1-2.700 2.700M3.500 16.500h7a2.200 2.200 0 1 1-2.200 2.200" />,
  send: t => <Path d="M20 4.500L10.800 13.700M20 4.500l-5.500 15-3.700-5.800-5.800-3.700z" fill={t} />,
  gear: t => <><Path d="M4 8h9M17.500 8H20M4 16h2.500M11 16h9" /><Circle cx="15.200" cy="8" r="2.300" fill={t} /><Circle cx="8.800" cy="16" r="2.300" fill={t} /></>,
  phone: t => <><Rect x="3" y="6" width="18" height="12" rx="4" fill={t} /><Circle cx="12" cy="11" r="1.900" /><Path d="M8.700 15.300c1.500-1.700 5.100-1.700 6.600 0" /></>,
  calendar: t => <><Rect x="4" y="5.500" width="16" height="14.500" rx="4.500" fill={t} /><Path d="M8.500 3.500v3.600M15.500 3.500v3.600M4 10.500h16" /></>,
  lock: t => <><Rect x="5.500" y="10.500" width="13" height="9.500" rx="3.500" fill={t} /><Path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500" /></>,
  sound: t => <><Path d="M4 10v4c0 .6.400 1 1 1h2.600l3.700 3.200c.6.500 1.500.1 1.500-.7V6.500c0-.8-.900-1.200-1.500-.7L7.600 9H5c-.6 0-1 .4-1 1z" fill={t} /><Path d="M16 9.300a4 4 0 0 1 0 5.400M18.500 6.800a7.500 7.500 0 0 1 0 10.400" /></>,
  share: () => <Path d="M12 14.500V4M8.300 7.300L12 3.700l3.700 3.600M6.500 11.500H6a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4.500a2 2 0 0 0-2-2h-.5" />,
  star: t => <Path d="M12 4l2.400 4.900 5.400.8-3.900 3.800.9 5.400L12 16.400l-4.800 2.500.9-5.400-3.900-3.800 5.400-.8z" fill={t} />,
  target: t => <><Circle cx="12" cy="12" r="8.500" fill={t} /><Circle cx="12" cy="12" r="4.700" /><Circle cx="12" cy="12" r=".9" fill="currentColor" /></>,
  arrow: () => <Path d="M12 19V5.5M6 11.200l6-6 6 6" />,
  redo: () => <Path d="M5 5.500v4.300h4.300M5.300 9.700a7.600 7.600 0 1 1-1 4.300" />,
  more: () => <Path d="M6 12h.01M12 12h.01M18 12h.01" strokeWidth="3.4" />,
  search: t => <><Circle cx="10.800" cy="10.800" r="6.300" fill={t} /><Path d="M15.500 15.500l4.500 4.500" /></>,
  wood: t => <><Rect x="4" y="7" width="16" height="10" rx="5" fill={t} /><Circle cx="15.500" cy="12" r="2" /><Path d="M7.500 10.500h3M7.500 13.500h2" /></>,
  drop: t => <Path d="M12 3.800c3 3.700 5.700 6.600 5.700 10a5.700 5.700 0 0 1-11.400 0c0-3.400 2.700-6.300 5.700-10z" fill={t} />,
  glass: t => <Path d="M6.500 4h11l-1.300 14.300a2 2 0 0 1-2 1.700H9.800a2 2 0 0 1-2-1.700zM7.200 11c3 1.400 6.600-1.400 9.600 0" fill={t} />,
  feather: t => <Path d="M5 19.500C6 11 10 5.500 19.500 4.500 19.500 12 15 16.500 8 16.500M5 19.500l8-8.500" fill={t} />,
};
export type IconName = keyof typeof I;
export function Icon({n, s = 24, c = C.ink, tint = 0.18, w = 1.9}: {n: string; s?: number; c?: string; tint?: number; w?: number}) {
  const m = c.match(/^#(..)(..)(..)$/), t = m && tint ? `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${tint})` : 'none';
  return <Svg width={s} height={s} viewBox="0 0 24 24" color={c} fill="none"><G stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">{(I[n] || I.spark)(t)}</G></Svg>;
}
/* the AdaMade mark, from the website */
export function Mark({s = 56, bg = true}: {s?: number; bg?: boolean}) {
  return <Svg width={s} height={s} viewBox="0 0 120 120"><G transform="rotate(-16 60 60)"><Rect x="14" y="32" width="18" height="56" rx="9" fill="#fff" /><Rect x="88" y="32" width="18" height="56" rx="9" fill="#fff" /><Path d="M30 60C40.900 76 49.100 76 60 60S79.100 44 90 60" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" /></G></Svg>;
}
