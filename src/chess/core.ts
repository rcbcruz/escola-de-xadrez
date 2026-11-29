import { Chess, Move } from 'chess.js';
import { OPENINGS } from '../data/openings';

export const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export const PNAME: Record<string, string> = { p: 'o peão', n: 'o cavalo', b: 'o bispo', r: 'a torre', q: 'a dama', k: 'o rei' };
export const PNOUN: Record<string, string> = { p: 'peão', n: 'cavalo', b: 'bispo', r: 'torre', q: 'dama', k: 'rei' };

/** Notação em português: C (cavalo), B (bispo), T (torre), D (dama), R (rei). */
export function pt(san: string): string {
  if (!san) return '';
  if (san.startsWith('O-O')) return san;
  return san.replace(/^([NBRQK])/, m => ({ N: 'C', B: 'B', R: 'T', Q: 'D', K: 'R' } as any)[m]).replace(/=([NBRQ])/, (_, m) => '=' + ({ N: 'C', B: 'B', R: 'T', Q: 'D' } as any)[m]);
}

export const winPct = (cp: number) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
/** Pontos esperados (0 a 1) a partir da avaliação em centipeões do ponto de vista de quem jogou. */
export const ep = (cp: number) => winPct(cp) / 100;
export const MATE = 10000;
export const mateCp = (m: number) => Math.sign(m || -1) * (MATE - Math.abs(m) * 10);
export function fmtEval(cp: number | null | undefined): string {
  if (cp == null) return '–';
  if (Math.abs(cp) >= MATE - 1000) { const n = Math.max(1, Math.round((MATE - Math.abs(cp)) / 10)); return (cp > 0 ? 'M' : '-M') + n; }
  const v = (cp / 100).toFixed(1).replace('.', ',');
  return cp > 0 ? '+' + v : v;
}
export const pct = (x: number) => x.toFixed(1).replace('.', ',') + '%';

export function material(fen: string, color: 'w' | 'b'): number {
  let s = 0;
  for (const ch of fen.split(' ')[0]) {
    const lower = ch.toLowerCase();
    if (!(lower in VAL)) continue;
    const isWhite = ch !== lower;
    if ((color === 'w') === isWhite) s += VAL[lower]; else s -= VAL[lower];
  }
  return s;
}

export function safeMove(c: Chess, m: string | { from: string; to: string; promotion?: string }): Move | null {
  try { return c.move(m as any); } catch { return null; }
}
export const uciOf = (m: { from: string; to: string; promotion?: string }) => m.from + m.to + (m.promotion || '');
export function uciToMove(fen: string, uci: string): Move | null {
  if (!uci) return null;
  const c = new Chess(fen);
  return safeMove(c, { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
}
/** Converte uma variante UCI em lances SAN. */
export function pvSan(fen: string, pv: string[], max = 99): { sans: string[]; moves: Move[]; fens: string[] } {
  const c = new Chess(fen); const sans: string[] = []; const moves: Move[] = []; const fens: string[] = [];
  for (const u of pv.slice(0, max)) {
    const m = safeMove(c, { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined });
    if (!m) break;
    sans.push(m.san); moves.push(m); fens.push(c.fen());
  }
  return { sans, moves, fens };
}
export function numbered(sans: string[], startPly: number): string {
  return sans.map((s, i) => {
    const ply = startPly + i; const n = Math.floor(ply / 2) + 1;
    if (ply % 2 === 0) return `${n}.${pt(s)}`;
    return i === 0 ? `${n}...${pt(s)}` : pt(s);
  }).join(' ');
}
export const moveNo = (ply: number) => Math.floor(ply / 2) + 1 + (ply % 2 === 0 ? '.' : '...');

/* ---------- Livro de aberturas ---------- */
let bookPrefixes: Set<string> | null = null;
let bookNames: Map<string, { eco: string; name: string }> | null = null;
function buildBook() {
  bookPrefixes = new Set(); bookNames = new Map();
  for (const [eco, name, sans] of OPENINGS) {
    bookNames.set(sans, { eco, name });
    const parts = sans.split(' ');
    for (let i = 1; i <= parts.length; i++) bookPrefixes.add(parts.slice(0, i).join(' '));
  }
}
/** Quantos lances iniciais da partida estão no livro, e o nome mais específico da abertura. */
export function bookInfo(sans: string[]): { depth: number; eco: string; name: string } | null {
  if (!bookPrefixes) buildBook();
  let depth = 0; let found: { eco: string; name: string } | null = null;
  for (let i = 1; i <= sans.length && i <= 40; i++) {
    const key = sans.slice(0, i).join(' ');
    if (!bookPrefixes!.has(key)) break;
    depth = i;
    const n = bookNames!.get(key); if (n) found = n;
  }
  return found ? { depth, ...found } : depth ? { depth, eco: '', name: '' } : null;
}

export function phaseOf(fen: string, ply: number): 'Abertura' | 'Meio-jogo' | 'Final' {
  const pieces = (fen.split(' ')[0].match(/[qrbnQRBN]/g) || []).length;
  const queens = (fen.split(' ')[0].match(/[qQ]/g) || []).length;
  if (pieces <= 6 || (queens === 0 && pieces <= 8)) return 'Final';
  if (ply < 20) return 'Abertura';
  return 'Meio-jogo';
}
