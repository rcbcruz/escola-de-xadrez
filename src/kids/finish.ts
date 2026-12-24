// Dar o mate num rei sozinho: a parte da partida que a busca curta da Dica não enxerga (ela ia e voltava até empatar).
// Só com rainha ou só com torre, a resposta é exata: a tabela diz em quantas jogadas sai o mate de qualquer posição (torre: até 16;
// rainha: até 10). Com mais peças, basta apertar o rei: a cada jogada ele fica com menos casas. Só a Dica usa; os robôs não mudam.
import { Chess, Move, Square } from 'chess.js';

type Heavy = 'q' | 'r';
const NO = 255;
const idx = (s: string) => s.charCodeAt(0) - 97 + (+s[1] - 1) * 8;
const gap = (a: number, b: number) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3)));
const NEAR: number[][] = Array.from({ length: 64 }, (_, a) => Array.from({ length: 64 }, (_, b) => b).filter(b => gap(a, b) === 1));
const DIRS: Record<Heavy, [number, number][]> = { r: [[1, 0], [-1, 0], [0, 1], [0, -1]], q: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] };

/** `hit[peça][casa]`: a direção até a casa, se a peça anda por ali. */
const step = (kind: Heavy, p: number, t: number) => {
  const x = (t & 7) - (p & 7), y = (t >> 3) - (p >> 3);
  return p === t || (x && y && (kind === 'r' || Math.abs(x) !== Math.abs(y))) ? 0 : Math.sign(x) + 8 * Math.sign(y);
};
/** Para cada posição (rei branco, peça, rei preto) com as pretas para jogar: em quantas jogadas elas levam mate. */
function solve(kind: Heavy): Uint8Array {
  const lost = new Uint8Array(64 * 64 * 64).fill(NO), won = new Uint8Array(64 * 64 * 64).fill(NO);
  const dir = Array.from({ length: 64 }, (_, p) => Int8Array.from({ length: 64 }, (_, t) => step(kind, p, t)));
  const id = (k: number, p: number, b: number) => (k << 12) | (p << 6) | b;
  // O rei que foge não protege a casa de trás: só o outro rei tapa a linha.
  const hits = (p: number, t: number, k: number) => { const d = dir[p][t]; if (!d) return false; for (let s = p + d; s !== t; s += d) if (s === k) return false; return true; };
  const fine = (k: number, p: number, b: number) => k !== p && p !== b && gap(k, b) > 1;
  /** Todas as fugas levam ao mate? (rei sem fuga: só vale se estiver em xeque) */
  const over = (k: number, p: number, b: number) => {
    let any = false;
    for (const t of NEAR[b]) {
      if (gap(t, k) <= 1) continue;
      if (t === p) return false; // captura a peça
      if (hits(p, t, k)) continue;
      if (won[id(k, p, t)] === NO) return false; any = true;
    }
    return any || hits(p, b, k);
  };
  let cur: number[] = [];
  for (let k = 0; k < 64; k++) for (let p = 0; p < 64; p++) for (let b = 0; b < 64; b++) if (fine(k, p, b) && hits(p, b, k) && over(k, p, b)) { lost[id(k, p, b)] = 0; cur.push(id(k, p, b)); }
  // De trás para a frente: quem chega num mate em n-1 tem mate em n.
  for (let n = 1; cur.length; n++) {
    const fresh: number[] = []; const next: number[] = [];
    const add = (k: number, p: number, b: number) => { const i = id(k, p, b); if (won[i] === NO && fine(k, p, b) && !hits(p, b, k)) { won[i] = n; fresh.push(i); } };
    for (const i of cur) {
      const k = i >> 12, p = (i >> 6) & 63, b = i & 63;
      for (const j of NEAR[k]) add(j, p, b);
      for (const [x, y] of DIRS[kind]) for (let f = (p & 7) + x, r = (p >> 3) + y; f >= 0 && f < 8 && r >= 0 && r < 8; f += x, r += y) { const q = f + r * 8; if (q === k || q === b) break; add(k, q, b); }
    }
    for (const i of fresh) { const k = i >> 12, p = (i >> 6) & 63; for (const b of NEAR[i & 63]) { const j = id(k, p, b); if (lost[j] === NO && fine(k, p, b) && over(k, p, b)) { lost[j] = n; next.push(j); } } }
    cur = next;
  }
  return lost;
}
const tables: Partial<Record<Heavy, Uint8Array>> = {};
/** Em quantas jogadas sai o mate com rei e uma peça contra rei (`p` = casa da peça depois de jogar), ou 255. */
export const mateIn = (kind: Heavy, k: string, p: string, b: string) => (tables[kind] ??= solve(kind))[(idx(k) << 12) | (idx(p) << 6) | idx(b)];

/** A jogada que leva ao mate quando o adversário só tem o rei e quem joga tem rainha ou torre; senão, `null`. */
export function finishMove(c: Chess): Move | null {
  const me = c.turn(); const all = c.board().flat().filter(p => !!p);
  const mine = all.filter(p => p.color === me && p.type !== 'k'); const foe = all.filter(p => p.color !== me);
  if (foe.length !== 1 || !mine.some(p => p.type === 'q' || p.type === 'r')) return null;
  const ms = c.moves({ verbose: true }); const mate = ms.find(m => m.san.endsWith('#')); if (mate) return mate;
  let best: Move | null = null, top = Infinity;
  if (mine.length === 1) {
    const kind = mine[0].type as Heavy, K = c.findPiece({ type: 'k', color: me })[0];
    for (const m of ms) { const v = mateIn(kind, m.piece === 'k' ? m.to : K, m.piece === 'k' ? mine[0].square : m.to, foe[0].square); if (v < top) { top = v; best = m; } }
    return top < NO ? best : null;
  }
  // Mais peças: fica com a jogada em que, na melhor fuga, o rei tem menos espaço e o nosso rei está mais perto.
  for (const m of ms) {
    c.move(m); let worst = c.isDraw() ? 1e6 : 0;
    if (!worst) for (const r of c.moves({ verbose: true })) { c.move(r); worst = Math.max(worst, r.captured ? 1e5 : space(c, r.to, me) * 10 + 4 * gap(idx(c.findPiece({ type: 'k', color: me })[0]), idx(r.to))); c.undo(); if (worst >= top) break; }
    c.undo(); if (worst < top) { top = worst; best = m; }
  }
  return best;
}
/** Quantas casas o rei preto ainda alcança, passo a passo, sem entrar em xeque. */
function space(c: Chess, from: Square, me: 'w' | 'b') {
  const seen = new Set([idx(from)]); const todo = [idx(from)];
  while (todo.length) for (const t of NEAR[todo.pop()!]) { if (seen.has(t)) continue; const s = ('abcdefgh'[t & 7] + ((t >> 3) + 1)) as Square; if (c.isAttacked(s, me)) continue; seen.add(t); todo.push(t); }
  return seen.size;
}
