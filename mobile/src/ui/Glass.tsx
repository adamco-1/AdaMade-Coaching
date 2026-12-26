import React, {memo, useEffect, useMemo} from 'react';
import {StyleSheet} from 'react-native';
import {SharedValue, useDerivedValue, useSharedValue} from 'react-native-reanimated';
import {BlendMode, Canvas, Fill, ImageShader, Shader, SkImage, SkTypefaceFontProvider, Skia, useClock, useFonts} from '@shopify/react-native-skia';
import {Stage, lines, pose, skiaFrag} from '../lib/glass';

export type GlassP = {q: Stage; x: SharedValue<number>; y: SharedValue<number>; s: SharedValue<number>; enter: SharedValue<number>; calm: boolean; onFail?: () => void};
const FX = Skia.RuntimeEffect.Make(skiaFrag), D = 3;
/* the words, painted once: red is the first headline, green the second, blue says which word */
function paint(q: Stage, fonts: SkTypefaceFontProvider): SkImage | null {
  const sf = Skia.Surface.MakeOffscreen(Math.round(q.W * D), Math.round(q.H * D)); if (!sf) return null; const c = sf.getCanvas(), L = lines(q.W, q.H, q.y1); c.clear(Skia.Color('#000')); c.scale(D, D);
  const say = (t: string, l: (typeof L)[number]) => { const b = Skia.ParagraphBuilder.Make({}, fonts); b.pushStyle({color: Skia.Color(l.h ? '#00ff00' : '#ff0000'), fontFamilies: [l.it ? 'FrauncesItalic' : 'FrauncesDisplay'], fontSize: l.size, letterSpacing: l.size * -0.028}); b.addText(t); const p = b.build(); p.layout(2000); return p; };
  const plus = Skia.Paint(); plus.setBlendMode(BlendMode.Plus);
  for (const h of [0, 1]) { const mine = L.filter(l => l.h === h), all = mine.flatMap(l => l.t.split(' ')).length; let n = 0; for (const l of mine) { const p = say(l.t, l), w = p.getLongestLine(); let x = (q.W - w) / 2; p.paint(c, x, l.y - p.getLineMetrics()[0].baseline);
    l.t.split(' ').forEach((t, i, a) => { const ww = say(t + (i < a.length - 1 ? '\u00a0' : ''), l).getLongestLine(), b = Math.round((n++ / Math.max(1, all - 1)) * 255); plus.setColor(Skia.Color(`rgb(0,0,${b})`)); c.drawRect(Skia.XYWHRect(i ? x : 0, l.y - l.size * 0.84, i < a.length - 1 ? ww + (i ? 0 : x) : q.W, l.size * 1.06), plus); x += ww; }); } }
  sf.flush(); return sf.makeImageSnapshot();
}
export const Glass = memo(function Glass({q, x, y, s, enter, calm, onFail}: GlassP) {
  const fonts = useFonts({FrauncesDisplay: [require('../../assets/fonts/FrauncesDisplay.ttf')], FrauncesItalic: [require('../../assets/fonts/FrauncesItalic.ttf')]}), img = useMemo(() => (fonts ? paint(q, fonts) : null), [fonts, q]), clock = useClock(), v = useSharedValue({x: 0, y: 0, vx: 0, vy: 0, t: 0});
  useEffect(() => { if (!FX) onFail?.(); }, []);
  const u = useDerivedValue(() => {
    const a = v.value, t = clock.value, dt = Math.max(8, t - a.t), k = Math.min(1, dt / 70), vx = a.t ? a.vx + (((x.value - a.x) / dt) * 0.5 - a.vx) * k : 0, vy = a.t ? a.vy + (((y.value - a.y) / dt) * 0.5 - a.vy) * k : 0; v.value = {x: x.value, y: y.value, vx, vy, t};
    return {...pose(q, x.value, y.value, calm ? 0 : vx, calm ? 0 : vy, s.value, enter.value, t / 1000 + 4, calm), uDpr: D};
  });
  if (!FX || !img) return null;
  return <Canvas style={[StyleSheet.absoluteFill, {pointerEvents: 'none'}]}><Fill><Shader source={FX} uniforms={u as any}><ImageShader image={img} x={0} y={0} width={q.W * D} height={q.H * D} fit="fill" /></Shader></Fill></Canvas>;
});
