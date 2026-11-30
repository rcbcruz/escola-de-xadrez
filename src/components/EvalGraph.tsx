import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { winPct } from '../chess/core';
import { Review } from '../chess/review';
import { CLS, BRAND } from '../theme';

/** Gráfico da partida: área clara = brancas melhor. Pontos coloridos marcam erros e lances especiais. */
export default function EvalGraph({ review, ply, onSeek, height = 110, side }: { review: Review; ply: number; onSeek?: (p: number) => void; height?: number; side?: 'w' | 'b' | null }) {
  const [w, setW] = useState(0);
  const ev = review.evals; const n = Math.max(1, ev.length - 1);
  const X = (i: number) => (i / n) * w;
  const Y = (i: number) => height - (winPct(Math.max(-1500, Math.min(1500, ev[i].cp))) / 100) * height;
  const pts = ev.map((_, i) => `${X(i).toFixed(1)},${Y(i).toFixed(1)}`);
  const marks = review.moves.filter(m => ['brilliant', 'great', 'miss', 'mistake', 'blunder'].includes(m.cls) && (!side || m.color === side));
  return (
    <Pressable onLayout={e => setW(e.nativeEvent.layout.width)} onPress={e => onSeek?.(Math.round((e.nativeEvent.locationX / Math.max(1, w)) * n))} style={{ height, borderRadius: 12, overflow: 'hidden' }} accessibilityLabel="Gráfico de avaliação da partida">
      {w > 0 ? (
        <Svg width={w} height={height}>
          <Rect width={w} height={height} fill={BRAND.black} />
          <Path d={`M0,${height} L${pts.join(' L')} L${w},${height}Z`} fill={BRAND.white} />
          <Line x1={0} x2={w} y1={height / 2} y2={height / 2} stroke="#50638f" strokeDasharray="3 4" />
          <Line x1={X(ply)} x2={X(ply)} y1={0} y2={height} stroke="#ffd25e" strokeWidth={2} />
          {marks.map(m => <Circle key={m.ply} cx={X(m.ply + 1)} cy={Y(m.ply + 1)} r={4.5} fill={CLS[m.cls].color} stroke="#fff" strokeWidth={1.5} />)}
        </Svg>
      ) : <View />}
    </Pressable>
  );
}
