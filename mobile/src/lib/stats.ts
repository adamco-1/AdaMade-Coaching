import {Ans, DAYS, EXI, GRP6, buildPlan, parseRx} from './data';

export type SetLog = {kg?: number; r?: number; sec?: number; m?: number; pr?: string};
export type Session = {id: string; t0: number; dur: number; name: string; day: number | null; ex: {id: string; sets: SetLog[]}[]; xp: number; effort?: number};
export const DAY = 864e5;
export const ymd = (d: Date | number) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
export const parseYmd = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d: Date | number, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const dow = (d: Date | number = Date.now()) => (new Date(d).getDay() + 6) % 7;
export const monday = (d: Date | number = Date.now()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - dow(x)); return x; };
export const kfmt = (v: number) => (v >= 1000 ? Math.round(v / 100) / 10 + 'k' : String(Math.round(v)));
export const nfmt = (v: number) => String(Math.round(v * 10) / 10).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const clock = (s: number) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(s % 60).padStart(2, '0'); };
export const lvl = (xp: number) => Math.floor((xp || 0) / 500) + 1;

export type Rec = {n: number; kg: number; rm: number; vol: number; r: number; sec: number; m: number; best: SetLog | null};
export function recOf(hist: Session[], id: string, extra: SetLog[] = [], stopId?: string): Rec {
  const r: Rec = {n: 0, kg: 0, rm: 0, vol: 0, r: 0, sec: 0, m: 0, best: null}, t = EXI[id]?.t;
  const take = (s: SetLog) => {
    const kg = s.kg || 0, rp = s.r || 0, sec = s.sec || 0, m = s.m || 0; r.n++;
    r.kg = Math.max(r.kg, kg); const rm = kg && rp ? kg * (1 + rp / 30) : 0; r.rm = Math.max(r.rm, rm); r.vol = Math.max(r.vol, kg * rp); r.r = Math.max(r.r, rp); r.sec = Math.max(r.sec, sec); r.m = Math.max(r.m, m);
    const b = r.best;
    if (!b || (t === 't' ? sec > (b.sec || 0) : t === 'm' ? m > (b.m || 0) : kg > (b.kg || 0) || (kg === (b.kg || 0) && (rp > (b.r || 0) || m > (b.m || 0))))) r.best = s;
  };
  for (const h of hist) { if (stopId && h.id === stopId) break; h.ex.forEach(e => { if (e.id === id) e.sets.forEach(take); }); }
  extra.forEach(take);
  return r;
}
/* the record a set beats, if any */
export function prOf(id: string, s: SetLog, bar: Rec): [string, string] | null {
  const t = EXI[id].t, kg = s.kg || 0, rp = s.r || 0;
  if (!bar.n) return null;
  if ((t === 'w' || t === 'b' || t === 'd') && kg > bar.kg && kg > 0) return ['kg', `Heaviest weight, ${nfmt(kg)} kg`];
  if ((t === 'w' || t === 'b') && kg > 0) {
    const rm = kg * (1 + rp / 30);
    if (rm > bar.rm + 0.05) return ['rm', `Best est. 1RM, ${nfmt(rm)} kg`];
    if (kg * rp > bar.vol) return ['vol', `Best set volume, ${nfmt(kg * rp)} kg`];
  }
  if (t === 'b' && !kg && rp > bar.r) return ['r', `Most reps, ${rp}`];
  if (t === 't' && (s.sec || 0) > bar.sec) return ['sec', `Longest time, ${s.sec} s`];
  if ((t === 'd' || t === 'm') && (s.m || 0) > bar.m) return ['m', `Longest distance, ${s.m} m`];
  return null;
}
export function stats(h: Pick<Session, 'ex'>) {
  let vol = 0, sets = 0, reps = 0; const prs: [string, SetLog][] = [];
  h.ex.forEach(e => e.sets.forEach(s => { sets++; reps += s.r || 0; vol += (s.kg || 0) * (s.r || 0); if (s.pr) prs.push([e.id, s]); }));
  return {vol, sets, reps, prs};
}
export function lastSets(hist: Session[], id: string): SetLog[] | null {
  for (let i = hist.length - 1; i >= 0; i--) { const e = hist[i].ex.find(e => e.id === id); if (e && e.sets.length) return e.sets; }
  return null;
}
export function win(hist: Session[], a: number, b: number) {
  const H = hist.filter(h => h.t0 >= a && h.t0 < b); let vol = 0, prs = 0, sets = 0;
  H.forEach(h => { const s = stats(h); vol += s.vol; prs += s.prs.length; sets += s.sets; });
  return {n: H.length, vol, prs, sets, H};
}
/* Training score: the same sum as the website. Sessions, volume against the week before, and records. */
/* strength as one line: every lift is compared with your first try at it, then averaged. 0 means "where you started". */
export function strength(hist: Session[]) {
  const mon = +monday(), base: Record<string, number> = {}, cur: Record<string, number> = {};
  const val = (id: string, q: SetLog) => { const t = EXI[id]?.t; return t === 't' ? q.sec || 0 : t === 'm' ? q.m || 0 : t === 'd' ? q.kg || 0 : q.kg ? q.kg * (1 + (q.r || 0) / 30) : q.r || 0; };
  return Array.from({length: 8}, (_, i) => {
    const a = +addDays(mon, (i - 7) * 7), b = +addDays(mon, (i - 6) * 7); let n = 0;
    hist.forEach(h => { if (h.t0 < b && (h.t0 >= a || i === 0)) { n++; h.ex.forEach(e => { const v = Math.max(...e.sets.map(q => val(e.id, q))); if (!v) return; base[e.id] ??= v; cur[e.id] = Math.max(cur[e.id] || 0, v); }); } });
    const k = Object.keys(base); return {a, n, v: k.length ? Math.round((k.reduce((q, id) => q + cur[id] / base[id], 0) / k.length - 1) * 1000) / 10 : null};
  });
}
export function muscles(hist: Session[], days = 28) {
  const H = hist.filter(h => h.t0 > Date.now() - days * DAY), cnt: Record<string, number> = {}, lead: Record<string, number> = {}, help: Record<string, number> = {};
  H.forEach(h => h.ex.forEach(e => {
    const x = EXI[e.id], gs = new Set<string>(); if (!x) return;
    const add = (m: string, w: number, to: Record<string, number>) => { const g = GRP6.find(g => g[3].includes(m)); if (g && !gs.has(g[0])) { gs.add(g[0]); cnt[g[0]] = (cnt[g[0]] || 0) + e.sets.length * w; to[g[0]] = (to[g[0]] || 0) + e.sets.length; } };
    x.m.forEach(m => add(m, 1, lead)); x.s.forEach(m => add(m, 0.5, help));
  }));
  const all = Object.values(cnt).reduce((a, b) => a + b, 0);
  /* whole numbers that add up to 100: the largest remainders go up */
  const ex = GRP6.map(g => (all ? ((cnt[g[0]] || 0) / all) * 100 : 0)), p = ex.map(Math.floor), up = ex.map((v, i) => [v - p[i], i]).sort((a, b) => b[0] - a[0]); for (let i = 0, n = all ? 100 - p.reduce((a, b) => a + b, 0) : 0; i < n; i++) p[up[i][1]]++;
  /* pc: the exact share. p: the share to show. lead: sets where it was the main muscle. help: sets where it helped */
  return GRP6.map(([k, l, c], i) => ({k, l, c, pc: all ? (cnt[k] || 0) / all : 0, p: p[i], lead: lead[k] || 0, help: help[k] || 0}));
}
export function weeks8(hist: Session[]) {
  const mon = +monday();
  return Array.from({length: 8}, (_, i) => { const k = 7 - i, a = +addDays(mon, -k * 7), b = +addDays(mon, -k * 7 + 7); const v = win(hist, a, b); return {k, a, vol: v.vol, n: v.n, prs: v.prs}; });
}

/* ---------- sample client. Sam finished one program, kept going, and is now in week 8 of the next. That is more than 100 sessions, so every milestone is reached ---------- */
const PAST = 25;
const BASE: Record<string, number> = {goblet: 20, dbrdl: 22, rlunge: 10, floorpress: 20, dbohp: 12, dbrow: 22, pullover: 12, suitcase: 20, thruster: 10, squat: 60, rdl: 60, bench: 50, ohp: 30, cablerow: 45, pulldown: 45, wlunge: 14, farmer: 24};
export function seedHist(ans: Ans, wd: number[]): Session[] {
  const plan = buildPlan(ans), mon = monday(), today = dow(), H: Session[] = [];
  for (let w = PAST; w >= 0; w--) plan.forEach((d, i) => {
    if (w === 0 && wd[i] >= today) return;
    const old = w > 7, k = old ? w % 2 : 7 - w, q = old ? (PAST - w) / (PAST - 7) : 1, less = Math.round((1 - q) * 3), dt = addDays(mon, -w * 7 + wd[i]); dt.setHours(18, 10 + ((i * 7 + w * 3) % 20), 0, 0);
    const ex = d.ex.map(({id, rx}) => {
      const x = EXI[id], p = parseRx(rx), b = BASE[id] || 14, sets: SetLog[] = [];
      for (let j = 0; j < p.n; j++) {
        const s: SetLog = {}, lo = p.lo || 10, hi = p.hi || lo, kg = old ? b - 2 * Math.round(((1 - q) * b * 0.22) / 2) : b + 2 * Math.floor(k / 2);
        if (x.t === 'w') { s.kg = kg; s.r = (k % 2 ? hi : lo) - (j === p.n - 1 && k % 2 ? 1 : 0); }
        if (x.t === 'b') s.r = old ? Math.max(4, lo - less) : (k % 2 ? hi : lo) + (k >> 1);
        if (x.t === 't') s.sec = (p.sec || 30) + (old ? -5 * less : k > 2 ? 5 : 0);
        if (x.t === 'd') { s.kg = kg; s.m = p.m || 40; }
        if (x.t === 'm') s.m = (p.m || 20) + (old ? -2 * less : k * 2);
        const pr = prOf(id, s, recOf(H, id, sets)); if (pr) s.pr = pr[0];
        sets.push(s);
      }
      return {id, sets};
    });
    const st = stats({ex});
    H.push({id: 'h' + +dt, t0: +dt, dur: +ans.len * 60 + ((i * 97 + w * 53) % 420) - 200, name: d.name, day: i, ex, xp: st.sets * 10 + st.prs.length * 50 + 100});
  });
  return H;
}
export function seedLogs() {
  const L: {d: string; kg: number}[] = []; let w = 84.6;
  for (let i = 9; i >= 0; i--) { w -= 0.25 + ((i * 7) % 5) / 20; L.push({d: ymd(addDays(Date.now(), -i * 7)), kg: +w.toFixed(1)}); }
  return L;
}
/* training days that include today, so the app always opens on a live day */
/* a new plan starts with its first session today, whatever the weekday */
export function daysFromToday(n: string) { const w = daysWithToday(n), k = w.indexOf(dow()); return [...w.slice(k), ...w.slice(0, k)]; }
export function daysWithToday(n: string) {
  const base = [...DAYS[n]], t = dow(); if (base.includes(t)) return base;
  let best = 0; base.forEach((d, i) => { if (Math.abs(d - t) <= Math.abs(base[best] - t)) best = i; });
  base[best] = t; return base.sort((a, b) => a - b);
}
