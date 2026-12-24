// Desenho das peças do tabuleiro (formas e cores em boardPieces.ts). O rosto é pequeno e simples, para a forma aparecer primeiro.
import React, { memo } from 'react';
import Svg, { Ellipse, G, Path } from 'react-native-svg';
import type { Kind } from './engine';
import type { Mood } from './Character';
import type { Skin } from './skins';
import { BOARD_SHAPES, boardPaint, mixc } from './boardPieces';

export const BoardArt = memo(function BoardArt({ kind, color, size, mood = 'feliz', blink = false, look = [0, 0], skin, gold }: { kind: Kind; color: 'w' | 'b'; size: number; mood?: Mood; blink?: boolean; look?: [number, number]; skin: Skin; /** Peças douradas do baú do dia. */ gold?: boolean }) {
  const white = color === 'w'; const S = BOARD_SHAPES[kind];
  const P = boardPaint(skin[color], white); if (gold) P.trim = '#ffc531';
  const { fx, fy, gap } = S; const big = mood === 'perigo' || mood === 'surpreso'; const r = big ? 4.4 : 3.6;
  const eyes = gap ? [fx - gap, fx + gap] : [fx]; const my = fy + (kind === 'b' ? 7 : 8.5); const mx = gap ? fx : 0;
  const shut = blink || mood === 'dormindo';
  const stroke = (d: string, w = 2.8, i?: string | number) => <Path key={i} d={d} stroke={P.face} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  const mouth = !gap ? null : mood === 'animado' || mood === 'vitoria' ? <Path d={`M${mx - 4.5} ${my - 1} Q${mx} ${my + 7} ${mx + 4.5} ${my - 1} Z`} fill="#ff6b6b" stroke={P.face} strokeWidth={2.4} strokeLinejoin="round" />
    : big || mood === 'tonto' ? <Ellipse cx={mx} cy={my + 1} rx={2.4} ry={3} fill={P.face} />
    : mood === 'triste' || mood === 'ops' ? stroke(`M${mx - 4} ${my + 2} Q${mx} ${my - 2} ${mx + 4} ${my + 2}`)
    : stroke(`M${mx - 4} ${my - 0.5} Q${mx} ${my + 3.5} ${mx + 4} ${my - 0.5}`);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Ellipse cx={50} cy={95} rx={kind === 'p' ? 28 : 34} ry={4} fill="#10162a" opacity={0.22} />
      {P.rim ? S.parts.filter(q => !q.line).map((q, i) => <Path key={'r' + i} d={q.d} fill="none" stroke={P.rim!} strokeWidth={(q.sw ?? 4.4) + 4.4} strokeLinejoin="round" />) : null}
      {S.parts.map((q, i) => q.line ? <Path key={i} d={q.d} fill="none" stroke={P[q.c]} strokeWidth={q.sw ?? 4.4} strokeLinecap="round" />
        : <Path key={i} d={q.d} fill={P[q.c]} stroke={P.out} strokeWidth={q.sw ?? 4.4} strokeLinejoin="round" />)}
      {eyes.map((x, i) => shut ? stroke(`M${x - 3.4} ${fy} Q${x} ${fy + 2.6} ${x + 3.4} ${fy}`, 2.6, i)
        : mood === 'tonto' ? stroke(`M${x - 3} ${fy - 3} L${x + 3} ${fy + 3} M${x + 3} ${fy - 3} L${x - 3} ${fy + 3}`, 2.8, i)
        : mood === 'vitoria' ? stroke(`M${x - 3.6} ${fy + 1.6} Q${x} ${fy - 4} ${x + 3.6} ${fy + 1.6}`, 2.8, i)
        : <G key={i}><Ellipse cx={x + look[0]} cy={fy + look[1] * 0.8} rx={gap ? r * 0.86 : r} ry={gap ? r * 1.1 : r * 1.15} fill={P.face} /><Ellipse cx={x + 1 + look[0]} cy={fy - 1.4 + look[1] * 0.8} rx={1.1} ry={1.2} fill={white ? '#ffffff' : mixc(P.body, '#000000', 0.2)} /></G>)}
      {mouth}
    </Svg>
  );
});
