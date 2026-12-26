/* Fewer pixels help only when drawing is what takes the time. A phone also runs at 30 frames a second to save power, and a page
   inside another page does so until the first touch. Then fewer pixels change nothing but the sharpness. So one step down is a test:
   if the frames do not come faster, it goes straight back up and stays there. */
export function pace(full: number, floor: number, set: (d: number) => void) {
  const WIN = 28; let d = full, was = full, base = 0, n = -14, sum = 0, mode: 'watch' | 'test' | 'done' = 'watch'; const put = (v: number) => { d = v; n = -8; sum = 0; set(v); };
  return (ms: number) => {
    if (mode === 'done' || ms <= 0 || ms > 200 || ++n <= 0) return; sum += ms; if (n < WIN) return; const avg = sum / n; n = sum = 0;
    if (mode === 'test') { if (avg > base * 0.86) { mode = 'done'; put(was); } else mode = 'watch'; return; }
    if (avg > 25) { if (d <= floor) { mode = 'done'; return; } base = avg; was = d; mode = 'test'; put(Math.max(floor, d * 0.8)); }
  };
}
