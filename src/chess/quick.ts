/* Busca simples em JavaScript (material + posição), usada quando o Stockfish não responde a tempo.
   Joga lances razoáveis (não entrega peças, captura o que está solto) em menos de um segundo. */
import { Chess, Move } from 'chess.js';

const VAL: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
// Bônus de centralização simples (vale para todas as peças menos o rei).
const CENTER = (f: number, r: number) => 14 - 4 * (Math.abs(3.5 - f) + Math.abs(3.5 - r));

function evalBoard(c: Chess): number {
  let s = 0;
  const b = c.board();
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const p = b[r][f]; if (!p) continue;
    let v = VAL[p.type];
    if (p.type === 'n' || p.type === 'b') v += CENTER(f, r);
    else if (p.type === 'p') v += (p.color === 'w' ? 6 - r : r - 1) * 6 + (f >= 2 && f <= 5 ? 6 : 0);
    else if (p.type === 'q') v += CENTER(f, r) / 3;
    s += p.color === 'w' ? v : -v;
  }
  return c.turn() === 'w' ? s : -s;
}

function order(ms: Move[]) {
  return ms.sort((a, b) => (b.captured ? VAL[b.captured] * 10 - VAL[b.piece] : 0) - (a.captured ? VAL[a.captured] * 10 - VAL[a.piece] : 0));
}

export function quickMove(fen: string, maxMs = 700): string | null {
  const c = new Chess(fen);
  const root = order(c.moves({ verbose: true }));
  if (!root.length) return null;
  const end = Date.now() + maxMs; let out = false;
  const search = (d: number, a: number, b: number): number => {
    if (Date.now() > end) { out = true; return 0; }
    if (c.isCheckmate()) return -100000;
    if (c.isDraw()) return 0;
    if (d === 0) return evalBoard(c);
    for (const m of order(c.moves({ verbose: true }))) {
      c.move(m); const v = -search(d - 1, -b, -a); c.undo();
      if (out) return 0;
      if (v >= b) return v;
      if (v > a) a = v;
    }
    return a;
  };
  let best = root[0].san;
  for (let depth = 1; depth <= 4; depth++) {
    let bestV = -Infinity, bestHere = best;
    for (const m of root) {
      c.move(m); const v = -search(depth - 1, -Infinity, -bestV); c.undo();
      if (out) break;
      if (v > bestV) { bestV = v; bestHere = m.san; }
    }
    if (out) break;
    best = bestHere;
  }
  return best;
}
