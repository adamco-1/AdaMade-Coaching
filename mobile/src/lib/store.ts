import AsyncStorage from '@react-native-async-storage/async-storage';
import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import type {AuraId} from '../theme';
import {Ans, DAYS, EXI, PlanDay, TierId, TIERS, buildPlan, parseRx, restFor} from './data';
import {DAY, Session, SetLog, addDays, daysFromToday, daysWithToday, dow, lastSets, lvl, monday, parseYmd, prOf, recOf, seedHist, seedLogs, stats, ymd} from './stats';

export type GlowKind = 'train' | 'breath' | 'soft';
export type Reward = {kind: 'aura'; id: AuraId} | {kind: 'xp'; n: number} | {kind: 'soft'};
export type LiveSet = SetLog & {ok?: boolean};
export type LiveEx = {id: string; rx: string; sets: LiveSet[]};
export type Live = {name: string; day: number | null; t0: number; xi: number; ex: LiveEx[]; xp: number; restEnd: number | null; restDur: number};
export type Msg = {id: string; who: 'coach' | 'me'; text?: string; at: number; audio?: string; clip?: string};
export type Pack = 'soft' | 'glass' | 'water' | 'wood';
export type HomeKind = 'orb' | 'path' | 'score';
type Little = {breathe?: boolean; move?: boolean; drop?: boolean; opened?: boolean};

export type State = {
  ready: boolean;
  onboarded: boolean; sample: boolean; name: string; ans: Ans; tier: TierId; bill: 'weekly' | 'monthly'; joined: string; planned?: string; wd: number[];
  hist: Session[]; xp: number; logs: {d: string; kg: number}[]; done: Record<string, number>;
  glow: Record<string, GlowKind>; bestGlow: number; softDays: number; softNote: number; little: Record<string, Little>;
  auras: AuraId[]; aura: AuraId; bubbles: number; opened: number; monthly: string[];
  seen: number[]; live: Live | null; last: Session | null;
  pack: Pack; soundOn: boolean; hapticsOn: boolean; home: HomeKind; calm: boolean;
  msgs: Msg[]; formUsed: number; checkin: string | null; booked: boolean; status: 'active' | 'cancelled'; goalDays: number;
  set: (p: Partial<State>) => void;
  startSample: () => void;
  finishOnboarding: (name: string, ans: Ans, goalDays: number) => void;
  replan: (ans: Ans) => void;
  reset: () => void;
  rollover: () => void;
  markGlow: (k: GlowKind) => void;
  doLittle: (k: 'breathe' | 'move' | 'drop') => boolean;
  addXp: (n: number) => void;
  begin: (day: number) => void;
  logSet: (xi: number, si: number, s: SetLog) => {pr: [string, string] | null; xp: number};
  undoSet: (xi: number, si: number) => void;
  swapEx: (xi: number, id: string) => void;
  addEx: (id: string) => void;
  setLive: (p: Partial<Live>) => void;
  finish: () => Session | null;
  setEffort: (n: number) => void;
  discard: () => void;
  openBubble: () => Reward;
  logWeight: (kg: number) => void;
  say: (m: Omit<Msg, 'id' | 'at'>) => void;
};

const POOL: Reward[] = [{kind: 'aura', id: 'lagoon'}, {kind: 'xp', n: 60}, {kind: 'soft'}, {kind: 'aura', id: 'blossom'}, {kind: 'xp', n: 80}, {kind: 'soft'}, {kind: 'aura', id: 'moss'}, {kind: 'xp', n: 120}, {kind: 'aura', id: 'ember'}, {kind: 'soft'}];
const DEF: Ans = {goal: 'muscle', level: 'intermediate', kit: 'home', days: '4', len: '45', sleep: 'mid'};
const base = () => ({
  onboarded: false, sample: false, name: '', ans: DEF, tier: 'vip' as TierId, bill: 'monthly' as const, joined: ymd(Date.now()), planned: ymd(Date.now()), wd: DAYS['4'],
  hist: [] as Session[], xp: 0, logs: [] as {d: string; kg: number}[], done: {} as Record<string, number>,
  glow: {} as Record<string, GlowKind>, bestGlow: 0, softDays: 2, softNote: 0, little: {} as Record<string, Little>,
  auras: ['dawn'] as AuraId[], aura: 'dawn' as AuraId, bubbles: 0, opened: 0, monthly: [] as string[],
  seen: [] as number[], live: null as Live | null, last: null as Session | null, goalDays: 7,
  msgs: [] as Msg[], formUsed: 0, checkin: null as string | null, booked: false, status: 'active' as const,
});
const H = 36e5;
const sampleMsgs = (n: string): Msg[] => [
  {id: 'm1', who: 'coach', at: Date.now() - 50 * H, text: `Morning, ${n}. Your floor press moved up again this week. Keep the lowering slow and leave one rep in the tank.`},
  {id: 'm2', who: 'me', at: Date.now() - 49 * H, text: 'Left shoulder felt a bit tight on the last set.'},
  {id: 'm3', who: 'coach', at: Date.now() - 48 * H, text: 'Thank you for telling me. Tuck your elbows a little closer and take ten seconds more between reps. Send me one side-on clip and I will check it.'},
  {id: 'm4', who: 'coach', at: Date.now() - 20 * H, audio: 'rain', text: 'Your Sunday message'},
];
const id = () => Math.random().toString(36).slice(2, 9);

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      ready: false, ...base(), pack: 'soft', soundOn: true, hapticsOn: true, home: 'orb', calm: false,
      set: p => set(p),
      startSample: () => {
        const ans = DEF, wd = daysWithToday(ans.days), hist = seedHist(ans, wd), xp = hist.reduce((a, h) => a + h.xp, 0) + 340;
        const glow: Record<string, GlowKind> = {}, tr = new Set(hist.map(h => ymd(h.t0)));
        for (let i = 12; i >= 1; i--) { const k = ymd(addDays(Date.now(), -i)); glow[k] = tr.has(k) ? 'train' : i === 9 ? 'soft' : 'breath'; }
        const mon = ymd(monday()), done: Record<string, number> = {};
        wd.forEach((d, i) => { if (d < dow()) done[mon + '.' + i] = 1; });
        set({...base(), onboarded: true, sample: true, name: 'Sam', ans, wd, hist, xp, logs: seedLogs(), done, glow, bestGlow: 21, joined: ymd(Date.now() - 63 * DAY), planned: ymd(Date.now() - 63 * DAY), msgs: sampleMsgs('Sam'), formUsed: 2, goalDays: 14});
      },
      finishOnboarding: (name, ans, goalDays) => {
        const wd = daysFromToday(ans.days);
        set({...base(), onboarded: true, name, ans, wd, goalDays, glow: {[ymd(Date.now())]: 'breath'}, little: {[ymd(Date.now())]: {breathe: true}}, bestGlow: 1, xp: 20,
          msgs: [{id: 'm1', who: 'coach', at: Date.now(), text: `Welcome in, ${name}. Your first programme is ready. Take the first session slowly and tell me how it felt.`}]});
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
        const glow = {...g, [t]: k}, n = glowCount(glow), auras = [...get().auras];
        if (n >= 30 && !auras.includes('midnight')) auras.push('midnight');
        set({glow, bestGlow: Math.max(get().bestGlow, n), auras, bubbles: get().bubbles + (MILES.includes(n) ? 1 : 0)});
        const mk = t.slice(0, 7), mc = Object.keys(glow).filter(d => d.startsWith(mk)).length;
        if (mc >= MONTH_GOAL && !get().monthly.includes(mk)) set({monthly: [...get().monthly, mk], auras: [...new Set([...get().auras, 'frost' as AuraId])]});
      },
      doLittle: k => {
        const t = ymd(Date.now()), l = get().little[t] || {}; if (l[k]) return false;
        const nl = {...l, [k]: true}, all = nl.breathe && nl.move && nl.drop;
        set({little: {...get().little, [t]: nl}, bubbles: get().bubbles + (all ? 1 : 0)});
        return !!all;
      },
      addXp: n => set({xp: get().xp + n}),
      begin: day => {
        const s = get(), p = buildPlan(s.ans)[day];
        const ex: LiveEx[] = p.ex.map(e => ({id: e.id, rx: e.rx, sets: Array.from({length: parseRx(e.rx).n}, () => ({}))}));
        set({live: {name: p.name, day, t0: Date.now(), xi: 0, ex, xp: 0, restEnd: null, restDur: restFor(s.ans.goal)}});
      },
      logSet: (xi, si, v) => {
        const s = get(), L = s.live!; const e = L.ex[xi];
        const bar = recOf(s.hist, e.id, e.sets.filter((x, i) => x.ok && i !== si)), pr = prOf(e.id, v, bar), xp = 10 + (pr ? 50 : 0);
        const ex = L.ex.map((x, i) => (i === xi ? {...x, sets: x.sets.map((q, j) => (j === si ? {...v, pr: pr ? pr[0] : undefined, ok: true} : q))} : x));
        const left = ex.some(x => x.sets.some(q => !q.ok)), rest = restFor(s.ans.goal);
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
      setLive: p => { const L = get().live; if (L) set({live: {...L, ...p}}); },
      finish: () => {
        const s = get(), L = s.live; if (!L) return null;
        const ex = L.ex.map(e => ({id: e.id, sets: e.sets.filter(q => q.ok).map(({ok, ...q}) => q)})).filter(e => e.sets.length);
        if (!ex.length) { set({live: null}); return null; }
        const h: Session = {id: 'h' + Date.now(), t0: L.t0, dur: (Date.now() - L.t0) / 1000, name: L.name, day: L.day, ex, xp: L.xp + 100};
        const mon = ymd(monday()), done = {...s.done}; if (L.day != null) done[mon + '.' + L.day] = 1;
        const week = buildPlan(s.ans).every((_, i) => done[mon + '.' + i]) && !buildPlan(s.ans).every((_, i) => s.done[mon + '.' + i]);
        set({live: null, last: h, hist: [...s.hist, h], xp: s.xp + h.xp, done, bubbles: s.bubbles + (week ? 1 : 0)});
        get().markGlow('train'); get().doLittle('move');
        return h;
      },
      setEffort: n => { const l = get().last; if (!l) return; const h = {...l, effort: n}; set({last: h, hist: get().hist.map(x => (x.id === h.id ? h : x))}); },
      discard: () => set({live: null}),
      openBubble: () => {
        const s = get(); let r = POOL[s.opened % POOL.length];
        if (r.kind === 'aura' && s.auras.includes(r.id)) r = {kind: 'xp', n: 100};
        set({bubbles: Math.max(0, s.bubbles - 1), opened: s.opened + 1,
          ...(r.kind === 'aura' ? {auras: [...s.auras, r.id]} : r.kind === 'xp' ? {xp: s.xp + r.n} : {softDays: Math.min(4, s.softDays + 1)})});
        return r;
      },
      logWeight: kg => { const t = ymd(Date.now()); set({logs: [...get().logs.filter(l => l.d !== t), {d: t, kg}]}); },
      say: m => set({msgs: [...get().msgs, {...m, id: id(), at: Date.now()}]}),
    }),
    {name: 'adamade-app-1', storage: createJSONStorage(() => AsyncStorage), partialize: ({ready, ...s}) => s as State, onRehydrateStorage: () => () => useApp.setState({ready: true})},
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
export const nextBubble = (n: number) => MILES.find(m => m > n) || n + 30;
export const tierOf = (s: {tier: TierId}) => TIERS.find(t => t.id === s.tier)!;
export const weekNo = (s: {tier: TierId; joined: string}) => Math.min(tierOf(s).weeks, Math.max(1, Math.ceil((Date.now() - +parseYmd(s.joined) + 1) / (7 * DAY))));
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
export const littleOf = (s: State): Little => s.little[ymd(Date.now())] || {};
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
