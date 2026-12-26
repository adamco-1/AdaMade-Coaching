import {Session, ymd} from './stats';

/* your months, from the first session to today. t: trained, b: breathed, s: a cover day, n: nothing, f: still to come */
export type MDay = {d: number; k: 't' | 'b' | 's' | 'n' | 'f'; today: boolean; h?: Session};
export type Month = {key: string; name: string; year: string; lead: number /* empty places before the first day */; days: MDay[]; H: Session[]};
export function monthsOf(hist: Session[], glow: Record<string, string>): Month[] {
  const now = new Date(), t = ymd(now), by = new Map<string, Session[]>(); for (const h of hist) { const k = ymd(h.t0); by.set(k, [...(by.get(k) || []), h]); }
  const first = Object.keys(glow).concat([...by.keys()], t).sort()[0], out: Month[] = []; let y = +first.slice(0, 4), m = +first.slice(5, 7) - 1;
  while (y < now.getFullYear() || (y === now.getFullYear() && m <= now.getMonth())) { const a = new Date(y, m, 1), len = new Date(y, m + 1, 0).getDate(), days = Array.from({length: len}, (_, i): MDay => { const k = ymd(new Date(y, m, i + 1)), H = by.get(k), g = glow[k]; return {d: i + 1, today: k === t, h: H?.[H.length - 1], k: H ? 't' : g === 'breath' ? 'b' : g === 'soft' ? 's' : k > t ? 'f' : 'n'}; });
    out.push({key: `${y}-${m}`, name: a.toLocaleDateString('en-GB', {month: 'long'}), year: y === now.getFullYear() ? '' : String(y), lead: (a.getDay() + 6) % 7, days, H: hist.filter(h => { const d = new Date(h.t0); return d.getFullYear() === y && d.getMonth() === m; })}); if (++m > 11) { m = 0; y++; } }
  return out;
}
/* the size of a page: six rows, whatever the month */
export const pageOf = (w: number) => { const cw = (w - 24) / 7, rh = Math.min(46, Math.round(cw)); return {cw, rh, top: 88, h: 96 + rh * 6 + 4}; };
