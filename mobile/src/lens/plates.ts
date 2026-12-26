import {DayTile, Pic, TILE} from './week';

/* The plates that the foil tiles are printed from. A plate holds masks, not colours: red is ink, green is the handwriting, blue is foil. */
type G = CanvasRenderingContext2D;
const PIC: Record<Pic, (g: G) => void> = { /* small pictures of the kit, drawn with one pen */
  bar: g => { g.moveTo(-14, 0); g.lineTo(14, 0); for (const x of [-9, 9]) { g.moveTo(x, -8); g.lineTo(x, 8); } for (const x of [-12.5, 12.5]) { g.moveTo(x, -5); g.lineTo(x, 5); } },
  db: g => { g.moveTo(-5, 0); g.lineTo(5, 0); for (const x of [-7, 7]) { g.moveTo(x, -7.5); g.lineTo(x, 7.5); } for (const x of [-11, 11]) { g.moveTo(x, -4.5); g.lineTo(x, 4.5); } },
  kb: g => { g.moveTo(-5, -2.5); g.lineTo(-6.8, -9.5); g.quadraticCurveTo(-7.4, -12.5, -4.4, -12.5); g.lineTo(4.4, -12.5); g.quadraticCurveTo(7.4, -12.5, 6.8, -9.5); g.lineTo(5, -2.5); g.moveTo(-5.5, 12); g.arc(0, 4.6, 9, 2.2, 0.94 + 6.2832); g.closePath(); },
  cable: g => { g.moveTo(0, -12); g.lineTo(0, -4); g.lineTo(-9, 6); g.lineTo(9, 6); g.lineTo(0, -4); g.moveTo(-12, 6); g.lineTo(12, 6); },
  pull: g => { g.moveTo(-13, -1); g.lineTo(-8, -7); g.lineTo(8, -7); g.lineTo(13, -1); g.moveTo(0, -7); g.lineTo(0, -13); g.moveTo(0, 0); g.lineTo(0, 11); g.moveTo(-4.5, 6.5); g.lineTo(0, 11); g.lineTo(4.5, 6.5); },
  step: g => { g.moveTo(-12, 10); g.lineTo(-4, 10); g.lineTo(-4, 1); g.lineTo(4, 1); g.lineTo(4, -8); g.lineTo(12, -8); },
  bag: g => { g.moveTo(-13.5, 5); g.lineTo(13.5, 5); for (const x of [-10, 10]) { g.moveTo(x, -2); g.lineTo(x, 12); } g.moveTo(-5, 5); g.lineTo(-5, -5); g.quadraticCurveTo(-5, -8, -2, -8); g.lineTo(2, -8); g.quadraticCurveTo(5, -8, 5, -5); g.lineTo(5, 5); },
  mat: g => { g.moveTo(-13, 7); g.lineTo(13, 7); g.moveTo(-10, 2); g.lineTo(8, -3); g.moveTo(13.5, -5); g.arc(11, -5, 2.5, 0, 6.3); },
};
/* the free places round each of the four engravings */
const AT = [[[38, 218], [226, 218], [38, 258], [226, 258]], [[42, 112], [232, 112], [36, 152]], [[36, 116], [234, 112], [236, 156], [38, 160]], [[36, 112], [234, 114], [34, 154], [238, 158]]];
const {W, CELL, S} = TILE, MUTE = '#960000';
const plate = (days: DayTile[], draw: (g: G, d: DayTile, i: number) => void) => {
  const cv = document.createElement('canvas'); cv.width = Math.round(W * S) * 4; cv.height = Math.round(CELL * S) * 2; const g = cv.getContext('2d')!; g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); g.globalCompositeOperation = 'lighter';
  days.forEach((d, i) => { g.save(); g.translate((i % 4) * Math.round(W * S), ((i / 4) | 0) * Math.round(CELL * S)); g.scale(S, S); g.beginPath(); g.rect(0, 0, W, CELL); g.clip(); draw(g, d, i); g.restore(); }); return cv;
};
/* a line of words. It gets smaller, never cut, when it is too long for its place */
const text = (g: G, t: string, x: number, y: number, s: number, {ff = 'OnestMedium', c = '#f00', al = 'left' as CanvasTextAlign, tr = 0, max = 0} = {}) => { const set = (z: number) => { g.font = `${z}px ${ff}`; try { (g as any).letterSpacing = z * tr + 'px'; } catch {} }; set(s); g.fillStyle = c; g.textAlign = al; let w = g.measureText(t).width; if (max && w > max) { set((s * max) / w); w = max; } g.fillText(t, x, y); return w; };
const pic = (g: G, n: Pic, x: number, y: number, k = 1) => { g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); PIC[n](g); g.strokeStyle = '#00f'; g.lineWidth = 2.3; g.lineCap = g.lineJoin = 'round'; g.stroke(); g.restore(); };
const title = (g: G, t: string, sub: string) => { text(g, t, 22, 45, 26, {ff: 'FrauncesDisplay', tr: -0.018, max: W - 44}); text(g, sub, 22, 65, 12.5, {c: MUTE, max: W - 44}); };
/* the front: what you did, in one look. It also says how wide each handwritten line is, so the hand can write it */
export function front(days: DayTile[]) {
  const wide: number[] = [], cv = plate(days, (g, d, i) => {
    title(g, d.t, d.sub); if (d.fig >= 0) d.items.slice(0, AT[d.fig].length).forEach((e, k) => e.i && pic(g, e.i, AT[d.fig][k][0], AT[d.fig][k][1]));
    const w = text(g, d.big, 20, 321, 44, {ff: 'FrauncesNum', tr: -0.03}); text(g, d.unit, 20 + w + 7, 320, 13, {c: MUTE, max: W - w - 62});
    wide[i] = text(g, d.note, 22, 347, 17.5, {ff: 'Hand', c: '#0f0', max: W - 46}) + 6; g.strokeStyle = '#0f0'; g.lineWidth = 0.45; g.strokeText(d.note, 22, 347);
    if (d.side) { g.save(); g.translate(W - 15, 312); g.rotate(-Math.PI / 2); text(g, d.side, 0, 0, 11.5, {c: '#b00000'}); g.restore(); }
  }); return {cv, wide};
}
/* the back: the whole session, or how to rest */
export const inside = (days: DayTile[]) => plate(days, (g, d) => {
  title(g, d.state === 'rest' && d.items.length ? 'A quiet day' : d.t, d.head); const n = d.items.length, st = n > 5 ? 256 / n : n > 4 ? 52 : 62, z = Math.min(1, st / 50);
  d.items.forEach((e, k) => { const y = 112 + k * st, x = e.i ? 62 : 22; if (e.i) pic(g, e.i, 36, y - 3, 0.92 * z); text(g, e.n, x, y - 5, 15.5 * z, {ff: 'OnestSemi', tr: -0.01, max: W - x - (e.ok ? 42 : 20)}); text(g, e.d, x, y + 13 * z, 12.5 * z, {c: e.best ? '#0f0' : MUTE, max: W - x - (e.ok ? 42 : 20)}); if (e.ok) { g.beginPath(); g.moveTo(236, y - 4); g.lineTo(240.5, y + 1); g.lineTo(249, y - 9); g.strokeStyle = '#00f'; g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; g.stroke(); } });
});
