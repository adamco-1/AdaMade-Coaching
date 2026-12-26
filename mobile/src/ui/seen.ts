import {RefObject, useEffect, useState} from 'react';
/* true from the moment that a good part of it is on the screen. The phone builds start at once */
export function useSeen(ref: RefObject<any>, part = 0.45) {
  const [on, set] = useState(false);
  useEffect(() => { const el = ref.current; if (typeof IntersectionObserver === 'undefined' || !(el instanceof Element)) { set(true); return; } const io = new IntersectionObserver(e => { if (e.some(q => q.isIntersecting)) { set(true); io.disconnect(); } }, {threshold: part}); io.observe(el); return () => io.disconnect(); }, []);
  return on;
}
