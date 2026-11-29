import { Chess, Move } from 'chess.js';
import { BAD, Cls } from '../theme';
import { MATE, ep, mateCp, uciOf } from './core';
import { Line, evaluate } from './engine';
import { Explanation, explainMove } from './explain';
import { PosEval } from './review';

const sc = (l?: Line) => (l ? (l.mate != null ? mateCp(l.mate) : l.cp ?? 0) : 0);

/** Avalia uma posição (ponto de vista das brancas) com a melhor e a segunda melhor linha. */
export async function evalPos(fen: string, depth = 12, multipv = 2): Promise<PosEval> {
  const c = new Chess(fen);
  if (c.isCheckmate()) return { cp: c.turn() === 'w' ? -MATE : MATE, best: null, pv: [] };
  if (c.isGameOver()) return { cp: 0, best: null, pv: [] };
  const r = await evaluate(fen, depth, c.moves().length > 1 ? multipv : 1);
  const toW = (cp: number) => (c.turn() === 'w' ? cp : -cp);
  return { cp: toW(sc(r.lines[0])), best: r.best, pv: r.lines[0]?.pv ?? (r.best ? [r.best] : []), cp2: r.lines[1] ? toW(sc(r.lines[1])) : null, pv2: r.lines[1]?.pv };
}

export type Judgement = { move: Move; cls: Cls; loss: number; before: PosEval; after: PosEval; ex: Explanation; good: boolean };

/** Julga um lance jogado na posição `fen`: classifica e explica, como na revisão. */
export async function judgeMove(fen: string, m: { from: string; to: string; promotion?: string } | string, opts: { ply?: number; before?: PosEval; depth?: number } = {}): Promise<Judgement | null> {
  const c = new Chess(fen);
  let move: Move;
  try { move = c.move(m as any); } catch { return null; }
  const before = opts.before ?? await evalPos(fen, opts.depth ?? 12, 2);
  const after = await evalPos(c.fen(), opts.depth ?? 12, 1);
  const sign = move.color === 'w' ? 1 : -1;
  const eB = ep(sign * before.cp), eA = ep(sign * after.cp);
  const loss = Math.max(0, eB - eA);
  const isBest = before.best === uciOf(move);
  let cls: Cls;
  if (isBest || loss < 0.02) {
    const only = isBest && before.cp2 != null && eB - ep(sign * before.cp2) >= 0.15 && eB > 0.1 && eB < 0.97;
    cls = only ? 'great' : isBest ? 'best' : 'excellent';
  } else cls = loss < 0.05 ? 'good' : loss < 0.1 ? 'inaccuracy' : loss < 0.2 ? 'mistake' : 'blunder';
  const ply = opts.ply ?? 0;
  const ex = explainMove({ fen, move, ply, cls, before, after });
  return { move, cls, loss, before, after, ex, good: !BAD.includes(cls) };
}
