import React, {useEffect, useRef} from 'react';
import {useCalm} from '../ui/kit';
import {Scope, scope} from './kit';

/* A place where one playful part draws. `make` starts it, and what `make` gives back is kept in `api`, so the screen can talk to it */
export function Stage<T>({w, h, make, api, k = '', style, children}: {w: number; h: number; make: (c: Scope, box: HTMLDivElement) => T; api?: React.MutableRefObject<T | null>; k?: string | number; style?: React.CSSProperties; children?: React.ReactNode}) {
  const box = useRef<HTMLDivElement>(null), calm = useCalm();
  useEffect(() => { const c = scope(box.current!, w, h, calm), a = make(c, box.current!); if (api) api.current = a; return () => { if (api) api.current = null; c.stop(); }; }, [w, h, calm, k]);
  return <div ref={box} style={{position: 'relative', width: w, height: h, userSelect: 'none', WebkitUserSelect: 'none', WebkitTapHighlightColor: 'transparent', ...style}}>{children}</div>;
}
export const full: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', display: 'block'}, bare: React.CSSProperties = {position: 'absolute', margin: 0, padding: 0, border: 0, background: 'none', cursor: 'pointer', borderRadius: 999, touchAction: 'manipulation'};
