// Desafio do dia: 3 problemas curtos, iguais para todo mundo naquele dia (a data é a semente do sorteio).
// Gerados aqui mesmo (sem internet) e conferidos com o chess.js: sempre há resposta e nem toda jogada serve.
// Tipos: capturar a peça solta, salvar a sua peça e xeque-mate em 1.
import { Chess } from 'chess.js';
import type { MoveL } from './data';
import { freeCapture, mateMoves, safeMoves, winningMoves } from './arena';

export const dayKey = (d = new Date()) => d.toLocaleDateString('sv-SE');

/** Sorteio com semente (mesmo dia = mesmos problemas). */
export function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  let a = h >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
type R = () => number;
const pick = <T,>(r: R, xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
const FILES = 'abcdefgh';

/** Monta o FEN a partir de um mapa casa → peça ('K', 'q'...). */
function fenOf(m: Map<string, string>, turn: 'w' | 'b') {
  const rows: string[] = [];
  for (let rank = 8; rank >= 1; rank--) {
    let row = '', empty = 0;
    for (const f of FILES) { const p = m.get(f + rank); if (p) { if (empty) row += empty; empty = 0; row += p; } else empty++; }
    if (empty) row += empty; rows.push(row);
  }
  return `${rows.join('/')} ${turn} - - 0 1`;
}
function freeSquare(r: R, m: Map<string, string>, ok: (s: string) => boolean = () => true) {
  for (let k = 0; k < 200; k++) { const s = pick(r, FILES.split('')) + (1 + Math.floor(r() * 8)); if (!m.has(s) && ok(s)) return s; }
  return null;
}
const near = (a: string, b: string) => Math.abs(a.charCodeAt(0) - b.charCodeAt(0)) <= 1 && Math.abs(+a[1] - +b[1]) <= 1;
/** Posição válida: reis longe um do outro, nenhum em xeque, peões fora da primeira e da última fileira. */
function valid(fen: string) {
  try {
    const c = new Chess(fen); if (c.inCheck() || c.isGameOver()) return false;
    const other = new Chess(fen.replace(' w ', ' b ')); if (other.inCheck()) return false;
    return true;
  } catch { return false; }
}
const pawnOk = (s: string) => s[1] !== '1' && s[1] !== '8';

export type Puzzle = MoveL['items'][number] & { kind: 'captura' | 'salvar' | 'mate' };

function capture(r: R): Puzzle | null {
  const m = new Map<string, string>();
  const wk = freeSquare(r, m)!; m.set(wk, 'K');
  const bk = freeSquare(r, m, s => !near(s, wk))!; m.set(bk, 'k');
  for (const p of [pick(r, ['N', 'B', 'R', 'Q']), pick(r, ['N', 'B', 'R', 'P'])]) { const s = freeSquare(r, m, p === 'P' ? pawnOk : undefined); if (s) m.set(s, p); }
  for (const p of [pick(r, ['n', 'b', 'r', 'q']), pick(r, ['p', 'p', 'n', 'b'])]) { const s = freeSquare(r, m, p === 'p' ? pawnOk : undefined); if (s) m.set(s, p); }
  const fen = fenOf(m, 'w'); if (!valid(fen)) return null;
  const win = winningMoves(fen).filter(x => !x.includes('#'));
  const all = new Chess(fen).moves();
  // Precisa ganhar pelo menos 3 pontos (uma peça de verdade) e não pode ser quase qualquer jogada.
  const c = new Chess(fen); const best = freeCapture(c);
  if (!win.length || !best || best.gain < 3 || win.length > 2 || win.length * 4 > all.length) return null;
  return { kind: 'captura', fen, accept: win, ask: 'Tem uma peça preta sem proteção. Capture!', why: 'Peça solta é ponto de graça!', wrong: 'Procure uma captura que ganhe pontos: qual peça preta está sozinha?' };
}

function save(r: R): Puzzle | null {
  const m = new Map<string, string>();
  const wk = freeSquare(r, m)!; m.set(wk, 'K');
  const bk = freeSquare(r, m, s => !near(s, wk))!; m.set(bk, 'k');
  const mine = pick(r, ['N', 'B', 'R', 'Q']); const ms = freeSquare(r, m)!; m.set(ms, mine);
  const att = pick(r, ['p', 'n', 'b']); const as = freeSquare(r, m, att === 'p' ? pawnOk : undefined); if (!as) return null; m.set(as, att);
  const extra = pick(r, ['p', 'n', '']); if (extra) { const s = freeSquare(r, m, extra === 'p' ? pawnOk : undefined); if (s) m.set(s, extra); }
  const fen = fenOf(m, 'w'); if (!valid(fen)) return null;
  // Se fosse a vez das pretas, elas capturariam a peça branca de graça.
  const threat = freeCapture(new Chess(fen.replace(' w ', ' b ')));
  if (!threat || threat.to !== ms || threat.gain < 3) return null;
  const all = new Chess(fen).moves(); const ok = safeMoves(fen);
  // Não vale se der para capturar alguma coisa de graça (o foco é salvar a peça) nem se quase tudo servir.
  if (!ok.length || ok.length * 2 > all.length || winningMoves(fen).length) return null;
  const name = { N: 'o seu cavalo', B: 'o seu bispo', R: 'a sua torre', Q: 'a sua rainha' }[mine]!;
  return { kind: 'salvar', fen, accept: ok, ask: `Uma peça preta ataca ${name}. Leve para uma casa segura!`, why: 'Salvou! Antes de cada jogada, veja se alguma peça sua está atacada.', wrong: 'Ali ela ainda pode ser capturada de graça. Tente outra casa!' };
}

function mate(r: R): Puzzle | null {
  const m = new Map<string, string>();
  // Rei preto na beira do tabuleiro, às vezes com peões na frente (mate do corredor).
  const edge = pick(r, ['top', 'top', 'side']);
  const bk = edge === 'top' ? pick(r, FILES.split('')) + '8' : pick(r, ['a', 'h']) + (4 + Math.floor(r() * 5));
  m.set(bk, 'k');
  if (edge === 'top' && r() < 0.6) for (const df of [-1, 0, 1]) { const f = String.fromCharCode(bk.charCodeAt(0) + df); if (FILES.includes(f) && r() < 0.8) m.set(f + '7', 'p'); }
  const hero = pick(r, ['Q', 'R', 'Q', 'R', 'R']);
  const hs = freeSquare(r, m); if (!hs) return null; m.set(hs, hero);
  const wk = freeSquare(r, m, s => !near(s, bk)); if (!wk) return null; m.set(wk, 'K');
  if (r() < 0.4) { const s = freeSquare(r, m); if (s) m.set(s, pick(r, ['R', 'B', 'N'])); }
  const fen = fenOf(m, 'w'); if (!valid(fen)) return null;
  const ok = mateMoves(fen);
  if (!ok.length || ok.length > 2) return null;
  return { kind: 'mate', fen, accept: ok, ask: 'Dê xeque-mate em uma jogada!', why: 'XEQUE-MATE! O rei preto não tinha para onde fugir.', wrong: 'O rei preto ainda consegue escapar. Procure outra jogada!' };
}

const GEN = { captura: capture, salvar: save, mate } as const;
/** Um problema do tipo pedido para o dia `day` (tenta várias sementes até achar uma posição boa). */
export function puzzle(day: string, kind: keyof typeof GEN, n = 0): Puzzle {
  for (let k = 0; k < 4000; k++) { const p = GEN[kind](rng(`${day}#${kind}#${n}#${k}`)); if (p) return p; }
  throw new Error(`sem problema para ${day} ${kind}`);
}
const cache = new Map<string, MoveL>();
/** Os 3 problemas do dia, do mais fácil ao mais difícil. */
export function dailyLevel(day = dayKey()): MoveL {
  if (!cache.has(day)) cache.set(day, { type: 'move', items: [puzzle(day, 'captura'), puzzle(day, 'salvar'), puzzle(day, 'mate')] });
  return cache.get(day)!;
}

/** Dias da semana atual (segunda a domingo), para as bolinhas. */
export function weekDays(today = new Date()) {
  const d = new Date(today); const dow = (d.getDay() + 6) % 7; d.setDate(d.getDate() - dow);
  return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return { key: dayKey(x), label: 'STQQSSD'[i] }; });
}
