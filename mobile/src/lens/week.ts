import {EXI, parseRx} from '../lib/data';
import {Session, addDays, dow, monday, nfmt, stats, ymd} from '../lib/stats';
import {State, suggest, todayOf, weekNo} from '../lib/store';

/* The seven tiles of this week, made from what was really planned and lifted. */
export type Pic = 'bar' | 'db' | 'kb' | 'cable' | 'pull' | 'step' | 'bag' | 'mat';
export type Item = {n: string; d: string; id?: string; i?: Pic; ok?: boolean; best?: boolean};
export type DayTile = {l: string; n: number; day: string; t: string; sub: string; big: string; unit: string; note: string; fig: number /* which engraving. -1 is a moon */; lit: number; dot: boolean; side: string; items: Item[]; head: string; k?: number; ses?: string; state: 'done' | 'open' | 'live' | 'rest'};
const DN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const picOf = (id: string): Pic => { const x = EXI[id], n = x.n.toLowerCase(); return x.t === 'd' ? 'bag' : /lunge|step|split/.test(n) ? 'step' : /pulldown|pull-up|chin-up/.test(n) ? 'pull' : (({Barbell: 'bar', Dumbbell: 'db', Kettlebell: 'kb', Cable: 'cable', Machine: 'cable'}) as Record<string, Pic>)[x.q] || 'mat'; };
const figOf = (name: string, k: number) => (/^Upper/.test(name) ? (/B$/.test(name) ? 2 : 0) : /^Lower/.test(name) ? (/B$/.test(name) ? 3 : 1) : k % 4);
const say = (rx: string) => { const p = parseRx(rx); return p.sec ? `${p.n} times ${p.sec} seconds` : p.m ? `${p.n} times ${p.m} metres` : p.lo ? `${p.n} sets of ${p.lo}${p.hi && p.hi !== p.lo ? ` to ${p.hi}` : ''}` : rx; };
const OPEN = ['Slow down. Feel all of it.', 'Own every inch of it.', 'Breathe out as you lift.', 'Three seconds down.', 'Leave one rep in the tank.'], WAS = ['Shoulders down. Lovely.', 'Three seconds down. Yes.', 'Quiet work. It counts.', 'You kept your word.', 'Calm and strong.'], REST = ['Muscle was built here.', 'Sleep is training too.', 'Rest well. It counts.'], SOON = ['Nothing to do. On purpose.', 'Let it sink in.', 'Rest is part of it.'];
const QUIET: Item[] = [{n: 'Walk a little', d: '10 minutes is plenty'}, {n: 'Protein at every meal', d: 'A palm-sized portion'}, {n: 'Three slow breaths', d: '30 seconds, any time today'}];
/* a finished session, as a tile */
export function doneTile(h: Session, day: string, side: string, k = 0): Omit<DayTile, 'l' | 'n' | 'day'> {
  const S = stats(h), pr = S.prs[S.prs.length - 1], last = pr && EXI[pr[0]].n.replace(/ \(.*/, '').split(' ').pop()!, low = last && (last === last.toUpperCase() ? last : last.toLowerCase());
  return {t: h.name, sub: `${day}, ${Math.max(1, Math.round(h.dur / 60))} ${h.dur < 90 ? 'minute' : 'minutes'}`, big: S.vol ? nfmt(Math.round(S.vol)) : String(S.sets), unit: S.vol ? 'kg lifted' : S.sets === 1 ? 'set done' : 'sets done', note: low ? `New best on the ${low}. Proud.` : WAS[k % 5], fig: figOf(h.name, k), lit: 1, dot: true, side, ses: h.id, state: 'done', head: `${h.ex.length} ${h.ex.length === 1 ? 'exercise' : 'exercises'}, ${S.sets} sets`,
    items: h.ex.map(e => { const b = e.sets.reduce((a, q) => ((q.kg || 0) * 1000 + (q.r || q.sec || q.m || 0) > (a.kg || 0) * 1000 + (a.r || a.sec || a.m || 0) ? q : a)), p = e.sets.some(q => q.pr); return {n: EXI[e.id].n, id: e.id, i: picOf(e.id), ok: true, best: p, d: `${p ? 'New best, ' : `${e.sets.length} ${e.sets.length === 1 ? 'set' : 'sets'}, up to `}${[b.kg ? `${nfmt(b.kg)} kg` : '', b.r && !b.kg ? `${b.r} reps` : '', b.sec ? `${b.sec} seconds` : '', b.m && !b.kg ? `${b.m} metres` : ''].filter(Boolean).join(', ') || 'done'}`}; })};
}
export function weekTiles(s: State): {days: DayTile[]; today: number} {
  const t = todayOf(s), mon = monday(), today = dow(), wk = weekNo(s), start = s.joined;
  const days = DN.map((day, j): DayTile => {
    const date = addDays(mon, j), key = ymd(date), at = {l: day[0], n: date.getDate(), day: `${day} ${date.toLocaleDateString('en-GB', {day: 'numeric', month: 'long'})}`}, say1 = j === today ? 'Today' : j === today + 1 ? 'Tomorrow' : day;
    const side = (k: number | null | undefined) => (k != null ? `Week ${wk}, session ${k + 1} of ${t.plan.length}` : `Week ${wk}`);
    if (j === today && s.live) { const L = s.live, all = L.ex.reduce((a, e) => a + e.sets.length, 0), did = L.ex.reduce((a, e) => a + e.sets.filter(q => q.ok).length, 0); return {...at, t: L.name, sub: 'Paused where you left it', big: String(did), unit: `of ${all} sets done`, note: 'Right where you left it.', fig: figOf(L.name, L.day || 0), lit: 0.42 + 0.5 * (did / Math.max(1, all)), dot: false, side: side(L.day), k: L.day ?? undefined, state: 'live', head: `${L.ex.length} exercises`, items: L.ex.map(e => { const n = e.sets.filter(q => q.ok).length; return {n: EXI[e.id].n, id: e.id, i: picOf(e.id), d: `${n} of ${e.sets.length} sets`, ok: n === e.sets.length}; })}; }
    const h = [...s.hist].reverse().find(q => ymd(q.t0) === key); if (h) return {...at, ...doneTile(h, say1, side(h.day), h.day ?? j), k: h.day ?? undefined};
    const k = t.wd.indexOf(j), fresh = (s.planned || s.joined) >= ymd(mon);
    if (k >= 0 && !t.doneMap[k] && !(j < today && fresh)) { const p = t.plan[k]; return {...at, t: p.name, sub: `${j < today ? 'Any time' : say1}, ${p.ex.length} exercises`, big: s.ans.len, unit: 'minutes', note: OPEN[(k + wk) % 5], fig: figOf(p.name, k), lit: j === today ? 0.42 : 0.26, dot: false, side: side(k), k, state: 'open', head: `${p.ex.length} exercises, ${s.ans.len} minutes`, items: p.ex.map(e => { const kg = EXI[e.id].t === 'w' || EXI[e.id].t === 'd' ? suggest(s, e.id, e.rx, 0, []).kg : 0; return {n: e.n, id: e.id, i: picOf(e.id), d: say(e.rx) + (kg ? `, ${nfmt(kg)} kg` : '')}; })}; }
    const before = key < start, g = s.glow[key], past = j < today;
    return {...at, t: before ? 'Before day one' : 'Rest day', sub: say1, big: before ? '0' : past && !g ? 'Quiet' : '3', unit: before ? 'kg lifted, so far' : past && !g ? '' : g ? 'slow breaths taken' : 'slow breaths to take', note: before ? 'Everyone starts here.' : past ? REST[j % 3] : SOON[j % 3], fig: -1, lit: before ? 0.12 : past || g ? 1 : 0.26, dot: false, side: '', state: 'rest', head: before ? 'Your first week starts today' : 'All you need to do', items: before ? [] : QUIET};
  });
  return {days, today};
}
export const speak = (d: DayTile) => `${d.day}. ${d.t}. ${d.big} ${d.unit}. ${d.note}`;
/* where everything stands: the tile, the week under it, and the foot of both */
export type Geo = {w: number; k: number; cy: number; Y: number; R0: number; step: number; gap: number; end: number};
export const TILE = {W: 270, H: 365, CELL: 400, S: 2.2, R: 38};
export function geo(w: number, h: number, top: number, bottom: number): Geo { const top0 = top + 62, R0 = Math.min(34, w * 0.088), foot = h - Math.max(14, bottom - 6) - 66 - 12 - 56 - 18, k = Math.min((foot - R0 - 62 - top0) / TILE.H, (w * 0.78) / TILE.W, 1.16), Y = Math.min(foot - R0, top0 + TILE.H * k + 66); return {w, k, cy: top0 + (TILE.H * k) / 2, Y, R0, step: w * 0.128, gap: w * 0.5 + TILE.W * k * 0.36 - 28, end: Y + R0 + 4}; }
