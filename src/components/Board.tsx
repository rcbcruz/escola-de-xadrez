import { Chess } from 'chess.js';
import React, { memo, useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, G, Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { SvgXml } from 'react-native-svg';
import { PIECES } from '../data/pieces';
import { Cls, F, useTheme } from '../theme';
import ClassIcon from './ClassIcon';

export type Arrow = { from: string; to: string; color?: string };
type Props = {
  fen: string; size: number; flip?: boolean;
  last?: { from: string; to: string } | null;
  arrows?: Arrow[];
  badge?: { square: string; cls: Cls } | null;
  /** Se definido, o usuário pode mover peças desta cor tocando nelas. */
  movable?: 'w' | 'b' | null;
  onMove?: (m: { from: string; to: string; promotion?: string }) => void;
  coords?: boolean;
  /** Casas destacadas (dicas). */
  highlight?: string[];
};

const FILES = 'abcdefgh';
const Piece = memo(({ code, size }: { code: string; size: number }) => <SvgXml xml={PIECES[code]} width={size} height={size} />);

export default function Board({ fen, size, flip = false, last, arrows = [], badge, movable = null, onMove, coords = true, highlight = [] }: Props) {
  const t = useTheme();
  const s = size / 8;
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => setSel(null), [fen, movable]);
  const chess = useMemo(() => { try { return new Chess(fen); } catch { return new Chess(); } }, [fen]);
  const board = chess.board();
  const targets = useMemo(() => (sel ? (chess.moves({ square: sel as any, verbose: true }) as any[]).map(m => m.to) : []), [sel, chess]);
  const checkSq = useMemo(() => {
    if (!chess.inCheck()) return null;
    for (const row of board) for (const p of row) if (p && p.type === 'k' && p.color === chess.turn()) return p.square;
    return null;
  }, [chess]);

  const pos = (sq: string) => { const f = FILES.indexOf(sq[0]), r = 8 - +sq[1]; return flip ? { x: 7 - f, y: 7 - r } : { x: f, y: r }; };

  const tap = (sq: string) => {
    if (!movable || !onMove) return;
    if (sel && targets.includes(sq)) {
      const p = chess.get(sel as any);
      const promo = p?.type === 'p' && (sq[1] === '8' || sq[1] === '1') ? 'q' : undefined;
      onMove({ from: sel, to: sq, promotion: promo }); setSel(null); return;
    }
    const p = chess.get(sq as any);
    setSel(p && p.color === movable && p.color === chess.turn() && sq !== sel ? sq : null);
  };

  const squares: React.ReactNode[] = [];
  const pieces: React.ReactNode[] = [];
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const sq = FILES[f] + (8 - r);
    const { x, y } = pos(sq);
    const light = (f + r) % 2 === 0;
    squares.push(<Rect key={sq} x={x} y={y} width={1} height={1} fill={light ? t.boardLight : t.boardDark} />);
    if (last && (last.from === sq || last.to === sq)) squares.push(<Rect key={'l' + sq} x={x} y={y} width={1} height={1} fill={t.lastMove} />);
    if (highlight.includes(sq)) squares.push(<Rect key={'h' + sq} x={x} y={y} width={1} height={1} fill="rgba(132,169,255,0.55)" />);
    if (sel === sq) squares.push(<Rect key={'s' + sq} x={x} y={y} width={1} height={1} fill={t.selected} />);
    if (checkSq === sq) squares.push(<Circle key={'c' + sq} cx={x + 0.5} cy={y + 0.5} r={0.5} fill={t.check} />);
    const p = board[r][f];
    if (p) pieces.push(<View key={sq + p.color + p.type} pointerEvents="none" style={{ position: 'absolute', left: x * s, top: y * s, width: s, height: s }}><Piece code={p.color + p.type.toUpperCase()} size={s} /></View>);
  }
  const labels: React.ReactNode[] = [];
  if (coords) for (let i = 0; i < 8; i++) {
    const fileSq = flip ? FILES[7 - i] : FILES[i];
    const rank = flip ? i + 1 : 8 - i;
    labels.push(<SvgText key={'f' + i} x={i + 0.06} y={7.94} fontSize={0.2} fontFamily={F.bold} fill={(i + 7) % 2 === 0 ? t.boardDark : t.boardLight}>{fileSq}</SvgText>);
    labels.push(<SvgText key={'r' + i} x={7.94} y={i + 0.24} fontSize={0.2} fontFamily={F.bold} textAnchor="end" fill={(i + 7) % 2 === 0 ? t.boardDark : t.boardLight}>{rank}</SvgText>);
  }

  const overlay: React.ReactNode[] = [];
  targets.forEach(sq => {
    const { x, y } = pos(sq); const occupied = !!chess.get(sq as any);
    overlay.push(occupied
      ? <Circle key={'t' + sq} cx={x + 0.5} cy={y + 0.5} r={0.45} stroke="rgba(18,26,43,0.35)" strokeWidth={0.08} fill="none" />
      : <Circle key={'t' + sq} cx={x + 0.5} cy={y + 0.5} r={0.16} fill="rgba(18,26,43,0.32)" />);
  });
  arrows.forEach((a, i) => {
    const A = pos(a.from), B = pos(a.to);
    const x1 = A.x + 0.5, y1 = A.y + 0.5, x2 = B.x + 0.5, y2 = B.y + 0.5;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    const hx = x2 - ux * 0.38, hy = y2 - uy * 0.38;
    const col = a.color ?? 'rgba(95,211,154,0.92)';
    overlay.push(<G key={'a' + i} opacity={0.9}>
      <Line x1={x1 + ux * 0.15} y1={y1 + uy * 0.15} x2={hx} y2={hy} stroke={col} strokeWidth={0.17} strokeLinecap="round" />
      <Polygon points={`${x2 - ux * 0.08},${y2 - uy * 0.08} ${hx - uy * 0.27},${hy + ux * 0.27} ${hx + uy * 0.27},${hy - ux * 0.27}`} fill={col} />
    </G>);
  });

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 8 8" style={{ position: 'absolute' }}>{squares}{labels}</Svg>
      {pieces}
      <Svg width={size} height={size} viewBox="0 0 8 8" style={{ position: 'absolute' }} pointerEvents="none">{overlay}</Svg>
      {badge ? (() => { const { x, y } = pos(badge.square); const b = s * 0.42; return <View pointerEvents="none" style={{ position: 'absolute', left: Math.min(size - b, (x + 1) * s - b * 0.7), top: Math.max(0, y * s - b * 0.3) }}><ClassIcon cls={badge.cls} size={b} /></View>; })() : null}
      {movable ? (
        <View style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, flexDirection: 'row', flexWrap: 'wrap' }}>
          {Array.from({ length: 64 }, (_, k) => {
            const x = k % 8, y = Math.floor(k / 8);
            const f = flip ? 7 - x : x, r = flip ? 7 - y : y;
            const sq = FILES[f] + (8 - r);
            return <Pressable key={k} onPress={() => tap(sq)} accessibilityLabel={sq} style={{ width: s, height: s }} />;
          })}
        </View>
      ) : null}
    </View>
  );
}
