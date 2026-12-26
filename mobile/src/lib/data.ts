import {EXS} from './exs';

/* ---------- exercises ---------- */
export type ExType = 'w' | 'b' | 't' | 'd' | 'm';
export type Ex = {id: string; n: string; pose: string; imp: string; m: string[]; s: string[]; q: string; t: ExType; cue: string};
export const EXL: Ex[] = EXS.split('\n').filter(Boolean).map(l => {
  const [id, n, pose, imp, m, s, q, t, cue] = l.split('|');
  return {id, n, pose, imp: imp === '-' ? '' : imp, m: m.split(' ').filter(Boolean), s: (s || '').split(' ').filter(Boolean), q, t: t as ExType, cue};
});
export const EXI: Record<string, Ex> = Object.fromEntries(EXL.map(e => [e.id, e]));
const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');
const BYNAME: Record<string, Ex> = Object.fromEntries(EXL.map(e => [norm(e.n), e]));
export const exByName = (n: string): Ex | undefined => BYNAME[norm(n)] || EXL.find(e => norm(e.n).startsWith(norm(n)) || norm(n).startsWith(norm(e.n)));

export const MUSCLE: Record<string, string> = {chest: 'Chest', triceps: 'Triceps', shoulders: 'Shoulders', biceps: 'Biceps', forearms: 'Forearms', lats: 'Lats', upperback: 'Upper back', lowerback: 'Lower back', abs: 'Abs', obliques: 'Obliques', quads: 'Quads', hamstrings: 'Hamstrings', glutes: 'Glutes', calves: 'Calves', full: 'Full body', cardio: 'Cardio'};
/* the colours of the body graph. No two are alike, also for people who are colour-blind (tested with normal, red-blind and green-blind sight) */
export const GRP6: [string, string, string, string[]][] = [
  ['chest', 'Chest', '#CE4B83', ['chest']],
  ['back', 'Back', '#3781D9', ['lats', 'upperback', 'lowerback']],
  ['shoulders', 'Shoulders', '#F5DA71', ['shoulders']],
  ['arms', 'Arms', '#65BE99', ['biceps', 'triceps', 'forearms']],
  ['core', 'Core', '#F18100', ['abs', 'obliques']],
  ['legs', 'Legs', '#CFA8F4', ['quads', 'hamstrings', 'glutes', 'calves']],
];

/* ---------- coaching plans ---------- */
export type TierId = 'essential' | 'transform' | 'vip';
export const TIERS = [
  {id: 'essential' as TierId, name: 'Essential', role: 'For self-starters who want a plan that works and someone keeping them on track.', w: 19, mo: 61, weeks: 12, texts: 2, reviews: 0, call: 0,
    items: ['A 12-week program written for your goal and equipment', 'Program updated every month as you progress', 'Check-in texts from me twice a week']},
  {id: 'transform' as TierId, name: 'The Transformation', role: 'For people who want a coach watching their form and adjusting their plan every week.', w: 39, mo: 125, weeks: 16, texts: 4, reviews: 3, call: 10,
    items: ['A 16-week program, fully personalised', 'Check-in texts four times a week', 'A new ASMR coaching message every week', '3 video form checks a month', 'Weekly 10-minute 1:1 video check-in, in ASMR style']},
  {id: 'vip' as TierId, name: 'VIP ASMR Experience', role: 'My full attention, for the fastest progress. Training, nutrition, sleep and mindset, all coached 1:1.', w: 49, mo: 157, weeks: 16, texts: 4, reviews: 8, call: 30,
    items: ['Program updated every 2 weeks', 'Personalised calorie and protein targets', 'Sleep, lifestyle and mindset coaching', 'Priority messaging with me', 'Personalised ASMR audio for motivation and sleep', '8 video form checks a month', 'Feedback on every form check within 24 hours', 'Weekly 30-minute 1:1 video call, in ASMR style']},
];
export type Drop = {n: string; bg: [string, string]; i: string; t: string; b: string};
export const DROPS: Drop[] = [
  {n: 'Technique', bg: ['#8B6BFF', '#3D2BB8'], i: 'kettlebell', t: 'This week: own the lowering', b: 'Take three seconds to lower every squat. Slow and controlled is where the strength is built.'},
  {n: 'Form tip', bg: ['#9D8CF5', '#5B4FD6'], i: 'camera', t: 'Film from the side', b: 'Prop your phone at hip height, side on. Then send me one clean set on WhatsApp and I will check it.'},
  {n: 'Wind-down', bg: ['#2A8FB8', '#13355E'], i: 'moon', t: 'Seven minutes before sleep', b: 'Lights low and phone face down after this one. Better sleep tonight means a better session tomorrow.'},
  {n: 'Check-in', bg: ['#3FD0D4', '#1E8DA8'], i: 'chat', t: 'Send me your numbers', b: 'Your weight, the sessions you did and one win from the week. Message me on WhatsApp and I adjust your plan from there.'},
  {n: 'Fuel', bg: ['#8FD3C7', '#3F93A8'], i: 'bowl', t: 'Protein at every meal', b: 'Aim for a palm-sized portion three or four times a day. Simple, and it works.'},
  {n: 'Mindset', bg: ['#5C67FF', '#2B2F9E'], i: 'headphones', t: 'Miss a day, not a week', b: 'One missed session is noise. Two in a row is a pattern. Come back tomorrow.'},
];

/* ---------- the plan builder ---------- */
export type Ans = {goal: 'strength' | 'muscle' | 'fat' | 'fitness'; level: 'beginner' | 'intermediate' | 'advanced'; kit: 'gym' | 'home' | 'body'; days: '2' | '3' | '4' | '5'; len: '30' | '45' | '60'; sleep: 'low' | 'mid' | 'good'};
const LIB: Record<string, Record<string, string>> = {
  squat: {gym: 'Back squat', home: 'Goblet squat', body: 'Tempo squat'}, hinge: {gym: 'Romanian deadlift', home: 'Dumbbell RDL', body: 'Single-leg glute bridge'},
  pushH: {gym: 'Bench press', home: 'Dumbbell floor press', body: 'Push-up'}, pushV: {gym: 'Overhead press', home: 'Seated dumbbell press', body: 'Pike push-up'},
  pullH: {gym: 'Seated cable row', home: 'One-arm dumbbell row', body: 'Inverted row (under a table)'}, pullV: {gym: 'Lat pulldown', home: 'Dumbbell pullover', body: 'Prone Y-T raise'},
  lunge: {gym: 'Walking lunge', home: 'Reverse lunge', body: 'Split squat'}, core: {gym: 'Plank', home: 'Dead bug', body: 'Hollow hold'},
  carry: {gym: "Farmer's carry", home: 'Suitcase carry', body: 'Bear crawl'}, cond: {gym: 'Rower intervals', home: 'Dumbbell thrusters', body: 'Burpee intervals'},
};
export const KEYLIFTS = ['squat', 'pushH', 'hinge', 'pullH'];
export const libName = (k: string, kit: string) => LIB[k][kit];
const FIXED: Record<string, string> = {core: '3 × 30 s', carry: '3 × 40 m', cond: '6 × 30 s on, 30 s off'};
const SPLITS: Record<string, [string, string[]][]> = {
  2: [['Full body A', ['squat', 'pushH', 'pullH', 'hinge', 'core']], ['Full body B', ['hinge', 'pushV', 'pullV', 'lunge', 'carry']]],
  3: [['Full body A', ['squat', 'pushH', 'pullH', 'hinge', 'core']], ['Full body B', ['hinge', 'pushV', 'pullV', 'lunge', 'carry']], ['Full body C', ['lunge', 'pushH', 'pullV', 'squat', 'cond']]],
  4: [['Upper body A', ['pushH', 'pullH', 'pushV', 'pullV', 'core']], ['Lower body A', ['squat', 'hinge', 'lunge', 'core']], ['Upper body B', ['pushV', 'pullV', 'pushH', 'pullH', 'carry']], ['Lower body B', ['hinge', 'squat', 'lunge', 'carry']]],
  5: [['Upper body A', ['pushH', 'pullH', 'pushV', 'pullV', 'core']], ['Lower body A', ['squat', 'hinge', 'lunge', 'core']], ['Conditioning', ['cond', 'carry', 'lunge', 'core']], ['Upper body B', ['pushV', 'pullV', 'pushH', 'pullH', 'carry']], ['Lower body B', ['hinge', 'squat', 'lunge', 'carry']]],
};
/* weekday numbers, Monday is 0 */
export const DAYS: Record<string, number[]> = {2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5]};
const RX: Record<string, {s: number; r: string; rest: string}> = {strength: {s: 5, r: '5', rest: '2 to 3 minutes'}, muscle: {s: 4, r: '8–10', rest: '90 seconds'}, fat: {s: 3, r: '12–15', rest: '45 seconds'}, fitness: {s: 3, r: '10', rest: '60 seconds'}};
export type PlanEx = {id: string; n: string; rx: string};
export type PlanDay = {name: string; ex: PlanEx[]; focus: string};
export function buildPlan(p: Ans): PlanDay[] {
  const rx = RX[p.goal], sets = Math.max(2, rx.s + (p.level === 'beginner' ? -1 : p.level === 'advanced' ? 1 : 0)), cut = p.len === '30' ? 1 : 0, extra = p.len === '60';
  return SPLITS[p.days].map(([name, pats]) => {
    let l = pats.slice(0, pats.length - cut);
    if (extra && !l.includes('cond')) l = [...l, 'cond'];
    const ex = l.map(k => { const n = LIB[k][p.kit], x = exByName(n)!; return {id: x.id, n: x.n, rx: FIXED[k] || `${sets} × ${rx.r}`}; });
    return {name, ex, focus: name.startsWith('Upper') ? 'Press and pull' : name.startsWith('Lower') ? 'Squat and hinge' : name === 'Conditioning' ? 'Breath and stamina' : 'A bit of everything'};
  });
}
export function parseRx(rx: string): {n: number; lo?: number; hi?: number; sec?: number; m?: number} {
  const m = String(rx || '').match(/^(\d+)\s*×\s*(.+)$/);
  if (!m) return {n: 3, lo: 10, hi: 10};
  const n = +m[1], r = m[2];
  if (/\d+\s*s\b/.test(r)) return {n, sec: parseInt(r)};
  if (/\d+\s*m\b/.test(r)) return {n, m: parseInt(r)};
  const a = r.match(/(\d+)(?:\s*[–-]\s*(\d+))?/);
  return {n, lo: a ? +a[1] : 10, hi: a && a[2] ? +a[2] : a ? +a[1] : 10};
}

/* ---------- the quiz ---------- */
export const LABEL: Record<string, Record<string, string>> = {
  goal: {strength: 'Get stronger', muscle: 'Build muscle', fat: 'Lose fat', fitness: 'Get fitter'},
  level: {beginner: 'New to it', intermediate: 'Some experience', advanced: 'Experienced'},
  kit: {gym: 'Full gym', home: 'Dumbbells at home', body: 'Bodyweight only'},
  days: {2: '2 days', 3: '3 days', 4: '4 days', 5: '5 days'},
  len: {30: '30 minutes', 45: '45 minutes', 60: '60 minutes'},
  sleep: {low: 'Under 6 hours', mid: '6 to 7 hours', good: '7 hours or more'},
};

const HEAVY: [number, string, string][] = [[12000, 'a double-decker bus', 'double-decker buses'], [6000, 'an African elephant', 'African elephants'], [1000, 'a small car', 'small cars'], [450, 'a grand piano', 'grand pianos'], [100, 'a giant panda', 'giant pandas'], [30, 'a Labrador', 'Labradors']];
export function heavy(v: number) {
  const h = HEAVY.find(([w]) => v >= w);
  if (!h) return 'A strong start.';
  const n = Math.floor((v / h[0]) * 10) / 10;
  return n < 1.5 ? `About the weight of ${h[1]}` : `About the weight of ${n < 10 ? String(n).replace(/\.0$/, '') : Math.round(n)} ${h[2]}`;
}
