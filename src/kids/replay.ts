// Rever a partida: olha as jogadas da criança e escolhe a melhor delas e até duas posições para tentar de novo.
// Só regras (sem tela), com os mesmos ajudantes do treinador da Liga. As posições viram um `MoveL`: as respostas são calculadas.
import { Chess, Move } from 'chess.js';
import { captureGain, freeCapture, mateMoves, pieceName, safeMoves, stopMateMoves, VALUE, winningMoves } from './arena';
import type { MoveL } from './data';

/** Uma jogada da criança: a posição antes e o lance (as desfeitas com "Voltar jogada" não entram). */
export type Played = { pre: string; san: string };
export type Best = Played & { /** O que ela fez de bom, para a criança. */ text: string };
export type Retry = MoveL['items'][number] & { kind: 'mate' | 'perdeu' | 'solta'; weight: number; n: number };
export type Replay = { best: Best | null; retry: Retry[]; moves: number };

const YOUR: Record<string, string> = { p: 'o seu peão', n: 'o seu cavalo', b: 'o seu bispo', r: 'a sua torre', q: 'a sua rainha' };
const pts = (v: number) => `${v} ${v === 1 ? 'ponto' : 'pontos'}`;
/** A mesma posição com a vez do outro lado: o que ele capturaria de graça agora? */
const threatIn = (fen: string) => { const p = fen.split(' '); p[1] = p[1] === 'w' ? 'b' : 'w'; p[3] = '-'; try { const c = new Chess(p.join(' ')); return c.inCheck() ? null : freeCapture(c); } catch { return null; } };

/** O que ela fez de bom nesta jogada. `back` = o que o adversário captura de graça depois dela. */
function goodMove(x: Played, mv: Move, post: Chess, back: Free): { v: number; text: string } | null {
  const who = pieceName(mv.piece); const calm = !back || back.gain < 2;
  if (post.isCheckmate()) return { v: 100, text: `Xeque-mate com ${who}! O rei não tinha para onde ir.` };
  if (mv.promotion) return { v: 12, text: 'O seu peão atravessou o tabuleiro e virou rainha!' };
  const gain = mv.captured ? captureGain(new Chess(x.pre), mv) : 0;
  if (gain >= 3 && calm) return { v: gain, text: `Você capturou ${pieceName(mv.captured!)} com ${who}: ${pts(VALUE[mv.captured!])}!` };
  const danger = calm ? threatIn(x.pre) : null;
  if (danger && danger.gain >= 3) return { v: danger.gain * 0.8, text: `${cap(YOUR[danger.captured!])} estava em perigo, e você salvou!` };
  if (mv.san.startsWith('O-O')) return { v: 2, text: 'Você fez o roque: o rei ficou guardado e a torre entrou no jogo.' };
  return null;
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
type Free = ReturnType<typeof freeCapture>;

/** Uma hora da partida que vale tentar de novo. As respostas (`answers`) são a parte demorada: só das escolhidas. */
type Moment = Omit<Retry, 'accept'> & { answers: () => string[] };
function moment(x: Played, mv: Move, post: Chess, lost: Free, next: string | undefined, n: number): Moment | null {
  if (post.isCheckmate()) return null;
  const at = { fen: x.pre, n }; const mates = mateMoves(x.pre);
  if (mates.length) return { ...at, kind: 'mate', weight: 100, answers: () => mates, ask: 'Aqui tinha um xeque-mate escondido! Você acha?', why: 'Xeque-mate! Quando o rei estiver apertado, olhe todos os xeques.', wrong: 'O rei ainda consegue fugir. Olhe todos os xeques!' };
  // Boa resposta também não pode deixar o adversário dar xeque-mate.
  const calm = (moves: string[]) => { const ok = stopMateMoves(x.pre); return moves.filter(m => ok.includes(m)); };
  const free = freeCapture(new Chess(x.pre)); const missed = free && free.gain >= 3 && !(mv.captured && captureGain(new Chess(x.pre), mv) > 0) ? free : null;
  const hang = lost && lost.gain >= 3 && lost.gain > (mv.captured ? VALUE[mv.captured] : 0) ? lost : null;
  // A peça foi mesmo capturada? (não está mais lá na vez seguinte da criança)
  const really = !!hang && (!next || !same(next, hang.to, post));
  if (missed && (!hang || missed.gain >= hang.gain)) return { ...at, kind: 'solta', weight: missed.gain, answers: () => calm(winningMoves(x.pre)), ask: 'Aqui tinha uma peça do robô sem proteção. Capture!', why: `Peça solta é ponto de graça: ${pieceName(missed.captured!)} vale ${VALUE[missed.captured!]}.`, wrong: 'Procure uma captura que ganhe pontos: qual peça preta está sozinha?' };
  if (hang) return { ...at, kind: 'perdeu', weight: hang.gain + (really ? 5 : 0), answers: () => calm(safeMoves(x.pre)), ask: `Aqui você ${really ? 'perdeu' : 'quase perdeu'} ${YOUR[hang.captured!]}. Ache uma jogada que não deixe nenhuma peça de graça!`, why: 'Isso! Agora nenhuma peça sua fica de graça.', wrong: 'Assim o robô ainda captura uma peça sua de graça. Olhe quem ele ataca!' };
  return null;
}
/** A peça que estava na casa continua lá na vez seguinte da criança? */
function same(next: string, square: string, post: Chess) { const a = new Chess(next).get(square as any), b = post.get(square as any); return !!a && !!b && a.color === b.color && a.type === b.type; }

export const MAX_RETRY = 2;
/** Olha a partida em passos (cada `yield` é um pedacinho pronto, de 0 a 1), para a tela não travar no celular. */
export function* replaySteps(game: Played[]): Generator<number, Replay> {
  let best: (Best & { v: number }) | null = null; const all: Moment[] = [];
  for (let i = 0; i < game.length; i++) {
    const x = game[i]; const post = new Chess(x.pre); const mv = post.move(x.san); const lost = post.isGameOver() ? null : freeCapture(post);
    const g = goodMove(x, mv, post, lost); if (g && (!best || g.v > best.v)) best = { ...x, ...g };
    const m = moment(x, mv, post, lost, game[i + 1]?.pre, i); if (m) all.push(m);
    yield (i + 1) / (game.length + 4);
  }
  // As mais importantes, sem duas da mesma hora da partida; na ordem em que aconteceram.
  const retry: Retry[] = [];
  for (const { answers, ...m } of all.sort((a, b) => b.weight - a.weight)) {
    if (retry.length >= MAX_RETRY) break;
    if (retry.some(q => Math.abs(q.n - m.n) <= 1)) continue;
    // Se quase tudo serve, a pergunta não ensina nada.
    const accept = answers(); if (accept.length && accept.length <= new Chess(m.fen).moves().length * 0.7) retry.push({ ...m, accept });
    yield (game.length + 1 + retry.length) / (game.length + 4);
  }
  return { best: best && { pre: best.pre, san: best.san, text: best.text }, retry: retry.sort((a, b) => a.n - b.n), moves: game.length };
}
export function replayOf(game: Played[]): Replay { const g = replaySteps(game); for (;;) { const r = g.next(); if (r.done) return r.value; } }
