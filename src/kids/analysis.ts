// Análise da partida (Modo livre): o motor dá uma nota para cada jogada da criança e mostra a melhor. Só regras (sem tela).
// Mesma régua da revisão do app adulto (pontos esperados perdidos), com quatro notas e textos de criança.
import { Chess, Move } from 'chess.js';
import type { EvalResult } from '../chess/engine';
import { ep, mateCp, moveAccuracy } from '../chess/score';
import { captureGain, pieceName, VALUE } from './arena';
import type { Played } from './replay';

export type Grade = 'otima' | 'boa' | 'melhorar' | 'escorregao';
export const GRADES: Record<Grade, { name: string; many: string; color: string }> = {
  otima: { name: 'Ótima jogada', many: 'ótimas', color: '#2fae6c' }, boa: { name: 'Boa jogada', many: 'boas', color: '#4fa8f0' },
  melhorar: { name: 'Dava para melhorar', many: 'para melhorar', color: '#f0a020' }, escorregao: { name: 'Escorregão', many: 'escorregões', color: '#e5484d' },
};
type Sq = { from: string; to: string };
export type Step = Played & Sq & { grade: Grade; /** Chance da criança antes e depois (0 a 1). */ before: number; after: number; acc: number; best: (Sq & { san: string }) | null; text: string };
export type Analysis = { steps: Step[]; /** Acerto médio, 0 a 100. */ score: number; counts: Record<Grade, number> };

const YOUR: Record<string, string> = { p: 'o seu peão', n: 'o seu cavalo', b: 'o seu bispo', r: 'a sua torre', q: 'a sua rainha' };
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const cpOf = (r: EvalResult) => { const l = r.lines[0]; return !l ? 0 : l.mate != null ? mateCp(l.mate) : l.cp ?? 0; };
const uciMove = (fen: string, u: string | null): Move | null => { if (!u) return null; try { return new Chess(fen).move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch { return null; } };
/** "Cavalo para f3", "Torre captura o bispo em d5", "Roque". */
const describe = (m: Move) => (m.san.startsWith('O-O') ? 'fazer o roque' : m.captured ? `capturar ${pieceName(m.captured)} com ${pieceName(m.piece)}` : `${pieceName(m.piece)} para ${m.to}`);

/** Nota e explicação de uma jogada. `pre` = motor antes dela (vez da criança); `post` = depois (vez do adversário), ou null se a partida acabou. */
export function gradeMove(x: Played, pre: EvalResult, post: EvalResult | null): Step {
  const c = new Chess(x.pre); const mv = c.move(x.san); const best = uciMove(x.pre, pre.best);
  const before = ep(cpOf(pre)); const after = c.isCheckmate() ? 1 : c.isGameOver() ? 0.5 : post ? 1 - ep(cpOf(post)) : before;
  const isBest = c.isCheckmate() || (!!best && best.from === mv.from && best.to === mv.to && best.promotion === mv.promotion);
  const loss = isBest ? 0 : Math.max(0, before - after);
  const grade: Grade = loss < 0.02 ? 'otima' : loss < 0.1 ? 'boa' : loss < 0.2 ? 'melhorar' : 'escorregao';
  const line = pre.lines[0]; const mateIn = line?.mate != null && line.mate > 0 ? line.mate : 0; const reply = post ? uciMove(c.fen(), post.best) : null;
  let text: string;
  if (c.isCheckmate()) text = `Xeque-mate com ${pieceName(mv.piece)}!`;
  else if (grade === 'otima') text = isBest ? (mv.captured ? `Você achou a melhor: capturar ${pieceName(mv.captured)}!` : 'Você achou a melhor jogada!') : 'Muito bem jogado!';
  else {
    const better = best ? ` Melhor era ${describe(best)}.` : '';
    if (grade === 'boa') text = best ? `Tudo certo. Melhor ainda era ${describe(best)}.` : 'Tudo certo.';
    else if (c.isGameOver()) text = `Deu empate, e você estava melhor.${better}`;
    else if (mateIn && mateIn <= 3) text = (mateIn === 1 ? 'Aqui tinha um xeque-mate!' : `Aqui tinha xeque-mate em ${mateIn} jogadas!`) + (best ? ` Era ${describe(best)}.` : '');
    else if (post?.lines[0]?.mate != null && post.lines[0].mate! > 0 && post.lines[0].mate! <= 3) text = `Assim o seu rei ficou em perigo de xeque-mate.${better}`;
    else if (reply?.captured && captureGain(new Chess(c.fen()), reply) > 0) text = `Assim o adversário podia capturar ${YOUR[reply.captured]} (${VALUE[reply.captured]}).${better}`;
    else if (best?.captured && captureGain(new Chess(x.pre), best) > 0) text = `Dava para ${describe(best)} (${VALUE[best.captured]}).`;
    else text = `Sua posição ficou mais difícil.${better}`;
  }
  return { ...x, from: mv.from, to: mv.to, grade, before, after, acc: moveAccuracy(loss * 100), best: best && !isBest ? { san: best.san, from: best.from, to: best.to } : null, text: cap(text) };
}

export function summary(steps: Step[]): Analysis {
  const counts: Record<Grade, number> = { otima: 0, boa: 0, melhorar: 0, escorregao: 0 }; for (const s of steps) counts[s.grade]++;
  return { steps, score: steps.length ? Math.round(steps.reduce((a, s) => a + s.acc, 0) / steps.length) : 0, counts };
}
/** Profundidade do motor: partidas longas ficam um pouco mais rasas, para não demorar. */
export const depthFor = (n: number) => (n > 50 ? 10 : 12);

/** Passa a partida no motor, jogada por jogada. `stop` interrompe quando a criança sai da tela. */
export async function analyse(game: Played[], look: (fen: string, depth: number) => Promise<EvalResult>, onProgress: (x: number) => void, stop: () => boolean): Promise<Analysis | null> {
  const steps: Step[] = []; const depth = depthFor(game.length);
  for (let i = 0; i < game.length; i++) {
    const c = new Chess(game[i].pre); c.move(game[i].san);
    const pre = await look(game[i].pre, depth); if (stop()) return null;
    const post = c.isGameOver() ? null : await look(c.fen(), depth); if (stop()) return null;
    steps.push(gradeMove(game[i], pre, post)); onProgress((i + 1) / game.length);
  }
  return summary(steps);
}
