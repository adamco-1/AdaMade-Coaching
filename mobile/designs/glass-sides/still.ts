/* the page needs only the names of the curves in the theme, not the library behind them */
const f = (..._: unknown[]) => (t: number) => t;
export const Easing = {bezier: f, out: f, in: f, inOut: f, cubic: f(), linear: f(), quad: f(), sin: f(), exp: f()};
