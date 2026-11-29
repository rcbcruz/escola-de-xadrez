import { Chess } from 'chess.js';
import { BAD, CLS_ORDER, Cls } from '../theme';
import { MATE, VAL, bookInfo, ep, material, mateCp, phaseOf, pt, pvSan, uciOf, winPct } from './core';
import { evaluate } from './engine';
import { Parsed } from './game';

/** Avaliação de uma posição, sempre do ponto de vista das brancas. */
export type PosEval = { cp: number; best: string | null; pv: string[]; cp2?: number | null; pv2?: string[] };
export type Analysis = { v: 2; depth: number; evals: PosEval[] };

export type MoveReview = {
  ply: number; color: 'w' | 'b'; san: string; uci: string; cls: Cls; loss: number;
  epBefore: number; epAfter: number; acc: number; phase: 'Abertura' | 'Meio-jogo' | 'Final'; sacrifice: boolean;
};
export type Review = {
  moves: MoveReview[]; evals: PosEval[];
  acc: { w: number; b: number };
  counts: { w: Record<Cls, number>; b: Record<Cls, number> };
  phases: { w: Record<string, number | null>; b: Record<string, number | null> };
  opening: { eco: string; name: string; depth: number } | null;
};

const toWhite = (fen: string, cp: number) => (fen.split(' ')[1] === 'w' ? cp : -cp);

export async function analyzeGame(p: Parsed, depth: number, onProgress: (i: number, n: number) => void, stop: () => boolean): Promise<Analysis> {
  const evals: PosEval[] = [];
  for (let i = 0; i < p.fens.length; i++) {
    if (stop()) throw new Error('parado');
    onProgress(i, p.fens.length);
    const fen = p.fens[i];
    const c = new Chess(fen);
    if (c.isCheckmate()) { evals.push({ cp: c.turn() === 'w' ? -MATE : MATE, best: null, pv: [] }); continue; }
    if (c.isGameOver()) { evals.push({ cp: 0, best: null, pv: [] }); continue; }
    const legal = c.moves().length;
    const r = await evaluate(fen, depth, legal > 1 ? 2 : 1);
    const l1 = r.lines[0], l2 = r.lines[1];
    const sc = (l: any) => (l.mate != null ? mateCp(l.mate) : l.cp ?? 0);
    evals.push({
      cp: l1 ? toWhite(fen, sc(l1)) : 0,
      best: r.best,
      pv: l1?.pv ?? (r.best ? [r.best] : []),
      cp2: l2 ? toWhite(fen, sc(l2)) : null,
      pv2: l2?.pv?.slice(0, 8),
    });
  }
  onProgress(p.fens.length, p.fens.length);
  return { v: 2, depth, evals };
}

function emptyCounts(): Record<Cls, number> { return Object.fromEntries(CLS_ORDER.map(c => [c, 0])) as Record<Cls, number>; }

/** Sacrifício: depois da melhor resposta do adversário, quem jogou fica com 2+ pontos a menos,
    ou a peça jogada fica pendurada (atacada por peça mais barata ou sem defesa). */
function isSacrifice(p: Parsed, ev: PosEval[], i: number): boolean {
  const m = p.moves[i]; const s = m.color;
  if (m.piece === 'p' || m.piece === 'k') return false;
  const m0 = material(p.fens[i], s);
  const reply = pvSan(p.fens[i + 1], ev[i + 1]?.pv ?? [], 1);
  if (reply.moves[0]?.captured && material(reply.fens[0], s) <= m0 - 2) return true;
  const c = new Chess(p.fens[i + 1]); const enemy = s === 'w' ? 'b' : 'w';
  const att = c.attackers(m.to as any, enemy);
  if (!att.length) return false;
  const val = VAL[m.piece];
  const cheapest = Math.min(...att.map(sq => VAL[c.get(sq as any)!.type] || 99));
  const defended = c.attackers(m.to as any, s).length > 0;
  const gained = m.captured ? VAL[m.captured] : 0;
  return val - gained >= 2 && (!defended || cheapest < val);
}

export function buildReview(p: Parsed, an: Analysis): Review {
  const ev = an.evals;
  const book = bookInfo(p.sans);
  const moves: MoveReview[] = [];
  const counts = { w: emptyCounts(), b: emptyCounts() };
  const accs = { w: [] as number[], b: [] as number[] };
  const ph: any = { w: {}, b: {} };
  p.moves.forEach((m, i) => {
    const sign = m.color === 'w' ? 1 : -1;
    const before = ev[i], after = ev[i + 1];
    const eB = ep(sign * before.cp), eA = ep(sign * after.cp);
    const loss = Math.max(0, eB - eA);
    const uci = uciOf(m);
    const isBest = !!before.best && before.best === uci;
    let cls: Cls;
    const sac = (isBest || loss < 0.02) && isSacrifice(p, ev, i);
    if (book && i < book.depth) cls = 'book';
    else if (isBest || loss < 0.02) {
      const onlyMove = isBest && before.cp2 != null && eB - ep(sign * before.cp2) >= 0.15 && eB > 0.1 && eB < 0.97;
      if (sac && eA >= 0.5 && (eB < 0.97 || sign * after.cp >= MATE - 1000)) cls = 'brilliant';
      else if (onlyMove) cls = 'great';
      else cls = isBest ? 'best' : 'excellent';
    } else if (loss < 0.05) cls = 'good';
    else {
      cls = loss < 0.1 ? 'inaccuracy' : loss < 0.2 ? 'mistake' : 'blunder';
      const prev = moves[i - 1];
      if (prev && (prev.cls === 'mistake' || prev.cls === 'blunder' || prev.cls === 'miss') && cls !== 'inaccuracy' && eB >= 0.6) cls = 'miss';
    }
    const wl = Math.max(0, winPct(sign * before.cp) - winPct(sign * after.cp));
    const acc = Math.min(100, Math.max(0, 103.1668 * Math.exp(-0.04354 * wl) - 3.1669));
    const phase = phaseOf(p.fens[i], i);
    moves.push({ ply: i, color: m.color, san: m.san, uci, cls, loss, epBefore: eB, epAfter: eA, acc, phase, sacrifice: sac });
    counts[m.color][cls]++;
    accs[m.color].push(acc);
    (ph[m.color][phase] ||= []).push(acc);
  });
  const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const phases: any = { w: {}, b: {} };
  for (const s of ['w', 'b'] as const) for (const k of ['Abertura', 'Meio-jogo', 'Final']) phases[s][k] = ph[s][k] ? avg(ph[s][k]) : null;
  return { moves, evals: ev, acc: { w: avg(accs.w), b: avg(accs.b) }, counts, phases, opening: book && book.name ? book : null };
}

/** Frase de abertura do treinador para o resumo. */
export function summaryLine(p: Parsed, r: Review, side: 'w' | 'b' | null): string {
  const parts: string[] = [];
  const mine = side ? r.moves.filter(m => m.color === side) : r.moves;
  const worst = mine.filter(m => BAD.includes(m.cls)).sort((a, b) => b.loss - a.loss)[0];
  if (side) parts.push(`Você jogou com ${r.acc[side].toFixed(1).replace('.', ',')}% de precisão.`);
  else parts.push(`Brancas com ${r.acc.w.toFixed(0)}% de precisão, pretas com ${r.acc.b.toFixed(0)}%.`);
  if (worst && worst.loss >= 0.2) parts.push(`O momento decisivo foi${side ? '' : (worst.color === 'w' ? ' das brancas,' : ' das pretas,')} ${Math.floor(worst.ply / 2) + 1}${worst.color === 'w' ? '.' : '...'}${pt(worst.san)}: vamos ver o que aconteceu ali.`);
  else if (worst) parts.push('Nenhuma capivarada: os erros foram pequenos. Vamos ver onde dava para jogar melhor.');
  else parts.push('Uma partida muito limpa. Vamos rever os momentos importantes.');
  return parts.join(' ');
}
