import {Session, nfmt, stats} from './stats';

/* The seven milestones. Each one is an enamel pin with its own shape and colours, and the sun on it stands higher than on the one before */
export type Mile = {big: string; name: string; v: number; g: number; at: number | null /* the day you reached it */; left: string; sides: number; cols: [string, string, string]};
export function milesOf(hist: Session[]): Mile[] {
  let vol = 0, prs = 0; const sum = hist.map((h, i) => { const s = stats(h); vol += s.vol; prs += s.prs.length; return {t: h.t0, n: i + 1, vol, prs}; }), end = sum[sum.length - 1] || {n: 0, vol: 0, prs: 0};
  const of = (k: 'n' | 'vol' | 'prs', g: number, big: string, name: string, unit: string, sides: number, cols: Mile['cols']): Mile => { const v = end[k], at = sum.find(q => q[k] >= g)?.t ?? null; return {big, name, v, g, at, left: `${nfmt(Math.ceil(g - v))}${unit} to go`, sides, cols}; };
  return [
    of('n', 1, '1', 'First session', '', 5, ['#3A2A6A', '#9A6BD8', '#FFC2D8']), of('n', 10, '10', '10 sessions', '', 6, ['#0E3A5C', '#3E9BC8', '#C9F2F0']), of('prs', 25, '25', '25 personal bests', '', 8, ['#5A1F48', '#E0709C', '#FFD9DC']), of('vol', 1e4, '10k', '10,000 kg lifted', ' kg', 4, ['#17402F', '#5FB487', '#E6F5C8']),
    of('n', 50, '50', '50 sessions', '', 6, ['#7A2E10', '#F0963C', '#FFE9A8']), of('vol', 1e5, '100k', '100,000 kg lifted', ' kg', 5, ['#5C1414', '#E8623C', '#FFC890']), of('n', 100, '100', '100 sessions', '', 8, ['#23232B', '#8E93A6', '#F4F4FA'])];
}
export const dayOf = (t: number) => new Date(t).toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'});
