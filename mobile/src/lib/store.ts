import AsyncStorage from '@react-native-async-storage/async-storage';
import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import {LIGHTS, LightId} from '../theme';
import {Ans, DAYS, EXI, PlanDay, TierId, TIERS, buildPlan, parseRx} from './data';
import {DAY, Session, SetLog, addDays, daysFromToday, daysWithToday, dow, lastSets, lvl, monday, parseYmd, prOf, recOf, seedHist, seedLogs, stats, ymd} from './stats';

export type GlowKind = 'train' | 'breath' | 'soft';
export type Reward = {kind: 'light'; id: LightId} | {kind: 'xp'; n: number} | {kind: 'soft'};
export type LiveSet = SetLog & {ok?: boolean};
export type LiveEx = {id: string; rx: string; sets: LiveSet[]};
export type Live = {name: string; day: number | null; t0: number; xi: number; ex: LiveEx[]; xp: number; restEnd: number | null; restDur: number};
export type Pack = 'soft' | 'glass' | 'water' | 'wood';
type Dials = {breathe?: boolean; move?: boolean; fuel?: boolean};

export type State = {
  ready: boolean;
  onboarded: boolean; sample: boolean; name: string; ans: Ans; tier: TierId; bill: 'weekly' | 'monthly'; joined: string; planned?: string; wd: number[];
  hist: Session[]; xp: number; logs: {d: string; kg: number}[]; done: Record<string, number>;
  glow: Record<string, GlowKind>; bestGlow: number; softDays: number; softNote: number; dials: Record<string, Dials>; fuel: Record<string, number>; goalKg: number | null;
  lights: LightId[]; light: LightId; waiting: number; opened: number; monthly: string[];
  live: Live | null; last: Session | null;
  tips: number /* how often the hint on the rulers was shown */; restSecs: number /* the rest after every set, one minute until you change it */; pack: Pack; soundOn: boolean; hapticsOn: boolean; calm: boolean;
  status: 'active' | 'cancelled'; goalDays: number;
  set: (p: Partial<State>) => void;
  startSample: () => void;
  finishOnboarding: (name: string, ans: Ans, goalDays: number) => void;
  replan: (ans: Ans) => void;
  reset: () => void;
  rollover: () => void;
  markGlow: (k: GlowKind) => void;
  close: (k: 'breathe' | 'move' | 'fuel') => boolean;
  addFuel: (g: number) => void;
  moveDay: (i: number, d: number) => void;
  beginFree: (id: string) => void;
  addXp: (n: number) => void;
  begin: (day: number) => void;
  logSet: (xi: number, si: number, s: SetLog) => {pr: [string, string] | null; xp: number};
  undoSet: (xi: number, si: number) => void;
  swapEx: (xi: number, id: string) => void;
  addEx: (id: string) => void;
  addSet: (xi: number) => void;
  setLive: (p: Partial<Live>) => void;
  finish: () => Session | null;
  setEffort: (n: number) => void;
  discard: () => void;
  openLight: () => Reward;
  logWeight: (kg: number) => void;
};

const POOL: Reward[] = [{kind: 'light', id: 'blossom'}, {kind: 'xp', n: 60}, {kind: 'soft'}, {kind: 'light', id: 'moss'}, {kind: 'xp', n: 80}, {kind: 'light', id: 'solar'}, {kind: 'soft'}, {kind: 'xp', n: 120}, {kind: 'light', id: 'silver'}, {kind: 'soft'}];
const DEF: Ans = {goal: 'muscle', level: 'intermediate', kit: 'home', days: '4', len: '45', sleep: 'mid'};
const base = () => ({
  onboarded: false, sample: false, name: '', ans: DEF, tier: 'vip' as TierId, bill: 'monthly' as const, joined: ymd(Date.now()), planned: ymd(Date.now()), wd: DAYS['4'],
  hist: [] as Session[], xp: 0, logs: [] as {d: string; kg: number}[], done: {} as Record<string, number>,
  glow: {} as Record<string, GlowKind>, bestGlow: 0, softDays: 2, softNote: 0, dials: {} as Record<string, Dials>, fuel: {} as Record<string, number>, goalKg: null as number | null,
  lights: ['lantern', 'dusk', 'tide', 'ember'] as LightId[], light: 'lantern' as LightId, waiting: 0, opened: 0, monthly: [] as string[],
  live: null as Live | null, last: null as Session | null, goalDays: 7,
  status: 'active' as const,
});
/* the sample client: every milestone reached and every light earned */
function sam(ans: Ans = DEF, wd = daysWithToday(ans.days)) {
  const hist = seedHist(ans, wd), glow: Record<string, GlowKind> = {}, dials: Record<string, Dials> = {}, tr = new Set(hist.map(h => ymd(h.t0))), mon = ymd(monday()), done: Record<string, number> = {}, start = ymd(addDays(monday(), -49)), full: Record<string, number> = {};
  for (let i = 34; i >= 1; i--) { const k = ymd(addDays(Date.now(), -i)); glow[k] = tr.has(k) ? 'train' : i === 23 ? 'soft' : 'breath'; if (glow[k] === 'train') dials[k] = {breathe: true, move: true, fuel: true}; full[k.slice(0, 7)] = (full[k.slice(0, 7)] || 0) + 1; }
  wd.forEach((d, i) => { if (d < dow()) done[mon + '.' + i] = 1; });
  return {onboarded: true, sample: true, name: 'Sam', ans, wd, hist, xp: hist.reduce((a, h) => a + h.xp, 0) + 340, logs: seedLogs(), done, glow, dials, bestGlow: 34, joined: start, planned: start, goalDays: 14, goalKg: 80, waiting: 0, opened: POOL.length, lights: Object.keys(LIGHTS) as LightId[], monthly: Object.keys(full).filter(m => full[m] >= MONTH_GOAL)};
}
export const useApp = create<State>()(
  persist(
    (set, get) => ({
      ready: false, ...base(), restSecs: 60, tips: 0, pack: 'soft', soundOn: true, hapticsOn: true, calm: false,
      set: p => set(p),
      startSample: () => {
        set({...base(), ...sam()});
      },
      finishOnboarding: (name, ans, goalDays) => {
        const wd = daysFromToday(ans.days);
        set({...base(), onboarded: true, name, ans, wd, goalDays, glow: {[ymd(Date.now())]: 'breath'}, dials: {[ymd(Date.now())]: {breathe: true}}, bestGlow: 1, xp: 20});
      },
      replan: ans => set({ans, onboarded: true, wd: daysFromToday(ans.days), done: {}, live: null, planned: ymd(Date.now())}),
      reset: () => set({...base()}),
      rollover: () => {
        const g = {...get().glow}; let soft = get().softDays, used = 0;
        const keys = Object.keys(g).sort(); if (!keys.length) return;
        const last = parseYmd(keys[keys.length - 1]), gap = Math.round((+parseYmd(ymd(Date.now())) - +last) / DAY) - 1;
        if (gap > 0 && gap <= soft) { for (let i = 1; i <= gap; i++) { g[ymd(addDays(last, i))] = 'soft'; soft--; used++; } }
        if (used) set({glow: g, softDays: soft, softNote: used});
      },
      markGlow: k => {
        const t = ymd(Date.now()), g = get().glow; if (g[t] === 'train' || g[t] === k) return;
        const glow = {...g, [t]: k}, n = glowCount(glow), lights = [...get().lights];
        if (n >= 30 && !lights.includes('midnight')) lights.push('midnight');
        set({glow, bestGlow: Math.max(get().bestGlow, n), lights, waiting: get().waiting + (MILES.includes(n) ? 1 : 0)});
        const mk = t.slice(0, 7), mc = Object.keys(glow).filter(d => d.startsWith(mk)).length;
        if (mc >= MONTH_GOAL && !get().monthly.includes(mk)) set({monthly: [...get().monthly, mk], lights: [...new Set([...get().lights, 'frost' as LightId])]});
      },
      close: k => {
        const t = ymd(Date.now()), l = get().dials[t] || {}; if (l[k]) return false;
        const nl = {...l, [k]: true}, all = !!(nl.breathe && nl.move && nl.fuel);
        set({dials: {...get().dials, [t]: nl}, waiting: get().waiting + (all ? 1 : 0)});
        return all;
      },
      addFuel: g => { const t = ymd(Date.now()), v = Math.max(0, (get().fuel[t] || 0) + g); set({fuel: {...get().fuel, [t]: v}}); if (v >= proteinOf(get())) get().close('fuel'); },
      moveDay: (i, d) => { const wd = [...get().wd], j = wd.indexOf(d); if (j >= 0) wd[j] = wd[i]; wd[i] = d; set({wd}); },
      beginFree: nid => { const s = get(); set({live: {name: 'Free session', day: null, t0: Date.now(), xi: 0, ex: [], xp: 0, restEnd: null, restDur: s.restSecs}}); get().addEx(nid); },
      addXp: n => set({xp: get().xp + n}),
      begin: day => {
        const s = get(), p = buildPlan(s.ans)[day];
        const ex: LiveEx[] = p.ex.map(e => ({id: e.id, rx: e.rx, sets: Array.from({length: parseRx(e.rx).n}, () => ({}))}));
        set({live: {name: p.name, day, t0: Date.now(), xi: 0, ex, xp: 0, restEnd: null, restDur: s.restSecs}});
      },
      logSet: (xi, si, v) => {
        const s = get(), L = s.live!; const e = L.ex[xi];
        const bar = recOf(s.hist, e.id, e.sets.filter((x, i) => x.ok && i !== si)), pr = prOf(e.id, v, bar), xp = 10 + (pr ? 50 : 0);
        const ex = L.ex.map((x, i) => (i === xi ? {...x, sets: x.sets.map((q, j) => (j === si ? {...v, pr: pr ? pr[0] : undefined, ok: true} : q))} : x));
        const left = ex.some(x => x.sets.some(q => !q.ok)), rest = s.restSecs;
        set({live: {...L, ex, xp: L.xp + xp, restEnd: left ? Date.now() + rest * 1000 : null, restDur: rest}});
        return {pr, xp};
      },
      undoSet: (xi, si) => {
        const L = get().live!; const q = L.ex[xi].sets[si]; if (!q.ok) return;
        set({live: {...L, restEnd: null, xp: Math.max(0, L.xp - 10 - (q.pr ? 50 : 0)), ex: L.ex.map((x, i) => (i === xi ? {...x, sets: x.sets.map((z, j) => (j === si ? {...z, ok: false, pr: undefined} : z))} : x))}});
      },
      swapEx: (xi, nid) => {
        const L = get().live!; const t = EXI[nid].t, rx = t === 't' ? '3 × 30 s' : t === 'd' || t === 'm' ? '3 × 40 m' : L.ex[xi].rx.match(/ (s|m)\b/) ? '3 × 10' : L.ex[xi].rx;
        set({live: {...L, ex: L.ex.map((x, i) => (i === xi ? {id: nid, rx, sets: Array.from({length: parseRx(rx).n}, () => ({}))} : x))}});
      },
      addEx: nid => {
        const L = get().live!; const t = EXI[nid].t, rx = t === 't' ? '3 × 30 s' : t === 'd' || t === 'm' ? '3 × 40 m' : '3 × 10';
        set({live: {...L, ex: [...L.ex, {id: nid, rx, sets: Array.from({length: 3}, () => ({}))}]}});
      },
      addSet: xi => { const L = get().live!; set({live: {...L, ex: L.ex.map((x, i) => (i === xi ? {...x, sets: [...x.sets, {}]} : x))}}); },
      setLive: p => { const L = get().live; if (L) set({live: {...L, ...p}}); },
      finish: () => {
        const s = get(), L = s.live; if (!L) return null;
        const ex = L.ex.map(e => ({id: e.id, sets: e.sets.filter(q => q.ok).map(({ok, ...q}) => q)})).filter(e => e.sets.length);
        if (!ex.length) { set({live: null}); return null; }
        const h: Session = {id: 'h' + Date.now(), t0: L.t0, dur: (Date.now() - L.t0) / 1000, name: L.name, day: L.day, ex, xp: L.xp + 100};
        const mon = ymd(monday()), done = {...s.done}; if (L.day != null) done[mon + '.' + L.day] = 1;
        const week = buildPlan(s.ans).every((_, i) => done[mon + '.' + i]) && !buildPlan(s.ans).every((_, i) => s.done[mon + '.' + i]);
        set({live: null, last: h, hist: [...s.hist, h], xp: s.xp + h.xp, done, waiting: s.waiting + (week ? 1 : 0)});
        get().markGlow('train'); get().close('move');
        return h;
      },
      setEffort: n => { const l = get().last; if (!l) return; const h = {...l, effort: n}; set({last: h, hist: get().hist.map(x => (x.id === h.id ? h : x))}); },
      discard: () => set({live: null}),
      openLight: () => {
        const s = get(); let r = POOL[s.opened % POOL.length];
        if (r.kind === 'light' && s.lights.includes(r.id)) r = {kind: 'xp', n: 100};
        set({waiting: Math.max(0, s.waiting - 1), opened: s.opened + 1,
          ...(r.kind === 'light' ? {lights: [...s.lights, r.id]} : r.kind === 'xp' ? {xp: s.xp + r.n} : {softDays: Math.min(4, s.softDays + 1)})});
        return r;
      },
      logWeight: kg => { const t = ymd(Date.now()); set({logs: [...get().logs.filter(l => l.d !== t), {d: t, kg}]}); },
    }),
    {name: 'adamade-app-2', version: 2,
      /* Lantern joined in version 1. Whoever was still on the first light moves to it, and keeps every light they have */
      migrate: (old: any, v) => { const o = (v < 1 && old ? {...old, restSecs: 60, tips: 0, lights: ['lantern', ...(old.lights || []).filter((l: string) => l !== 'lantern')], light: !old.light || old.light === 'dusk' ? 'lantern' : old.light} : old);
        /* version 2: Sam has reached every milestone. What you did yourself as Sam stays: seeded sessions start on a whole minute, real ones do not */
        if (v < 2 && o?.sample) { const S = sam(o.ans, o.wd), own = (o.hist || []).filter((h: Session) => h.t0 % 60000); return {...o, ...S, hist: [...S.hist, ...own].sort((a, b) => a.t0 - b.t0), xp: S.xp + own.reduce((a: number, h: Session) => a + h.xp, 0), logs: o.logs, goalKg: o.goalKg, done: {...S.done, ...o.done}, glow: {...S.glow, ...o.glow}, dials: {...S.dials, ...o.dials}, waiting: o.waiting || 0}; }
        return o; },
      storage: createJSONStorage(() => AsyncStorage), partialize: ({ready, ...s}) => s as State, onRehydrateStorage: () => () => useApp.setState({ready: true})},
  ),
);

/* ---------- derived ---------- */
export const MONTH_GOAL = 15;
export function glowCount(g: Record<string, GlowKind>) {
  let n = 0, d = parseYmd(ymd(Date.now())); if (!g[ymd(d)]) d = addDays(d, -1);
  while (g[ymd(d)]) { n++; d = addDays(d, -1); }
  return n;
}
const MILES = [3, 7, 14, 21, 30, 45, 60, 90, 120, 180, 365];
export const nextMile = (n: number) => MILES.find(m => m > n) || n + 30;
export const tierOf = (s: {tier: TierId}) => TIERS.find(t => t.id === s.tier)!;
/* weeks run from Monday to Sunday everywhere. Week 1 is the one you joined in */
export const weekOne = (s: {joined: string}) => { const d = parseYmd(s.joined); return addDays(d, -dow(d)); };
export const weekNo = (s: {tier: TierId; joined: string}) => Math.min(tierOf(s).weeks, Math.max(1, Math.round((+monday() - +weekOne(s)) / (7 * DAY)) + 1));
export type Today = {plan: PlanDay[]; wd: number[]; todayIdx: number; doneToday: boolean; next: number; nextIn: number; doneN: number; doneMap: boolean[]; rest: boolean};
export function todayOf(s: State): Today {
  const plan = buildPlan(s.ans), mon = ymd(monday()), t = dow(), doneMap = plan.map((_, i) => !!s.done[mon + '.' + i]), todayIdx = s.wd.indexOf(t);
  const trained = s.hist.some(h => ymd(h.t0) === ymd(Date.now()));
  /* a day earlier this week can be caught up, unless the plan only began this week */
  const fresh = (s.planned || s.joined) >= mon, wait = (i: number) => (s.wd[i] >= t ? s.wd[i] - t : fresh ? s.wd[i] + 7 - t : 0), rank = (i: number) => (s.wd[i] >= t ? s.wd[i] - t : 10 + s.wd[i]);
  let next = plan.map((_, i) => i).filter(i => !doneMap[i]).sort((a, b) => rank(a) - rank(b))[0] ?? -1, nextIn = next < 0 ? 0 : wait(next);
  if (next < 0) { next = s.wd.indexOf(Math.min(...s.wd)); nextIn = s.wd[next] + 7 - t; }
  return {plan, wd: s.wd, todayIdx, doneToday: trained, next, nextIn, doneN: doneMap.filter(Boolean).length, doneMap, rest: todayIdx < 0};
}
export const dialsOf = (s: State): Dials => s.dials[ymd(Date.now())] || {};
export const kgOf = (s: Pick<State, 'logs'>) => (s.logs.length ? s.logs[s.logs.length - 1].kg : 75);
/* the website's own sum: 1.8 g of protein for every kilo, to the nearest 5 */
export const proteinOf = (s: Pick<State, 'logs'>) => Math.round((kgOf(s) * 1.8) / 5) * 5;
export const energyOf = (s: Pick<State, 'logs' | 'ans'>) => Math.round((kgOf(s) * 30 * (({fat: 0.85, muscle: 1.1} as Record<string, number>)[s.ans.goal] || 1)) / 50) * 50;
export const levelOf = (s: {xp: number}) => ({n: lvl(s.xp), into: s.xp % 500, left: 500 - (s.xp % 500)});
/* where the wheels start: last time, nudged up when you hit the top of the range */
export function suggest(s: State, id: string, rx: string, si: number, done: LiveSet[]): SetLog {
  const x = EXI[id], p = parseRx(rx), ls = lastSets(s.hist, id), prev = done.filter(q => q.ok).slice(-1)[0], ref = ls ? ls[Math.min(si, ls.length - 1)] : null;
  if (prev) return {kg: prev.kg, r: prev.r, sec: prev.sec, m: prev.m};
  if (x.t === 't') return {sec: ref?.sec || p.sec || 30};
  if (x.t === 'd') return {kg: ref?.kg || 16, m: ref?.m || p.m || 40};
  if (x.t === 'm') return {m: ref?.m || p.m || 20};
  if (x.t === 'b') return {r: ref?.r || p.lo || 8, kg: ref?.kg || 0};
  const top = ref && (ref.r || 0) >= (p.hi || 10);
  return {kg: ref ? (ref.kg || 0) + (top ? 2 : 0) : ({Barbell: 40, Dumbbell: 10, Kettlebell: 12, Cable: 25, Machine: 30} as Record<string, number>)[x.q] || 10, r: top ? p.lo || 8 : ref?.r || p.lo || 8};
}
export {stats};
